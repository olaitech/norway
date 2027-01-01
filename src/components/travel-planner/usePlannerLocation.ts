"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { lowAccuracyMeters, positionFresh, readPosition } from "@/src/lib/travel-planner/location";
import type { PositionFix } from "@/src/lib/travel-planner/types";

export function usePlannerLocation() {
  const [position, setPosition] = useState<PositionFix | null>(null);
  const [status, setStatus] = useState("Location is off.");
  const [permission, setPermission] = useState<PermissionState>("prompt");
  const [active, setActive] = useState(false);
  const [session, setSession] = useState(0);
  const [clock, setClock] = useState(0);
  const watch = useRef<number | null>(null);
  const generation = useRef(0);
  const latest = useRef<PositionFix | null>(null);
  const lastPublished = useRef(0);
  const stop = useCallback(() => {
    generation.current += 1;
    if (watch.current !== null) navigator.geolocation?.clearWatch(watch.current);
    watch.current = null;
    latest.current = null;
    lastPublished.current = 0;
    setPosition(null);
    setActive(false);
    setStatus("Location stopped. Position cleared.");
  }, []);

  const start = useCallback(() => {
    stop();
    if (!window.isSecureContext || !navigator.geolocation || document.hidden) {
      setStatus("Location is unavailable. Keep exploring manually, or enable it while this page is visible.");
      return null;
    }
    const token = generation.current;
    setSession(token);
    setActive(true);
    setStatus("Waiting for browser permission and a position…");
    try {
      watch.current = navigator.geolocation.watchPosition((fix) => {
        if (token !== generation.current || document.hidden) return;
        const now = Date.now(), next = readPosition(fix, now);
        if (!next) { setStatus("Received an unusable or stale position. Waiting for a fresh fix."); return; }
        if ((latest.current?.updatedAt ?? 0) > (next.updatedAt ?? 0)) return;
        latest.current = next;
        setPermission("granted");
        if (now - lastPublished.current < 1000) return;
        lastPublished.current = now;
        setClock(now);
        setPosition(next);
        setStatus(next.accuracy > lowAccuracyMeters ? "Low accuracy. Nearby distances are approximate; following is paused." : "Location on. Latest position stays in memory only.");
      }, (error) => {
        if (token !== generation.current) return;
        stop();
        if (error.code === 1) setPermission("denied");
        setStatus(error.code === 1 ? "Location permission was denied or dismissed. Planning still works without it." : error.code === 3 ? "Location timed out. Enable location to try again when you have a clear signal." : "Location is unavailable. Continue manually or try again later.");
      }, { enableHighAccuracy: false, maximumAge: 15_000, timeout: 15_000 });
      return token;
    } catch {
      stop();
      setStatus("Location is unavailable. Continue exploring manually.");
      return null;
    }
  }, [stop]);

  useEffect(() => {
    let disposed = false;
    let permissions: PermissionStatus | undefined;
    let previousPermission: PermissionState | undefined;
    const changed = () => {
      if (!permissions || disposed) return;
      setPermission(permissions.state);
      if ((permissions.state === "denied" || previousPermission === "granted" && permissions.state === "prompt") && watch.current !== null) {
        stop();
        setStatus("Location permission changed. Position cleared; enable location to try again.");
      }
      previousPermission = permissions.state;
    };
    // Query observes permission; it never requests it or starts a watch.
    try {
      void navigator.permissions?.query({ name: "geolocation" }).then((value) => {
        if (disposed) return;
        permissions = value; changed(); value.addEventListener("change", changed);
      }).catch(() => {});
    } catch { /* Permission observation is optional; explicit watch errors still fail closed. */ }
    const pause = () => {
      if (document.hidden) {
        stop();
        setStatus("Location paused while the page was hidden. Enable location to resume in the foreground.");
      }
    };
    document.addEventListener("visibilitychange", pause);
    return () => {
      disposed = true; generation.current += 1;
      if (watch.current !== null) navigator.geolocation?.clearWatch(watch.current);
      watch.current = null; latest.current = null;
      permissions?.removeEventListener("change", changed);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [stop]);

  useEffect(() => {
    if (!active) return;
    // A foreground freshness clock, not a provider poll or background watch restart.
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const now = Date.now(); setClock(now);
      if (latest.current && latest.current.updatedAt !== position?.updatedAt) setPosition(latest.current);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [active, position?.updatedAt]);

  const fresh = positionFresh(position, clock);
  const currentStatus = position ? !fresh ? "Position is stale. Nearby results and following are paused until a fresh fix arrives." : position.accuracy > lowAccuracyMeters ? "Low accuracy. Nearby distances are approximate; following is paused." : "Location on. Latest position stays in memory only." : status;
  return { position, fresh, status: currentStatus, permission, active, session, start, stop };
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PositionFix } from "@/src/lib/travel-planner/types";

export function usePlannerLocation() {
  const [position, setPosition] = useState<PositionFix | null>(null);
  const [status, setStatus] = useState("Location is off.");
  const [active, setActive] = useState(false);
  const watch = useRef<number | null>(null);
  const generation = useRef(0);
  const stop = useCallback(() => {
    generation.current += 1;
    if (watch.current !== null) navigator.geolocation?.clearWatch(watch.current);
    watch.current = null;
    setPosition(null);
    setActive(false);
    setStatus("Location stopped. Position cleared.");
  }, []);

  const start = useCallback(() => {
    if (!window.isSecureContext || !navigator.geolocation) {
      setStatus("Location is unavailable. Continue exploring manually.");
      return;
    }
    stop();
    const token = generation.current;
    setActive(true);
    setStatus("Waiting for browser permission and a position…");
    try {
      watch.current = navigator.geolocation.watchPosition((fix) => {
        if (token !== generation.current) return;
        const { longitude, latitude, accuracy } = fix.coords;
        if (![longitude, latitude, accuracy].every(Number.isFinite) || Math.abs(longitude) > 180 || Math.abs(latitude) > 90 || accuracy < 0) return;
        setPosition({ coordinates: [longitude, latitude], accuracy });
        setStatus(`Location on · accuracy about ${Math.round(accuracy)} m. Not saved or shared.`);
      }, (error) => {
        if (token !== generation.current) return;
        stop();
        setStatus(error.code === 1 ? "Location permission denied. Continue exploring manually." : "A position could not be obtained. Try again or explore manually.");
      }, { enableHighAccuracy: false, maximumAge: 30_000, timeout: 15_000 });
    } catch {
      stop();
      setStatus("Location is unavailable. Continue exploring manually.");
    }
  }, [stop]);

  useEffect(() => {
    const pause = () => { if (document.hidden && watch.current !== null) stop(); };
    document.addEventListener("visibilitychange", pause);
    return () => {
      generation.current += 1;
      if (watch.current !== null) navigator.geolocation?.clearWatch(watch.current);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [stop]);

  return { position, status, active, start, stop };
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** Full viewport fallback also works where the native Fullscreen API is unavailable. */
export function useWorkspaceMode() {
  const workspaceRef = useRef<HTMLElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  const exit = useCallback(async (target?: HTMLElement) => {
    if (target) returnFocus.current = target;
    if (document.fullscreenElement === workspaceRef.current) await document.exitFullscreen().catch(() => {});
    setFullscreen(false);
    requestAnimationFrame(() => returnFocus.current?.focus({ preventScroll: true }));
  }, []);
  const enter = useCallback(async () => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setFullscreen(true);
    await workspaceRef.current?.requestFullscreen?.().catch(() => {});
    workspaceRef.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!fullscreen || !workspaceRef.current) return;
    const element = workspaceRef.current;
    const bodyOverflow = document.body.style.overflow;
    const htmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    // Make only the rest of the page inert; preserve any existing inert state.
    const siblings = new Map<HTMLElement, boolean>();
    for (let node: HTMLElement | null = element; node?.parentElement; node = node.parentElement) {
      for (const sibling of node.parentElement.children) if (sibling !== node && sibling instanceof HTMLElement) {
        siblings.set(sibling, sibling.inert); sibling.setAttribute("inert", "");
      }
      if (node.parentElement === document.body) break;
    }
    const changed = () => { if (!document.fullscreenElement) void exit(); };
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); void exit(); }
      if (event.key !== "Tab") return;
      const controls = [...element.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),summary,[tabindex="0"]')].filter((node) => node.getClientRects().length && !node.closest("[hidden],[inert]"));
      const first = controls[0], last = controls.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && (document.activeElement === first || document.activeElement === element)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || document.activeElement === element)) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("fullscreenchange", changed);
    element.addEventListener("keydown", keys);
    return () => {
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = htmlOverflow;
      siblings.forEach((wasInert, node) => { node.toggleAttribute("inert", wasInert); });
      document.removeEventListener("fullscreenchange", changed);
      element.removeEventListener("keydown", keys);
    };
  }, [fullscreen, exit]);
  useEffect(() => {
    const element = workspaceRef.current;
    if (!element) return;
    // Contain map gestures/fullscreen boundaries, but let the normal page
    // scroll over controls and past a panel boundary outside fullscreen.
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || !(event.target instanceof Element)) return;
      if (!fullscreen && !event.target.closest(".leaflet-container,.maplibregl-map")) return;
      const scroller = event.target.closest<HTMLElement>("[data-workspace-scroll]");
      if (!scroller || (event.deltaY < 0 && scroller.scrollTop <= 0) || (event.deltaY > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1)) event.preventDefault();
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, [fullscreen]);
  return { workspaceRef, fullscreen, enter, exit };
}

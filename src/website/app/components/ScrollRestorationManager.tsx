"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Track whether the current navigation was triggered by browser Back/Forward (popstate)
let isPopStateNavigation = false;

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    isPopStateNavigation = true;
  });
}

export default function ScrollRestorationManager() {
  const pathname = usePathname();
  const userInteractedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isPopState = isPopStateNavigation;
    isPopStateNavigation = false; // Reset flag for next navigation

    const storageKey = `sat_scroll_${pathname}`;
    userInteractedRef.current = false;

    // Check if URL has a hash anchor (e.g. #packages-grid or #plan-trip-form)
    const hash = window.location.hash ? window.location.hash.slice(1) : "";

    if (hash) {
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }

    // CASE 1: Standard Link Click / Route Change (NOT browser Back/Forward)
    // Always start fresh at the very top of the page (scrollY = 0)
    if (!isPopState) {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      });
      // Clear any stored scroll for this path so fresh link clicks always start at the top
      try {
        sessionStorage.removeItem(storageKey);
      } catch {}
    } else {
      // CASE 2: Browser Back / Forward Button (popstate)
      // Only restore scroll position if user actually pressed the browser back/forward button
      let savedScrollY = 0;
      try {
        const stored = sessionStorage.getItem(storageKey);
        if (stored) {
          savedScrollY = parseInt(stored, 10);
        }
      } catch {}

      if (savedScrollY > 0) {
        userInteractedRef.current = false;

        const attemptScroll = () => {
          if (userInteractedRef.current) return;
          const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
          if (maxScroll <= 50) return;
          const targetY = Math.min(savedScrollY, maxScroll);
          window.scrollTo({
            top: targetY,
            behavior: "instant",
          });
        };

        attemptScroll();
        requestAnimationFrame(attemptScroll);
        const timer = setTimeout(attemptScroll, 100);
        return () => clearTimeout(timer);
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    }

    // Save scroll position as user scrolls so Back button works if they leave
    let scrollDebounce: NodeJS.Timeout | null = null;
    const onScroll = () => {
      userInteractedRef.current = true;
      if (scrollDebounce) clearTimeout(scrollDebounce);
      scrollDebounce = setTimeout(() => {
        try {
          sessionStorage.setItem(storageKey, window.scrollY.toString());
        } catch {}
      }, 100);
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    const onUserGesture = () => {
      userInteractedRef.current = true;
    };

    window.addEventListener("wheel", onUserGesture, { passive: true });
    window.addEventListener("touchmove", onUserGesture, { passive: true });
    window.addEventListener("pointerdown", onUserGesture, { passive: true });
    window.addEventListener("keydown", onUserGesture, { passive: true });

    return () => {
      if (scrollDebounce) clearTimeout(scrollDebounce);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onUserGesture);
      window.removeEventListener("touchmove", onUserGesture);
      window.removeEventListener("pointerdown", onUserGesture);
      window.removeEventListener("keydown", onUserGesture);
    };
  }, [pathname]);

  return null;
}

"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { SUSPICIOUS_DOMAINS } from "@/data/proctorData";

export interface TabEvent {
  id: string;
  url: string;
  title: string;
  timestamp: number;
  isSuspicious: boolean;
}

function isSuspiciousUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return SUSPICIOUS_DOMAINS.some((d) => host.includes(d) || host === d);
  } catch {
    return false;
  }
}

export function useTabTracking(studentId: string, enabled: boolean) {
  const [tabs, setTabs] = useState<TabEvent[]>([]);
  const [violations, setViolations] = useState<number>(0);
  const onViolationRef = useRef<((msg: string, severity: "low" | "medium" | "high" | "critical") => void) | null>(null);

  const setOnViolation = useCallback((cb: (msg: string, severity: "low" | "medium" | "high" | "critical") => void) => {
    onViolationRef.current = cb;
  }, []);

  // Track visibility changes (tab switch)
  useEffect(() => {
    if (!enabled) return;

    const handleVisibility = () => {
      if (document.hidden) {
        const event: TabEvent = {
          id: `tab-${Date.now()}`,
          url: "tab-switch",
          title: "Tab switched away from exam",
          timestamp: Date.now(),
          isSuspicious: true,
        };
        setTabs((prev) => [...prev, event]);
        setViolations((v) => v + 1);
        onViolationRef.current?.("Tab switch detected — left exam window", "high");
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [enabled]);

  // Track window blur
  useEffect(() => {
    if (!enabled) return;

    const handleBlur = () => {
      const event: TabEvent = {
        id: `tab-${Date.now()}`,
        url: "window-blur",
        title: "Window lost focus",
        timestamp: Date.now(),
        isSuspicious: false,
      };
      setTabs((prev) => [...prev, event]);
      onViolationRef.current?.("Window lost focus", "medium");
    };

    window.addEventListener("blur", handleBlur);
    return () => window.removeEventListener("blur", handleBlur);
  }, [enabled]);

  // Report a new tab (called from proctor or student)
  const reportTab = useCallback((url: string, title: string) => {
    const suspicious = isSuspiciousUrl(url);
    const event: TabEvent = {
      id: `tab-${Date.now()}`,
      url,
      title,
      timestamp: Date.now(),
      isSuspicious: suspicious,
    };
    setTabs((prev) => [...prev, event]);
    if (suspicious) {
      setViolations((v) => v + 1);
      onViolationRef.current?.(`Suspicious site opened: ${new URL(url.startsWith("http") ? url : `https://${url}`).hostname}`, "critical");
    }
  }, []);

  return { tabs, violations, reportTab, setOnViolation };
}

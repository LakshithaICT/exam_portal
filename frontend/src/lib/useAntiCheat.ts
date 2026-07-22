"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export interface Violation {
  id: string;
  type:
    | "screenshot"
    | "copy"
    | "paste"
    | "cut"
    | "right-click"
    | "tab-switch"
    | "window-blur"
    | "devtools"
    | "forbidden-key"
    | "print";
  message: string;
  timestamp: number;
  severity: "low" | "medium" | "high" | "critical";
}

interface UseAntiCheatOptions {
  maxWarnings?: number;
  onViolation?: (violation: Violation) => void;
  onCriticalThreshold?: (violations: Violation[]) => void;
}

const CRITICAL_THRESHOLD = 5;

function getSeverity(type: Violation["type"]): Violation["severity"] {
  switch (type) {
    case "tab-switch":
    case "window-blur":
      return "high";
    case "screenshot":
    case "print":
    case "devtools":
      return "critical";
    case "copy":
    case "paste":
    case "cut":
      return "medium";
    case "right-click":
      return "low";
    case "forbidden-key":
      return "medium";
    default:
      return "low";
  }
}

export function useAntiCheat(options: UseAntiCheatOptions = {}) {
  const { maxWarnings = 10, onViolation, onCriticalThreshold } = options;
  const [violations, setViolations] = useState<Violation[]>([]);
  const [isBlocked, setIsBlocked] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const warningTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const devToolsOpenRef = useRef(false);

  const addViolation = useCallback(
    (type: Violation["type"], message: string) => {
      const violation: Violation = {
        id: `v-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type,
        message,
        timestamp: Date.now(),
        severity: getSeverity(type),
      };

      setViolations((prev) => {
        const updated = [...prev, violation];
        if (updated.length >= CRITICAL_THRESHOLD) {
          onCriticalThreshold?.(updated);
        }
        return updated;
      });

      onViolation?.(violation);

      setShowWarning(true);
      if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
      warningTimeoutRef.current = setTimeout(() => setShowWarning(false), 3000);
    },
    [onViolation, onCriticalThreshold]
  );

  useEffect(() => {
    if (violations.length >= maxWarnings) {
      setIsBlocked(true);
    }
  }, [violations.length, maxWarnings]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;
      const shift = e.shiftKey;

      if (key === "printscreen") {
        e.preventDefault();
        addViolation("screenshot", "Screenshot attempt detected (PrintScreen)");
        return;
      }

      if (key === "insert" && shift) {
        e.preventDefault();
        addViolation("screenshot", "Screenshot attempt detected (Shift+Insert)");
        return;
      }

      if (ctrl && key === "c" && !window.getSelection()?.toString()) {
        e.preventDefault();
        addViolation("copy", "Copy action blocked (Ctrl+C)");
        return;
      }

      if (ctrl && key === "v") {
        e.preventDefault();
        addViolation("paste", "Paste action blocked (Ctrl+V)");
        return;
      }

      if (ctrl && key === "x") {
        e.preventDefault();
        addViolation("cut", "Cut action blocked (Ctrl+X)");
        return;
      }

      if (ctrl && key === "a") {
        e.preventDefault();
        addViolation("forbidden-key", "Select all blocked (Ctrl+A)");
        return;
      }

      if (ctrl && key === "s") {
        e.preventDefault();
        addViolation("forbidden-key", "Save blocked (Ctrl+S)");
        return;
      }

      if (ctrl && key === "p") {
        e.preventDefault();
        addViolation("print", "Print blocked (Ctrl+P)");
        return;
      }

      if (ctrl && key === "u") {
        e.preventDefault();
        addViolation("devtools", "View source blocked (Ctrl+U)");
        return;
      }

      if (ctrl && shift && key === "i") {
        e.preventDefault();
        addViolation("devtools", "DevTools blocked (Ctrl+Shift+I)");
        return;
      }

      if (ctrl && shift && key === "j") {
        e.preventDefault();
        addViolation("devtools", "DevTools blocked (Ctrl+Shift+J)");
        return;
      }

      if (ctrl && shift && key === "c") {
        e.preventDefault();
        addViolation("devtools", "Inspect element blocked (Ctrl+Shift+C)");
        return;
      }

      if (key === "f12") {
        e.preventDefault();
        addViolation("devtools", "DevTools blocked (F12)");
        return;
      }

      if (ctrl && key === "r") {
        e.preventDefault();
        addViolation("forbidden-key", "Page refresh blocked (Ctrl+R)");
        return;
      }

      if (ctrl && key === "l") {
        e.preventDefault();
        addViolation("forbidden-key", "Address bar blocked (Ctrl+L)");
        return;
      }

      if (ctrl && key === "n") {
        e.preventDefault();
        addViolation("forbidden-key", "New window blocked (Ctrl+N)");
        return;
      }

      if (ctrl && key === "t") {
        e.preventDefault();
        addViolation("forbidden-key", "New tab blocked (Ctrl+T)");
        return;
      }

      if (ctrl && key === "w") {
        e.preventDefault();
        addViolation("forbidden-key", "Close tab blocked (Ctrl+W)");
        return;
      }

      if (key === "escape") {
        e.preventDefault();
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      addViolation("right-click", "Right-click blocked");
    };

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      addViolation("copy", "Copy action blocked");
    };

    const handlePaste = (e: ClipboardEvent) => {
      e.preventDefault();
      addViolation("paste", "Paste action blocked");
    };

    const handleCut = (e: ClipboardEvent) => {
      e.preventDefault();
      addViolation("cut", "Cut action blocked");
    };

    const handleSelectStart = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
      e.preventDefault();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        addViolation("tab-switch", "Tab switch detected — exam lost focus");
      }
    };

    const handleWindowBlur = () => {
      addViolation("window-blur", "Window focus lost — possible tab switch");
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    const handlePrint = () => {
      addViolation("print", "Print attempt detected");
    };

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("paste", handlePaste);
    document.addEventListener("cut", handleCut);
    document.addEventListener("selectstart", handleSelectStart);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("beforeprint", handlePrint);
    window.addEventListener("afterprint", handlePrint);

    document.documentElement.requestFullscreen?.().catch(() => {});

    const fullscreenHandler = () => {
      if (!document.fullscreenElement) {
        addViolation("tab-switch", "Fullscreen exited — exam must remain in fullscreen");
        document.documentElement.requestFullscreen?.().catch(() => {});
      }
    };
    document.addEventListener("fullscreenchange", fullscreenHandler);

    const devToolsInterval = setInterval(() => {
      const widthThreshold = window.outerWidth - window.innerWidth > 160;
      const heightThreshold = window.outerHeight - window.innerHeight > 160;

      if (widthThreshold || heightThreshold) {
        if (!devToolsOpenRef.current) {
          devToolsOpenRef.current = true;
          addViolation("devtools", "Developer tools detected");
        }
      } else {
        devToolsOpenRef.current = false;
      }
    }, 1000);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("paste", handlePaste);
      document.removeEventListener("cut", handleCut);
      document.removeEventListener("selectstart", handleSelectStart);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("beforeprint", handlePrint);
      window.removeEventListener("afterprint", handlePrint);
      document.removeEventListener("fullscreenchange", fullscreenHandler);
      clearInterval(devToolsInterval);
      if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
    };
  }, [addViolation]);

  return {
    violations,
    isBlocked,
    showWarning,
    violationCount: violations.length,
    criticalCount: violations.filter((v) => v.severity === "critical").length,
    highCount: violations.filter((v) => v.severity === "high").length,
  };
}

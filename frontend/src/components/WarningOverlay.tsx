"use client";

import type { Violation } from "@/lib/useAntiCheat";

interface WarningOverlayProps {
 show: boolean;
 latestViolation: Violation | null;
}

export default function WarningOverlay({
 show,
 latestViolation,
}: WarningOverlayProps) {
 if (!show || !latestViolation) return null;

 const colors: Record<Violation["severity"], string> = {
 low: "border-yellow-500/50 bg-yellow-500/10 text-yellow-400",
 medium: "border-orange-500/50 bg-orange-500/10 text-orange-400",
 high: "border-red-500/50 bg-red-500/10 text-red-400",
 critical: "border-red-600/60 bg-red-600/15 text-red-300",
 };

 const icons: Record<Violation["type"], string> = {
 screenshot: "📸",
 copy: "📋",
 paste: "📋",
 cut: "✂️",
 "right-click": "🖱️",
 "tab-switch": "📑",
 "window-blur": "🪟",
 devtools: "🔧",
 "forbidden-key": "🚫",
 print: "🖨️",
 };

 return (
 <div className="fixed top-4 right-4 z-[100] animate-slide-down max-w-sm">
 <div
 className={`px-5 py-3 rounded-xl border shadow-2xl flex items-center gap-3 ${colors[latestViolation.severity]}`}
 >
 <span className="text-lg">{icons[latestViolation.type]}</span>
 <div>
 <p className="text-sm font-semibold">{latestViolation.message}</p>
 <p className="text-[10px] opacity-70 font-mono mt-0.5">
 Violation recorded — {latestViolation.severity.toUpperCase()}
 </p>
 </div>
 </div>
 </div>
 );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useExam } from "@/lib/ExamContext";

export default function Timer() {
 const { getTimeRemaining, state, completeExam } = useExam();
 const [display, setDisplay] = useState("");
 const submittedRef = useRef(false);

 useEffect(() => {
 if (state.isCompleted || !state.startTime) return;

 const tick = () => {
 const remaining = getTimeRemaining();
 const mins = Math.floor(remaining / 60);
 const secs = remaining % 60;
 setDisplay(
 `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
 );
 if (remaining <= 0) {
 setDisplay("00:00");
 if (!submittedRef.current) {
 submittedRef.current = true;
 completeExam();
 }
 }
 };

 tick();
 const interval = setInterval(tick, 1000);
 return () => clearInterval(interval);
 }, [completeExam, getTimeRemaining, state.isCompleted, state.startTime]);

 if (!display) return null;

 const [mins] = display.split(":").map(Number);
 const isLow = mins < 5;

 return (
 <div
 className={`flex items-center gap-2 px-4 py-2 rounded-lg border font-mono text-lg font-bold ${
 isLow
 ? "border-cyber-red/50 bg-cyber-red/10 text-cyber-red animate-pulse-green"
 : "border-cyber-purple/30 bg-cyber-purple/5 text-cyber-purple"
 }`}
 >
 <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
 <circle cx="12" cy="12" r="10" />
 <path d="M12 6v6l4 2" />
 </svg>
 {display}
 </div>
 );
}

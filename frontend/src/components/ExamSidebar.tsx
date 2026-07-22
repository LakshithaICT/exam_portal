"use client";

import { useExam } from "@/lib/ExamContext";
import Timer from "./Timer";
import QuestionPalette from "./QuestionPalette";

export default function ExamSidebar() {
 const { state, completeExam } = useExam();

 if (!state.currentExam) return null;

 const total = state.currentExam.totalQuestions;
 const answered = Object.keys(state.answers).length;

 return (
 <aside className="hidden w-72 flex-shrink-0 bg-cyber-darker border-l border-cyber-border p-5 lg:flex lg:flex-col gap-6 overflow-y-auto">
  <div className="flex items-center gap-3 pb-4 border-b border-cyber-border">
  <div>
  <h2 className="text-sm font-bold text-cyber-text">
    {state.currentExam.title}
  </h2>
  <p className="text-xs text-cyber-muted">Exam in progress</p>
 </div>
 </div>

 <div className="flex items-center justify-between">
 <Timer />
 <span className="text-xs text-cyber-muted font-mono">
 {answered}/{total}
 </span>
 </div>

 <div className="w-full bg-cyber-surface rounded-full h-1.5 overflow-hidden">
 <div
 className="h-full bg-cyber-purple rounded-full transition-all duration-300"
 style={{ width: `${(answered / total) * 100}%` }}
 />
 </div>

 <QuestionPalette />

 <div className="mt-auto pt-4 border-t border-cyber-border space-y-2">
 <div className="flex items-center gap-3 text-xs text-cyber-muted">
 <span className="flex items-center gap-1.5">
 <span className="w-3 h-3 rounded bg-cyber-purple/30 border border-cyber-purple/50" />
 Answered
 </span>
 <span className="flex items-center gap-1.5">
 <span className="w-3 h-3 rounded bg-cyber-surface border border-cyber-border" />
 Unanswered
 </span>
 <span className="flex items-center gap-1.5">
 <span className="w-3 h-3 rounded bg-cyber-red/20 border border-cyber-red/40" />
 Flagged
 </span>
 </div>
 <button
 onClick={completeExam}
 className="w-full px-4 py-2.5 rounded-lg bg-cyber-red text-white text-sm font-semibold hover:bg-cyber-red/90 transition-all"
 >
 Submit Exam
 </button>
 </div>
 </aside>
 );
}

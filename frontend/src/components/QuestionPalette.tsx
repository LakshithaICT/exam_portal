"use client";

import { useExam } from "@/lib/ExamContext";

export default function QuestionPalette() {
 const {
 state,
 getCurrentSectionQuestions,
 setQuestion,
 setSection,
 } = useExam();

 if (!state.currentExam) return null;

 let globalIndex = 0;

 return (
 <div className="space-y-4">
 <h3 className="text-sm font-semibold text-cyber-purple uppercase tracking-wider">
 Question Palette
 </h3>
 <div className="flex flex-wrap gap-1.5">
 {state.currentExam.sections.map((section, si) => {
 const sectionQuestions = section.questions;
 const startIndex = globalIndex;
 globalIndex += sectionQuestions.length;

 return (
 <div key={si} className="w-full">
 <button
 onClick={() => setSection(si)}
 className={`text-xs px-2 py-1 rounded transition-colors w-full text-left ${
 state.currentSectionIndex === si
 ? "bg-cyber-purple text-white"
 : "text-cyber-muted hover:text-cyber-text hover:bg-cyber-surface"
 }`}
 >
 {section.title}
 </button>
 <div className="flex flex-wrap gap-1 mt-1.5 pl-1">
 {sectionQuestions.map((q, qi) => {
 const idx = startIndex + qi;
 const isAnswered = state.answers[q.id] !== undefined;
 const isFlagged = state.flaggedQuestions.includes(q.id);
 const isCurrent =
 state.currentSectionIndex === si &&
 state.currentQuestionIndex === qi;

 return (
 <button
 key={q.id}
 onClick={() => {
 setSection(si);
 setQuestion(qi);
 }}
 className={`w-8 h-8 rounded text-xs font-mono font-bold transition-all ${
 isCurrent
 ? "ring-2 ring-cyber-blue ring-offset-1 ring-offset-cyber-dark"
 : ""
 } ${
 isAnswered && isFlagged
 ? "bg-cyber-purple text-white"
 : isAnswered
 ? "bg-cyber-purple text-white"
 : isFlagged
 ? "bg-cyber-red text-white"
 : "bg-cyber-surface text-cyber-muted border border-cyber-border hover:border-cyber-text/30"
 }`}
 >
 {idx + 1}
 </button>
 );
 })}
 </div>
 </div>
 );
 })}
 </div>
 </div>
 );
}

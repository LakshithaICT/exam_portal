"use client";

import { useExam } from "@/lib/ExamContext";
import type { Question } from "@/data/examData";

export default function QuestionCard({ question }: { question: Question }) {
 const { state, answerQuestion, toggleFlag } = useExam();
 const selectedAnswer = state.answers[question.id];
 const isFlagged = state.flaggedQuestions.includes(question.id);

 const handleSelect = (option: string) => {
 if (question.type === "multiple-answer") {
 const current = (selectedAnswer as string[]) || [];
 const updated = current.includes(option)
 ? current.filter((a) => a !== option)
 : [...current, option];
 answerQuestion(question.id, updated);
 } else {
 answerQuestion(question.id, option);
 }
 };

 const typeLabel =
 question.type === "multiple-choice"
 ? "Single Choice"
 : question.type === "true-false"
 ? "True / False"
 : question.type === "multiple-answer"
 ? "Multiple Answer"
 : "Drag & Drop";

 const typeColor =
 question.type === "multiple-choice"
 ? "text-cyber-blue border-cyber-blue/30"
 : question.type === "true-false"
 ? "text-cyber-purple border-cyber-purple/30"
 : question.type === "multiple-answer"
 ? "text-cyber-purple border-cyber-purple/30"
 : "text-cyber-red border-cyber-red/30";

 return (
 <div className="animate-fade-in">
 <div className="flex items-center justify-between mb-4">
 <span
 className={`text-xs font-mono px-2.5 py-1 rounded border ${typeColor}`}
 >
 {typeLabel}
 </span>
 <button
 onClick={() => toggleFlag(question.id)}
 className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
 isFlagged
 ? "bg-cyber-red text-white"
 : "bg-cyber-surface text-cyber-muted border-cyber-border hover:text-cyber-text hover:border-cyber-text/30"
 }`}
 >
 <svg
 className="w-3.5 h-3.5"
 viewBox="0 0 24 24"
 fill={isFlagged ? "currentColor" : "none"}
 stroke="currentColor"
 strokeWidth="2"
 >
 <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
 <line x1="4" y1="22" x2="4" y2="15" />
 </svg>
 {isFlagged ? "Flagged" : "Flag"}
 </button>
 </div>

 <h2 className="text-lg font-semibold text-cyber-text mb-6 leading-relaxed">
 {question.question}
 </h2>

 <div className="space-y-2.5">
 {question.options.map((option, i) => {
 const isSelected = Array.isArray(selectedAnswer)
 ? selectedAnswer.includes(option)
 : selectedAnswer === option;

 return (
 <button
 key={i}
 onClick={() => handleSelect(option)}
 className={`w-full text-left px-4 py-3.5 rounded-lg border transition-all duration-150 flex items-center gap-3 group ${
 isSelected
 ? "bg-cyber-purple border-cyber-purple text-white"
 : "bg-cyber-surface border-cyber-border text-cyber-text hover:border-cyber-text/30 hover:bg-cyber-surface"
 }`}
 >
 <span
 className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all ${
 isSelected
 ? "border-cyber-purple bg-cyber-purple text-cyber-dark"
 : "border-cyber-muted group-hover:border-cyber-text"
 }`}
 >
 {question.type === "true-false"
 ? i === 0
 ? "T"
 : "F"
 : String.fromCharCode(65 + i)}
 </span>
 <span className="text-sm">{option}</span>
 </button>
 );
 })}
 </div>
 </div>
 );
}

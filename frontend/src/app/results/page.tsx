"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useExam } from "@/lib/ExamContext";
import { useRouter } from "next/navigation";
import { exams } from "@/data/examData";

export default function ResultsPage() {
 const router = useRouter();
 const { state, getScore, reset } = useExam();
 const [score, setScore] = useState(0);
 const [expandedSection, setExpandedSection] = useState<number | null>(null);

 useEffect(() => {
 if (!state.currentExam || !state.isCompleted) {
 router.push("/");
 return;
 }
 setScore(getScore());
 }, [state.currentExam, state.isCompleted, getScore, router]);

 if (!state.currentExam || !state.isCompleted) {
 return (
 <div className="min-h-screen bg-cyber-dark flex items-center justify-center">
 <div className="text-cyber-muted">Redirecting...</div>
 </div>
 );
 }

 const passed = score >= state.currentExam.passingScore;
 const timeSpent = state.startTime && state.endTime
 ? Math.floor((state.endTime - state.startTime) / 1000)
 : 0;
 const mins = Math.floor(timeSpent / 60);
 const secs = timeSpent % 60;
 const answered = Object.keys(state.answers).length;
 const total = state.currentExam.totalQuestions;

 let totalCorrect = 0;
 for (const section of state.currentExam.sections) {
 for (const q of section.questions) {
 const userAnswer = state.answers[q.id];
 if (!userAnswer) continue;
 if (Array.isArray(q.correctAnswer)) {
 if (
 Array.isArray(userAnswer) &&
 q.correctAnswer.length === userAnswer.length &&
 q.correctAnswer.every((a) => userAnswer.includes(a))
 ) {
 totalCorrect++;
 }
 } else {
 if (userAnswer === q.correctAnswer) {
 totalCorrect++;
 }
 }
 }
 }

 return (
 <div className="min-h-screen bg-cyber-dark relative">
 <div className="pointer-events-none fixed inset-0 z-50" style={{ background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,180,216,0.02) 2px, rgba(0,180,216,0.02) 4px)" }} />

 <header className="border-b border-cyber-border bg-cyber-darker ">
 <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
  <div className="flex items-center gap-3">
  <h1 className="text-base font-bold text-cyber-text">
    Exam Results
  </h1>
  </div>
 <Link
 href="/"
 className="shrink-0 px-3 sm:px-4 py-2 rounded-lg border border-cyber-border text-xs sm:text-sm text-cyber-text hover:border-cyber-text/30 transition-all"
 >
 Back to Dashboard
 </Link>
 </div>
 </header>

 <main className="max-w-4xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
 <div className="text-center mb-10 animate-fade-in">
 <div
 className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold mb-4 ${
 passed
 ? "bg-cyber-purple text-white"
 : "bg-cyber-red text-white"
 }`}
 >
 <span className="w-2 h-2 rounded-full bg-current animate-pulse-green" />
 {passed ? "PASSED" : "FAILED"} —{" "}
 {state.currentExam.title}
 </div>

 <h2 className="text-5xl font-bold mb-2">
 <span className={passed ? "text-cyber-purple" : "text-cyber-red"}>
 {score}%
 </span>
 </h2>
 <p className="text-cyber-muted">
 Passing score: {state.currentExam.passingScore}%
 </p>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-8 sm:mb-10 animate-fade-in">
 {[
 {
 label: "Questions Answered",
 value: `${answered}/${total}`,
 color: answered === total ? "text-cyber-purple" : "text-cyber-blue",
 },
 {
 label: "Correct Answers",
 value: `${totalCorrect}/${total}`,
 color: "text-cyber-purple",
 },
 {
 label: "Time Spent",
 value: `${mins}m ${secs}s`,
 color: "text-cyber-blue",
 },
 ].map((stat) => (
 <div
 key={stat.label}
 className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5 text-center"
 >
 <div className={`text-2xl font-bold font-mono ${stat.color}`}>
 {stat.value}
 </div>
 <div className="text-xs text-cyber-muted mt-1">{stat.label}</div>
 </div>
 ))}
 </div>

 <div className="space-y-4 animate-fade-in">
 <h3 className="text-lg font-semibold text-cyber-text">
 Section Breakdown
 </h3>
 {state.currentExam.sections.map((section, si) => {
 let correct = 0;
 for (const q of section.questions) {
 const userAnswer = state.answers[q.id];
 if (!userAnswer) continue;
 if (Array.isArray(q.correctAnswer)) {
 if (
 Array.isArray(userAnswer) &&
 q.correctAnswer.length === userAnswer.length &&
 q.correctAnswer.every((a) => userAnswer.includes(a))
 ) {
 correct++;
 }
 } else {
 if (userAnswer === q.correctAnswer) {
 correct++;
 }
 }
 }
 const sectionScore = Math.round(
 (correct / section.questions.length) * 100
 );

 return (
 <div
 key={si}
 className="border border-cyber-border rounded-xl bg-cyber-surface/30 overflow-hidden"
 >
 <button
 onClick={() =>
 setExpandedSection(
 expandedSection === si ? null : si
 )
 }
 className="w-full flex items-center justify-between p-4 hover:bg-cyber-surface/50 transition-colors"
 >
 <div className="flex items-center gap-3">
 <span className="text-sm font-semibold text-cyber-text">
 {section.title}
 </span>
 <span className="text-xs text-cyber-muted">
 {correct}/{section.questions.length}
 </span>
 </div>
 <div className="flex items-center gap-3">
 <span
 className={`text-sm font-bold font-mono ${
 sectionScore >= 70
 ? "text-cyber-purple"
 : "text-cyber-red"
 }`}
 >
 {sectionScore}%
 </span>
 <svg
 className={`w-4 h-4 text-cyber-muted transition-transform ${
 expandedSection === si ? "rotate-180" : ""
 }`}
 viewBox="0 0 24 24"
 fill="none"
 stroke="currentColor"
 strokeWidth="2"
 >
 <path d="M6 9l6 6 6-6" />
 </svg>
 </div>
 </button>

 {expandedSection === si && (
 <div className="border-t border-cyber-border p-4 space-y-3">
 {section.questions.map((q) => {
 const userAnswer = state.answers[q.id];
 let isCorrect = false;
 if (userAnswer) {
 if (Array.isArray(q.correctAnswer)) {
 isCorrect =
 Array.isArray(userAnswer) &&
 q.correctAnswer.length === userAnswer.length &&
 q.correctAnswer.every((a) =>
 userAnswer.includes(a)
 );
 } else {
 isCorrect = userAnswer === q.correctAnswer;
 }
 }

 return (
 <div
 key={q.id}
 className={`p-3 rounded-lg border text-sm ${
 isCorrect
 ? "bg-cyber-purple/5 border-cyber-purple/20"
 : userAnswer
 ? "bg-cyber-red/5 border-cyber-red/20"
 : "bg-cyber-surface border-cyber-border"
 }`}
 >
 <div className="flex items-start gap-2">
 <span
 className={`font-mono text-xs mt-0.5 ${
 isCorrect
 ? "text-cyber-purple"
 : "text-cyber-red"
 }`}
 >
 {isCorrect ? "[OK]" : "[--]"}
 </span>
 <div className="flex-1 min-w-0">
 <p className="text-cyber-text">{q.question}</p>
 {userAnswer && (
 <p className="text-xs text-cyber-muted mt-1">
 Your answer:{" "}
 <span
 className={
 isCorrect
 ? "text-cyber-purple"
 : "text-cyber-red"
 }
 >
 {Array.isArray(userAnswer)
 ? userAnswer.join(", ")
 : userAnswer}
 </span>
 </p>
 )}
 {!isCorrect && (
 <p className="text-xs text-cyber-purple mt-1">
 Correct:{" "}
 {Array.isArray(q.correctAnswer)
 ? q.correctAnswer.join(", ")
 : q.correctAnswer}
 </p>
 )}
 <p className="text-xs text-cyber-muted mt-1 italic">
 {q.explanation}
 </p>
 </div>
 </div>
 </div>
 );
 })}
 </div>
 )}
 </div>
 );
 })}
 </div>

 <div className="flex items-center justify-center gap-4 mt-10 animate-fade-in">
 <button
 onClick={() => {
 reset();
 router.push("/");
 }}
 className="px-6 py-3 rounded-lg bg-cyber-purple text-white font-semibold text-sm hover:bg-cyber-purple/90 transition-all"
 >
 Back to Dashboard
 </button>
 <button
 onClick={() => {
 reset();
 router.push("/exam");
 }}
 className="px-6 py-3 rounded-lg bg-cyber-purple text-white font-semibold text-sm hover:bg-cyber-purple/90 transition-all"
 >
 Retake Exam
 </button>
 </div>
 </main>
 </div>
 );
}

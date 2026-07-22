"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useExam } from "@/lib/ExamContext";
import { useAntiCheat, type Violation } from "@/lib/useAntiCheat";
import QuestionCard from "@/components/QuestionCard";
import ExamSidebar from "@/components/ExamSidebar";
import WarningOverlay from "@/components/WarningOverlay";
import BlockedScreen from "@/components/BlockedScreen";
import ProctorClient from "@/components/ProctorClient";

interface StudentUser {
  id: string;
  name: string;
  email: string;
  status: string;
}

export default function ExamPage() {
 const router = useRouter();
 const [student, setStudent] = useState<StudentUser | null>(null);
 const [loading, setLoading] = useState(true);

 const {
 state,
 startExam,
 addProctorFlag,
 getCurrentQuestion,
 getCurrentSectionQuestions,
 nextQuestion,
 prevQuestion,
 setSection,
 } = useExam();

 useEffect(() => {
   const stored = localStorage.getItem("student_user");
   if (!stored) {
     router.push("/login/student");
     return;
   }
   try {
     const user = JSON.parse(stored);
     setStudent(user);
   } catch {
     router.push("/login/student");
   } finally {
     setLoading(false);
   }
 }, [router]);

 const latestViolationRef = useRef<Violation | null>(null);

 const handleViolation = useCallback(
 (v: Violation) => {
 latestViolationRef.current = v;
 addProctorFlag({
 id: v.id,
 type: v.type,
 message: v.message,
 timestamp: v.timestamp,
 severity: v.severity,
 });
 },
 [addProctorFlag]
 );

 const {
 violations,
 isBlocked,
 showWarning,
 violationCount,
 criticalCount,
 } = useAntiCheat({
 maxWarnings: 8,
 onViolation: handleViolation,
 });

 const latestViolation =
 violations.length > 0 ? violations[violations.length - 1] : null;

 useEffect(() => {
   if (!state.currentExam && !state.isCompleted) {
     startExam("ceh-practical");
   }
 }, [state.currentExam, state.isCompleted, startExam]);

 useEffect(() => {
   if (state.isCompleted) {
     router.push("/results");
   }
 }, [state.isCompleted, router]);

 if (loading) {
   return (
     <div className="min-h-screen bg-cyber-dark flex items-center justify-center">
       <div className="flex items-center gap-3 text-cyber-purple">
         <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
           <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
           <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
         </svg>
         Loading...
       </div>
     </div>
   );
 }

 if (!student) {
   return null;
 }

 if (!state.currentExam) {
   return (
     <div className="min-h-screen bg-cyber-dark flex items-center justify-center">
       <div className="flex items-center gap-3 text-cyber-purple">
         <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
           <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
           <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
         </svg>
         Initializing exam...
       </div>
     </div>
   );
 }

 const question = getCurrentQuestion();
 const sectionQuestions = getCurrentSectionQuestions();
 const section = state.currentExam.sections[state.currentSectionIndex];
 const isFirst = state.currentQuestionIndex === 0;
 const isLast = state.currentQuestionIndex === sectionQuestions.length - 1;

 if (!question) return null;

 const questionNum = state.currentQuestionIndex + 1;

 return (
 <div className="min-h-screen bg-cyber-dark flex select-none">
 <div className="pointer-events-none fixed inset-0 z-50" style={{ background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,180,216,0.02) 2px, rgba(0,180,216,0.02) 4px)" }} />
 <WarningOverlay show={showWarning} latestViolation={latestViolation} />
 {isBlocked && (
 <BlockedScreen
 violationCount={violationCount}
 criticalCount={criticalCount}
 />
 )}
 {student && (
   <ProctorClient
     studentId={student.id}
     studentName={student.name}
     examTitle={state.currentExam?.title || "Exam"}
     enabled={true}
     onViolation={(msg, severity) => {
       addProctorFlag({
         id: `proctor-${Date.now()}`,
         type: "suspicious-activity",
         message: msg,
         timestamp: Date.now(),
         severity,
       });
     }}
   />
 )}

 <div className="flex-1 flex flex-col min-w-0">
 <header className="border-b border-cyber-border bg-cyber-darker ">
 <div className="flex items-center justify-between gap-3 px-4 sm:px-6 h-14">
  <div className="flex items-center gap-3">
    <span className="max-w-[42vw] truncate text-sm text-cyber-muted font-mono">
      {section?.title || "Exam"}
    </span>
    <div className="h-4 w-px bg-cyber-border" />
    <span className="text-sm text-cyber-text font-mono">
 Q{questionNum}
 <span className="text-cyber-muted">
 /{sectionQuestions.length}
 </span>
 </span>
 </div>
 <div className="flex shrink-0 items-center gap-2 sm:gap-4">
 {violationCount > 0 && (
 <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cyber-red text-white text-[10px] font-mono">
 <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
 <path d="M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
 </svg>
 {violationCount} flag{violationCount !== 1 && "s"}
 </div>
 )}
  <div className="flex items-center gap-2 text-xs text-cyber-muted">
    <span className="w-1.5 h-1.5 rounded-full bg-cyber-purple animate-pulse-green" />
    Live
  </div>
 </div>
 </div>
 </header>

 <div className="flex-1 overflow-y-auto p-4 sm:p-6">
 <div className="max-w-3xl mx-auto">
 <div className="flex items-center gap-2 mb-6 text-xs text-cyber-muted font-mono">
 <span className="text-cyber-purple">
 Section {state.currentSectionIndex + 1}
 </span>
 <span>/</span>
 <span>{state.currentExam.sections.length}</span>
 <span className="w-1 h-1 rounded-full bg-cyber-muted mx-1" />
 <span>
 Question {questionNum} of {sectionQuestions.length}
 </span>
 </div>

 <QuestionCard question={question} />

 <div className="flex items-center justify-between gap-3 mt-8 pt-5 sm:pt-6 border-t border-cyber-border">
 <button
 onClick={prevQuestion}
 disabled={isFirst}
 className="px-3 sm:px-5 py-2.5 rounded-lg border border-cyber-border text-cyber-text text-sm font-medium hover:border-cyber-text/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
 >
 <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
 <path d="M19 12H5M12 19l-7-7 7-7" />
 </svg>
 Previous
 </button>
 <div className="hidden sm:flex items-center gap-3">
 <span className="text-xs text-cyber-muted font-mono">
 {questionNum} / {sectionQuestions.length}
 </span>
 </div>
 {!isLast ? (
 <button
 onClick={nextQuestion}
 className="px-3 sm:px-5 py-2.5 rounded-lg bg-cyber-purple text-white text-sm font-semibold hover:bg-cyber-purple/90 transition-all flex items-center gap-2"
 >
 Next
 <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
 <path d="M5 12h14M12 5l7 7-7 7" />
 </svg>
 </button>
 ) : (
 <button
 onClick={() => {
 if (!state.currentExam) return;
 const nextSection = state.currentSectionIndex + 1;
 if (nextSection < state.currentExam.sections.length) {
 setSection(nextSection);
 }
 }}
 className="px-3 sm:px-5 py-2.5 rounded-lg bg-cyber-purple text-white text-sm font-semibold hover:bg-cyber-purple/90 transition-all flex items-center gap-2"
 >
 Next Section
 <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
 <path d="M5 12h14M12 5l7 7-7 7" />
 </svg>
 </button>
 )}
 </div>
 </div>
 </div>
 </div>

 <ExamSidebar />
 </div>
 );
}

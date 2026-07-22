"use client";

import { useRouter } from "next/navigation";
import { useExam } from "@/lib/ExamContext";

interface BlockedScreenProps {
 violationCount: number;
 criticalCount: number;
}

export default function BlockedScreen({
 violationCount,
 criticalCount,
}: BlockedScreenProps) {
 const router = useRouter();
 const { completeExam } = useExam();

 return (
 <div className="fixed inset-0 z-[200] bg-cyber-dark flex items-center justify-center">
 <div className="max-w-md w-full mx-4 border border-cyber-red/30 rounded-2xl bg-cyber-surface p-8 text-center">
 <div className="w-16 h-16 rounded-full bg-cyber-red/10 border border-cyber-red/30 flex items-center justify-center mx-auto mb-6">
 <svg
 className="w-8 h-8 text-cyber-red"
 viewBox="0 0 24 24"
 fill="none"
 stroke="currentColor"
 strokeWidth="2"
 >
 <path d="M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
 </svg>
 </div>
 <h2 className="text-xl font-bold text-cyber-red mb-3">
 Exam Suspended
 </h2>
  <p className="text-sm text-cyber-muted mb-4">
    Too many violations detected. Your exam has been flagged.
  </p>
 <div className="grid grid-cols-2 gap-3 mb-6">
 <div className="border border-cyber-border rounded-lg p-3 bg-cyber-dark">
 <p className="text-2xl font-bold text-cyber-red">
 {violationCount}
 </p>
 <p className="text-[10px] text-cyber-muted font-mono uppercase">
 Total Violations
 </p>
 </div>
 <div className="border border-cyber-border rounded-lg p-3 bg-cyber-dark">
 <p className="text-2xl font-bold text-cyber-red">
 {criticalCount}
 </p>
 <p className="text-[10px] text-cyber-muted font-mono uppercase">
 Critical Alerts
 </p>
 </div>
 </div>
 <p className="text-xs text-cyber-muted mb-6">
 Contact your exam administrator if you believe this is an error.
 </p>
 <button
 onClick={() => {
 completeExam();
 router.push("/");
 }}
 className="w-full px-4 py-2.5 rounded-lg border border-cyber-red/30 text-cyber-red text-sm font-semibold hover:bg-cyber-red/10 transition-all"
 >
 Exit Exam
 </button>
 </div>
 </div>
 );
}

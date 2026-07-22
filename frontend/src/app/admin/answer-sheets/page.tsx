"use client";

import { useState, useMemo } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import PaginationBar from "@/components/admin/shared/PaginationBar";

export default function AnswerSheets() {
  const { state } = useAdminStore();
  const { examResults, pageSize, quizQuestions: allQuestions } = state;

 const [search, setSearch] = useState("");
 const [selectedResult, setSelectedResult] = useState<string | null>(null);
 const [page, setPage] = useState(1);

 const normalizedResults = useMemo(() => examResults.map((result: any) => ({
   ...result,
   studentId: result.studentId ?? result.student_id,
   studentName: result.studentName ?? result.student_name ?? "Unknown student",
   examId: result.examId ?? result.exam_id,
   examTitle: result.examTitle ?? result.exam_title ?? "Untitled exam",
   sectionScores: result.sectionScores ?? result.section_scores ?? [],
 })), [examResults]);

 const filtered = useMemo(() => {
 let result = [...normalizedResults];
 const q = search.toLowerCase();
 if (q) result = result.filter((r) => r.studentName.toLowerCase().includes(q) || r.examTitle.toLowerCase().includes(q));
 return result;
 }, [normalizedResults, search]);

 const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
 const safePage = Math.min(page, totalPages);
 const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const viewedResult = selectedResult ? normalizedResults.find((r) => r.studentId === selectedResult || r.examId + r.studentId === selectedResult) : null;

  return (
 <>
 <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
 <h1 className="text-base font-bold text-cyber-text">Answer Sheet Review</h1>
 <span className="text-xs text-cyber-muted">{examResults.length} results</span>
 </header>

 <div className="p-6 space-y-6">
 {!selectedResult ? (
 <>
 <div className="relative max-w-md">
 <svg className="w-4 h-4 text-cyber-muted absolute left-3 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
 <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by student or exam..." className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text placeholder:text-cyber-muted/40 focus:outline-none focus:border-cyber-purple/50 transition-all" />
 </div>

 <div className="border border-cyber-border rounded-xl overflow-hidden">
 <table className="w-full">
 <thead>
 <tr className="bg-cyber-darker border-b border-cyber-border">
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Student</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Exam</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-20">Score</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-20">Status</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-24">Date</th>
 <th className="text-right text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-28">Actions</th>
 </tr>
 </thead>
 <tbody>
 {paginated.map((r) => (
 <tr key={r.studentId + r.examId} className="border-b border-cyber-border hover:bg-cyber-surface/50 transition-colors">
 <td className="px-4 py-3.5">
 <div className="flex items-center gap-3">
 <div className="w-7 h-7 rounded-lg bg-cyber-purple/20 flex items-center justify-center border border-cyber-purple/20">
 <span className="text-cyber-purple text-[10px] font-bold">{r.studentName.charAt(0)}</span>
 </div>
 <p className="text-sm text-cyber-text">{r.studentName}</p>
 </div>
 </td>
 <td className="px-4 py-3.5 text-sm text-cyber-muted">{r.examTitle}</td>
 <td className="px-4 py-3.5">
 <span className={`font-mono text-sm font-bold ${r.passed ? "text-cyber-purple" : "text-cyber-red"}`}>{r.score}%</span>
 </td>
 <td className="px-4 py-3.5">
 <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${r.passed ? "text-cyber-purple border-cyber-purple/30 bg-cyber-purple/5" : "text-cyber-red border-cyber-red/30 bg-cyber-red/5"}`}>
 {r.passed ? "PASS" : "FAIL"}
 </span>
 </td>
 <td className="px-4 py-3.5 text-xs text-cyber-muted font-mono">{r.date}</td>
 <td className="px-4 py-3.5 text-right">
 <button onClick={() => setSelectedResult(r.studentId + r.examId)}
 className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-blue border border-cyber-blue/30 hover:bg-cyber-blue/5 transition-all">
 View Answers
 </button>
 </td>
 </tr>
 ))}
 {paginated.length === 0 && <tr><td colSpan={6} className="text-center py-12 text-cyber-muted">No results found</td></tr>}
 </tbody>
 </table>
 </div>
 <PaginationBar currentPage={safePage} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} pageSize={pageSize} />
 </>
 ) : (
 <div>
 <button onClick={() => setSelectedResult(null)} className="flex items-center gap-2 text-sm text-cyber-muted hover:text-cyber-text mb-4 transition-all">
 <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5m7 7l-7-7 7-7" /></svg>
 Back to results
 </button>

 {viewedResult && (
 <>
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5 mb-6">
 <div className="flex items-center justify-between">
 <div>
 <h2 className="text-lg font-bold text-cyber-text">{viewedResult.studentName}</h2>
 <p className="text-sm text-cyber-muted">{viewedResult.examTitle} &middot; {viewedResult.date}</p>
 </div>
 <div className="text-right">
 <div className={`text-2xl font-bold font-mono ${viewedResult.passed ? "text-cyber-purple" : "text-cyber-red"}`}>{viewedResult.score}%</div>
 <span className={`text-xs font-medium ${viewedResult.passed ? "text-cyber-purple" : "text-cyber-red"}`}>{viewedResult.passed ? "PASSED" : "FAILED"}</span>
 </div>
 </div>
 <div className="flex gap-6 mt-4 text-xs text-cyber-muted">
 <span>Duration: {Math.floor(viewedResult.duration / 60)} min {viewedResult.duration % 60} sec</span>
 <span>Sections: {viewedResult.sectionScores.length}</span>
 </div>
 </div>

 {viewedResult.answers ? (
 <div className="space-y-3">
 <h3 className="text-sm font-semibold text-cyber-text mb-2">Answer Details</h3>
 {Object.entries(viewedResult.answers as Record<string, any>).map(([qIdx, ans]) => {
 const qIndex = parseInt(qIdx);
 const question = allQuestions[qIndex];
 if (!question) return null;
 const isCorrect = typeof ans.correctAnswer === "boolean" ? ans.correctAnswer : ans.chosen === ans.correct;
 return (
 <div key={qIdx} className={`bg-cyber-surface/30 border rounded-xl p-4 ${isCorrect ? "border-cyber-purple/20" : "border-cyber-red/20"}`}>
 <div className="flex items-start justify-between gap-3">
 <div className="flex-1">
 <div className="flex items-center gap-2 mb-1">
 <span className="text-[10px] font-mono text-cyber-muted">Q{qIndex + 1}.</span>
 {question.domain && <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyber-surface text-cyber-muted">{question.domain}</span>}
 </div>
 <p className="text-sm text-cyber-text">{question.question}</p>
 </div>
 <span className={`text-xs font-bold font-mono flex-shrink-0 ${isCorrect ? "text-cyber-purple" : "text-cyber-red"}`}>
 {isCorrect ? "CORRECT" : "WRONG"}
 </span>
 </div>
 <div className="mt-3 space-y-1 text-xs">
 <div className="flex items-center gap-2">
 <span className="text-cyber-muted w-16">Your answer:</span>
 <span className={`font-mono ${isCorrect ? "text-cyber-purple" : "text-cyber-red"}`}>
 {Array.isArray(ans.chosen) ? ans.chosen.join(", ") : ans.chosen}
 </span>
 </div>
 {!isCorrect && (
 <div className="flex items-center gap-2">
 <span className="text-cyber-muted w-16">Correct:</span>
 <span className="font-mono text-cyber-purple">
 {Array.isArray(ans.correct) ? ans.correct.join(", ") : ans.correct}
 </span>
 </div>
 )}
 </div>
 </div>
 );
 })}
 </div>
 ) : (
 <div className="bg-cyber-surface/30 border border-cyber-border rounded-xl p-8 text-center">
 <p className="text-sm text-cyber-muted">Detailed answer data is not available for this result.</p>
 </div>
 )}
 </>
 )}
 </div>
 )}
 </div>
 </>
 );
}

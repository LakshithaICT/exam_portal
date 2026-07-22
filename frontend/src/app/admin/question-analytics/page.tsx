"use client";

import { useState, useMemo } from "react";
import { useAdminStore } from "@/lib/AdminStore";

export default function QuestionAnalytics() {
  const { state } = useAdminStore();
  const { questionAnalytics, quizQuestions: allQuestions } = state;

 const [domainFilter, setDomainFilter] = useState("");
 const [difficultyFilter, setDifficultyFilter] = useState("");

 const domains = [...new Set(allQuestions.map((q) => q.domain))];

 const enriched = useMemo(() => {
 return allQuestions.map((q) => {
 const analytics = questionAnalytics.find((a) => a.questionId === q.id);
 return {
 ...q,
 timesAnswered: analytics?.timesAnswered || 0,
 timesCorrect: analytics?.timesCorrect || 0,
 correctRate: analytics?.correctRate ?? (analytics ? 0 : null),
 avgTimeSpent: analytics?.avgTimeSpent || 0,
 discriminationIndex: analytics?.discriminationIndex ?? null,
 answerDistribution: analytics?.answerDistribution || [],
 };
 });
 }, [allQuestions, questionAnalytics]);

 const filtered = useMemo(() => {
 let result = [...enriched];
 if (domainFilter) result = result.filter((q) => q.domain === domainFilter);
 if (difficultyFilter) result = result.filter((q) => q.difficulty === difficultyFilter);
 return result;
 }, [enriched, domainFilter, difficultyFilter]);

 const overallStats = useMemo(() => {
 const withData = enriched.filter((q) => q.timesAnswered > 0);
 return {
 total: enriched.length,
 withData: withData.length,
 avgCorrectRate: withData.length ? Math.round(withData.reduce((s, q) => s + (q.correctRate || 0), 0) / withData.length) : 0,
 avgTime: withData.length ? Math.round(withData.reduce((s, q) => s + q.avgTimeSpent, 0) / withData.length) : 0,
 lowPerformers: enriched.filter((q) => q.correctRate !== null && q.correctRate < 60).length,
 highPerformers: enriched.filter((q) => q.correctRate !== null && q.correctRate >= 80).length,
 };
 }, [enriched]);

 return (
 <>
 <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
 <h1 className="text-base font-bold text-cyber-text">Question Analytics</h1>
 <span className="text-xs text-cyber-muted">{overallStats.total} questions</span>
 </header>

 <div className="p-6 space-y-6">
 <div className="grid grid-cols-5 gap-4">
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-4 text-center">
 <div className="text-xl font-bold font-mono text-cyber-text">{overallStats.total}</div>
 <div className="text-xs text-cyber-muted mt-1">Total Questions</div>
 </div>
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-4 text-center">
 <div className="text-xl font-bold font-mono text-cyber-blue">{overallStats.withData}</div>
 <div className="text-xs text-cyber-muted mt-1">With Response Data</div>
 </div>
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-4 text-center">
 <div className={`text-xl font-bold font-mono ${overallStats.avgCorrectRate >= 70 ? "text-cyber-purple" : "text-cyber-red"}`}>{overallStats.avgCorrectRate}%</div>
 <div className="text-xs text-cyber-muted mt-1">Avg Correct Rate</div>
 </div>
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-4 text-center">
 <div className="text-xl font-bold font-mono text-cyber-red">{overallStats.lowPerformers}</div>
 <div className="text-xs text-cyber-muted mt-1">Needs Review (&lt;60%)</div>
 </div>
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-4 text-center">
 <div className="text-xl font-bold font-mono text-cyber-purple">{overallStats.highPerformers}</div>
 <div className="text-xs text-cyber-muted mt-1">Well Understood (&ge;80%)</div>
 </div>
 </div>

 <div className="flex items-center gap-3">
 <select value={domainFilter} onChange={(e) => setDomainFilter(e.target.value)}
 className="px-3 py-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50">
 <option value="">All Domains</option>
 {domains.map((d) => <option key={d} value={d}>{d}</option>)}
 </select>
 <select value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)}
 className="px-3 py-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50">
 <option value="">All Difficulties</option>
 <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
 </select>
 </div>

 <div className="border border-cyber-border rounded-xl overflow-hidden">
 <table className="w-full">
 <thead>
 <tr className="bg-cyber-darker border-b border-cyber-border">
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-14">ID</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Question</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-24">Domain</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-16">Difficulty</th>
 <th className="text-center text-xs text-cyber-muted font-semibold uppercase px-3 py-3 w-16">Answered</th>
 <th className="text-center text-xs text-cyber-muted font-semibold uppercase px-3 py-3 w-16">Correct Rate</th>
 <th className="text-center text-xs text-cyber-muted font-semibold uppercase px-3 py-3 w-16">Avg Time</th>
 <th className="text-center text-xs text-cyber-muted font-semibold uppercase px-3 py-3 w-16">Discrimination</th>
 </tr>
 </thead>
 <tbody>
 {filtered.map((q) => {
 const cr = q.correctRate;
 return (
 <tr key={q.id} className="border-b border-cyber-border hover:bg-cyber-surface/50 transition-colors">
 <td className="px-4 py-3 text-xs font-mono text-cyber-muted">{q.id}</td>
 <td className="px-4 py-3">
 <p className="text-sm text-cyber-text">{q.question}</p>
 {q.answerDistribution.length > 0 && (
 <div className="flex items-center gap-2 mt-1">
 {q.answerDistribution.map((ad) => (
 <span key={ad.answer} className="text-[10px] text-cyber-muted">
 {ad.answer}: {ad.count}
 </span>
 ))}
 </div>
 )}
 </td>
 <td className="px-4 py-3">
 <span className="text-xs text-cyber-muted">{q.domain}</span>
 </td>
 <td className="px-4 py-3">
 <span className={`text-xs ${q.difficulty === "hard" ? "text-cyber-red" : q.difficulty === "medium" ? "text-yellow-500" : "text-cyber-purple"}`}>{q.difficulty}</span>
 </td>
 <td className="px-3 py-3 text-center text-sm font-mono text-cyber-text">{q.timesAnswered}</td>
 <td className="px-3 py-3 text-center">
 {cr !== null ? (
 <span className={`font-mono text-sm font-bold ${cr >= 80 ? "text-cyber-purple" : cr >= 60 ? "text-cyber-blue" : "text-cyber-red"}`}>{cr}%</span>
 ) : (
 <span className="text-cyber-muted text-xs">--</span>
 )}
 </td>
 <td className="px-3 py-3 text-center text-sm font-mono text-cyber-text">{q.avgTimeSpent > 0 ? `${q.avgTimeSpent}s` : "--"}</td>
 <td className="px-3 py-3 text-center">
 {q.discriminationIndex !== null ? (
 <span className={`font-mono text-sm ${q.discriminationIndex >= 0.5 ? "text-cyber-purple" : q.discriminationIndex >= 0.3 ? "text-cyber-blue" : "text-cyber-muted"}`}>
 {q.discriminationIndex.toFixed(2)}
 </span>
 ) : (
 <span className="text-cyber-muted text-xs">--</span>
 )}
 </td>
 </tr>
 );
 })}
 {filtered.length === 0 && <tr><td colSpan={8} className="text-center py-12 text-cyber-muted">No questions found</td></tr>}
 </tbody>
 </table>
 </div>
 </div>
 </>
 );
}

"use client";

import { useState, useMemo, useEffect } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

function BarChart({ data, color = "oklch(62.7% 0.194 149.214)", height = 180 }: { data: { label: string; value: number }[]; color?: string; height?: number }) {
 const max = Math.max(...data.map((d) => d.value), 1);
 return (
 <div className="flex items-end gap-3" style={{ height }}>
 {data.map((d, i) => (
 <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
 <span className="text-[10px] font-mono text-cyber-muted opacity-0 group-hover:opacity-100">{d.value}</span>
 <div className="w-full rounded-sm transition-all duration-500 group-hover:opacity-80" style={{ height: `${(d.value / max) * 100}%`, backgroundColor: color, boxShadow: `0 0 6px ${color}`, minHeight: "4px" }} />
 <span className="text-[10px] text-cyber-muted">{d.label}</span>
 </div>
 ))}
 </div>
 );
}

function PieChart({ data }: { data: { label: string; value: number; color: string }[] }) {
 const total = data.reduce((s, d) => s + d.value, 0);
 let cumulative = 0;
 const segments = data.map((d) => {
 const sa = (cumulative / total) * 360;
 cumulative += d.value;
 return { ...d, sa, ea: (cumulative / total) * 360 };
 });
 return (
 <div className="flex items-center gap-6">
 <svg width={160} height={160} viewBox="0 0 100 100">
 {segments.map((s, i) => {
 const x1 = 50 + 40 * Math.cos((s.sa - 90) * (Math.PI / 180));
 const y1 = 50 + 40 * Math.sin((s.sa - 90) * (Math.PI / 180));
 const x2 = 50 + 40 * Math.cos((s.ea - 90) * (Math.PI / 180));
 const y2 = 50 + 40 * Math.sin((s.ea - 90) * (Math.PI / 180));
 const large = s.ea - s.sa > 180 ? 1 : 0;
 return <path key={i} d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${large} 1 ${x2} ${y2} Z`} fill={s.color} opacity="0.85" />;
 })}
 <circle cx="50" cy="50" r="25" fill="#081018" />
 </svg>
 <div className="space-y-2">{data.map((d, i) => (
 <div key={i} className="flex items-center gap-2 text-xs"><span className="w-3 h-3 rounded-sm" style={{ backgroundColor: d.color }} /><span className="text-cyber-muted">{d.label}</span><span className="font-mono text-cyber-text">{d.value}</span></div>
 ))}</div>
 </div>
 );
}

export default function AdminAnalytics() {
  const { state } = useAdminStore();
  const { students, examResults, sessions } = state;

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [dashData, setDashData] = useState<any>(null);

  useEffect(() => {
    api.getDashboard().then(setDashData).catch(() => {});
  }, []);

  const weeklyAct = dashData?.weeklyActivity ?? [];
  const domainPerf = dashData?.domainPerformance ?? [];
  const monthlyTrend = dashData?.monthlyTrends ?? [];

 const filteredResults = useMemo(() => {
 let r = [...examResults];
 if (dateFrom) r = r.filter((x) => x.date >= dateFrom);
 if (dateTo) r = r.filter((x) => x.date <= dateTo);
 return r;
 }, [examResults, dateFrom, dateTo]);

 const totalExams = filteredResults.length;
 const passRate = totalExams ? Math.round((filteredResults.filter((r) => r.passed).length / totalExams) * 100) : 0;
 const avgScore = totalExams ? Math.round(filteredResults.reduce((a, r) => a + r.score, 0) / totalExams) : 0;
 const above80 = filteredResults.filter((r) => r.score >= 80).length;

 const statusDistribution = [
 { label: "Active", value: students.filter(s => s.status === 'active').length, color: "oklch(62.7% 0.194 149.214)" },
 { label: "Inactive", value: students.filter(s => s.status === 'inactive').length, color: "#9CA3AF" },
 { label: "Suspended", value: students.filter(s => s.status === 'suspended').length, color: "#EF4444" },
 ];

 const scoreDistribution = [
 { range: "0-49%", count: filteredResults.filter(r => r.score < 50).length },
 { range: "50-69%", count: filteredResults.filter(r => r.score >= 50 && r.score < 70).length },
 { range: "70-84%", count: filteredResults.filter(r => r.score >= 70 && r.score < 85).length },
 { range: "85-100%", count: filteredResults.filter(r => r.score >= 85).length },
 ];

 const recentResults = useMemo(() =>
 [...examResults].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10),
 [examResults]
 );

 const exportReport = () => {
 const header = "Student,Exam,Score,Passed,Duration (min),Date";
 const rows = examResults.map((r) => `"${r.studentName}","${r.examTitle}",${r.score},${r.passed ? "Yes" : "No"},${Math.floor(r.duration / 60)},"${r.date}"`);
 const blob = new Blob([header + "\n" + rows.join("\n")], { type: "text/csv" });
 const url = URL.createObjectURL(blob);
 const a = document.createElement("a"); a.href = url; a.download = "exam-report.csv"; a.click();
 URL.revokeObjectURL(url);
 toast.success("Report exported");
 };

 return (
 <>
 <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
 <h1 className="text-base font-bold text-cyber-text">Analytics & Reports</h1>
 <button onClick={exportReport} className="px-3 py-1.5 rounded-lg border border-cyber-border text-xs text-cyber-muted hover:text-cyber-text hover:bg-cyber-surface transition-all">Export Report</button>
 </header>

 <div className="p-6 space-y-6">
 <div className="flex items-center gap-3">
 <span className="text-xs text-cyber-muted">Date Range:</span>
 <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 <span className="text-xs text-cyber-muted">to</span>
 <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 <button onClick={() => { setDateFrom(""); setDateTo(""); }} className="px-3 py-2 rounded-lg text-xs text-cyber-muted hover:text-cyber-text transition-all">Clear</button>
 </div>

 <div className="grid grid-cols-4 gap-4">
 {[
 { label: "Total Exams", value: totalExams, color: "text-cyber-purple", change: filteredResults.length !== examResults.length ? `filtered from ${examResults.length}` : undefined },
 { label: "Average Score", value: `${avgScore}%`, color: "text-cyber-blue" },
 { label: "Pass Rate", value: `${passRate}%`, color: "text-cyber-purple" },
 { label: "Above 80%", value: `${above80}`, color: "text-cyber-purple", change: totalExams ? `${Math.round((above80 / totalExams) * 100)}%` : undefined },
 ].map((stat) => (
 <div key={stat.label} className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
 <div className="flex items-center justify-between mb-3"><span className="text-xs text-cyber-muted uppercase tracking-wider">{stat.label}</span>{stat.change && <span className="text-[10px] text-cyber-muted">{stat.change}</span>}</div>
 <div className={`text-2xl font-bold font-mono ${stat.color}`}>{stat.value}</div>
 </div>
 ))}
 </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-cyber-text mb-4">Weekly Exam Activity</h3>
          {weeklyAct.length > 0 ? (
            <BarChart data={weeklyAct.map((d: any) => ({ label: d.day, value: d.exams }))} color="oklch(62.7% 0.194 149.214)" height={180} />
          ) : (
            <div className="h-[180px] flex items-center justify-center text-cyber-muted text-xs">Loading...</div>
          )}
        </div>
        <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-cyber-text mb-4">Weekly Student Activity</h3>
          {weeklyAct.length > 0 ? (
            <BarChart data={weeklyAct.map((d: any) => ({ label: d.day, value: d.students }))} color="oklch(62.7% 0.194 149.214)" height={180} />
          ) : (
            <div className="h-[180px] flex items-center justify-center text-cyber-muted text-xs">Loading...</div>
          )}
        </div>
      </div>

 <div className="grid grid-cols-2 gap-6">
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
 <h3 className="text-sm font-semibold text-cyber-text mb-4">Student Status</h3>
 <PieChart data={statusDistribution} />
 </div>
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
 <h3 className="text-sm font-semibold text-cyber-text mb-4">Score Distribution</h3>
 <BarChart data={scoreDistribution.map((d) => ({ label: d.range, value: d.count }))} color="oklch(62.7% 0.194 149.214)" height={160} />
 </div>
 </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-cyber-text mb-4">Domain Performance</h3>
          <div className="space-y-3">{domainPerf.length > 0 ? domainPerf.map((d: any) => {
            const c = d.avgScore >= 60 ? "oklch(62.7% 0.194 149.214)" : "#EF4444";
            return (
              <div key={d.domain} className="space-y-1">
                <div className="flex justify-between text-xs"><span className="text-cyber-muted">{d.domain}</span><span className="font-mono font-bold" style={{ color: c }}>{d.avgScore}%</span></div>
                <div className="h-2.5 bg-cyber-surface rounded-full overflow-hidden"><div className="h-full rounded-full transition-all" style={{ width: `${d.avgScore}%`, backgroundColor: c, boxShadow: `0 0 6px ${c}` }} /></div>
              </div>
            );
          }) : <div className="h-[100px] flex items-center justify-center text-cyber-muted text-xs">Loading...</div>}</div>
        </div>
        <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-cyber-text mb-4">Monthly Trends</h3>
          <div className="space-y-2">{monthlyTrend.length > 0 ? monthlyTrend.map((d: any) => {
            const maxE = Math.max(...monthlyTrend.map((m: any) => m.exams), 1);
            return (
              <div key={d.month} className="flex items-center gap-3">
                <span className="w-8 text-xs text-cyber-muted font-mono">{d.month}</span>
                <div className="flex-1 flex items-center gap-2"><div className="h-2 rounded-full bg-cyber-purple/30 transition-all" style={{ width: `${(d.exams / maxE) * 100}%` }} /><span className="text-xs font-mono text-cyber-purple">{d.exams}</span></div>
                <div className="flex items-center gap-1.5"><div className="w-12 h-1.5 rounded-full bg-cyber-surface overflow-hidden"><div className="h-full rounded-full bg-cyber-blue transition-all" style={{ width: `${d.passRate}%` }} /></div><span className="text-xs font-mono text-cyber-blue">{d.passRate}%</span></div>
              </div>
            );
          }) : <div className="h-[100px] flex items-center justify-center text-cyber-muted text-xs">Loading...</div>}</div>
          <div className="flex gap-6 mt-4"><div className="flex items-center gap-2 text-xs text-cyber-muted"><span className="w-2 h-2 rounded-full bg-cyber-purple" /> Exams<span className="w-2 h-2 rounded-full bg-cyber-blue ml-4" /> Pass Rate</div></div>
        </div>
      </div>

 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
 <h3 className="text-sm font-semibold text-cyber-text mb-4">Recent Exam Results</h3>
 <div className="space-y-2">
 {recentResults.map((r, i) => (
 <div key={i} className="flex items-center justify-between py-2.5 border-b border-cyber-border last:border-0">
 <div className="flex items-center gap-3">
 <div className="w-8 h-8 rounded-lg bg-cyber-purple/20 flex items-center justify-center border border-cyber-purple/20"><span className="text-cyber-purple text-xs font-bold">{r.studentName.charAt(0)}</span></div>
 <div><p className="text-sm text-cyber-text">{r.studentName}</p><p className="text-xs text-cyber-muted">{r.examTitle} &middot; {r.date} &middot; {Math.floor(r.duration / 60)} min</p></div>
 </div>
 <span className={`font-mono text-sm font-bold ${r.passed ? "text-cyber-purple" : "text-cyber-red"}`}>{r.score}% <span className="text-xs font-normal">{r.passed ? "PASS" : "FAIL"}</span></span>
 </div>
 ))}
 </div>
 </div>
 </div>
 </>
 );
}

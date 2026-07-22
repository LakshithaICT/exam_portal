"use client";

import { useEffect, useState } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

function StatCard({ label, value, change, color, icon }: { label: string; value: string; change?: string; color: string; icon: string }) {
  return (
    <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-cyber-muted uppercase tracking-wider">{label}</span>
        <svg className={`w-4 h-4 ${color}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={icon} />
        </svg>
      </div>
      <div className="text-2xl font-bold font-mono text-cyber-text">{value}</div>
      {change && <div className="text-[11px] text-cyber-purple mt-1">{change}</div>}
    </div>
  );
}

function BarChart({ data, color = "oklch(62.7% 0.194 149.214)", height = 150 }: { data: { label: string; value: number }[]; color?: string; height?: number }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
          <span className="text-[10px] font-mono text-cyber-muted opacity-0 group-hover:opacity-100">{d.value}</span>
          <div className="w-full rounded-sm transition-all duration-500 group-hover:opacity-80" style={{ height: `${(d.value / max) * 100}%`, backgroundColor: color, boxShadow: `0 0 6px ${color}`, minHeight: "4px" }} />
          <span className="text-[9px] text-cyber-muted">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function DomainBar({ label, value }: { label: string; value: number }) {
  const c = value >= 60 ? "oklch(62.7% 0.194 149.214)" : "#EF4444";
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-cyber-muted">{label}</span>
        <span className="font-mono font-bold" style={{ color: c }}>{value}%</span>
      </div>
      <div className="h-2 bg-cyber-surface rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${value}%`, backgroundColor: c, boxShadow: `0 0 4px ${c}` }} />
      </div>
    </div>
  );
}

interface DashboardData {
  totalStudents: number;
  totalExams: number;
  passRate: number;
  avgScore: number;
  activeSessions: number;
  scheduledExams: number;
  totalCerts: number;
  flaggedSessions: number;
  totalQuestions: number;
  weeklyActivity: { day: string; exams: number; students: number }[];
  domainPerformance: { domain: string; avgScore: number }[];
  monthlyTrends: { month: string; exams: number; passRate: number }[];
}

export default function AdminDashboard() {
  const { state } = useAdminStore();
  const [dashData, setDashData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api.getDashboard()
      .then((d) => setDashData(d))
      .catch(() => {});
    toast.success("Welcome back, Administrator");
  }, []);

  const totalStudents = dashData?.totalStudents ?? state.students.length;
  const activeStudents = state.students.filter((s) => s.status === "active").length;
  const totalExams = dashData?.totalExams ?? state.examResults.length;
  const passRate = dashData?.passRate ?? (totalExams ? Math.round((state.examResults.filter((r) => r.passed).length / totalExams) * 100) : 0);
  const avgScore = dashData?.avgScore ?? (totalExams ? Math.round(state.examResults.reduce((a, r) => a + r.score, 0) / totalExams) : 0);
  const activeSessions = dashData?.activeSessions ?? state.sessions.filter((s) => s.status === "in-progress").length;
  const scheduledExams = dashData?.scheduledExams ?? state.schedules.filter((s) => s.status === "scheduled").length;
  const weeklyActivity = dashData?.weeklyActivity ?? [];
  const domainPerformance = dashData?.domainPerformance ?? [];
  const monthlyTrends = dashData?.monthlyTrends ?? [];
  const recentLog = state.auditLog.slice(0, 8);

  return (
    <>
      <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
        <h1 className="text-base font-bold text-cyber-text">Dashboard</h1>
        <div className="flex items-center gap-3 text-xs text-cyber-muted">
          <span className="w-2 h-2 rounded-full bg-cyber-purple animate-pulse-green" />
          System Online
          <span className="w-px h-4 bg-cyber-border" />
          <span className="font-mono">{new Date().toLocaleDateString()}</span>
        </div>
      </header>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-4 gap-4">
          <StatCard label="Total Students" value={totalStudents.toString()} color="text-cyber-purple" icon="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
          <StatCard label="Active Now" value={activeStudents.toString()} change={`${activeSessions} in exam`} color="text-cyber-blue" icon="M13 10V3L4 14h7v7l9-11h-7z" />
          <StatCard label="Pass Rate" value={`${passRate}%`} change={`${totalExams} total exams`} color="text-cyber-purple" icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          <StatCard label="Avg Score" value={`${avgScore}%`} change={`${scheduledExams} scheduled`} color="text-cyber-purple" icon="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
            <h3 className="text-sm font-semibold text-cyber-text mb-4">Weekly Activity</h3>
            {weeklyActivity.length > 0 ? (
              <>
                <BarChart data={weeklyActivity.map((d) => ({ label: d.day, value: d.exams }))} color="oklch(62.7% 0.194 149.214)" height={150} />
                <div className="flex gap-6 mt-3"><div className="flex items-center gap-2 text-xs text-cyber-muted"><span className="w-2 h-2 rounded-full bg-cyber-purple" /> Exams Taken</div></div>
              </>
            ) : (
              <div className="h-[150px] flex items-center justify-center text-cyber-muted text-xs">Loading...</div>
            )}
          </div>
          <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
            <h3 className="text-sm font-semibold text-cyber-text mb-4">Domain Performance</h3>
            <div className="space-y-3">
              {domainPerformance.length > 0 ? (
                domainPerformance.map((d) => <DomainBar key={d.domain} label={d.domain} value={d.avgScore} />)
              ) : (
                <div className="h-[150px] flex items-center justify-center text-cyber-muted text-xs">Loading...</div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
            <h3 className="text-sm font-semibold text-cyber-text mb-4">Monthly Trends</h3>
            <div className="space-y-2">
              {monthlyTrends.length > 0 ? monthlyTrends.map((d) => {
                const maxE = Math.max(...monthlyTrends.map((m) => m.exams), 1);
                return (
                  <div key={d.month} className="flex items-center gap-3">
                    <span className="w-8 text-xs text-cyber-muted font-mono">{d.month}</span>
                    <div className="flex-1 flex items-center gap-2">
                      <div className="h-2 rounded-full bg-cyber-purple/30 transition-all" style={{ width: `${(d.exams / maxE) * 100}%` }} />
                      <span className="text-xs font-mono text-cyber-purple">{d.exams}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-12 h-1.5 rounded-full bg-cyber-surface overflow-hidden"><div className="h-full rounded-full bg-cyber-blue transition-all" style={{ width: `${d.passRate}%` }} /></div>
                      <span className="text-xs font-mono text-cyber-blue">{d.passRate}%</span>
                    </div>
                  </div>
                );
              }) : (
                <div className="h-[100px] flex items-center justify-center text-cyber-muted text-xs">Loading...</div>
              )}
            </div>
            <div className="flex gap-6 mt-3"><div className="flex items-center gap-2 text-xs text-cyber-muted"><span className="w-2 h-2 rounded-full bg-cyber-purple" /> Exams <span className="w-2 h-2 rounded-full bg-cyber-blue" /> Pass Rate</div></div>
          </div>

          <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
            <h3 className="text-sm font-semibold text-cyber-text mb-4">Recent Activity</h3>
            {recentLog.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-cyber-muted">
                <svg className="w-8 h-8 mb-2 opacity-30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                <span className="text-xs">No recent activity</span>
              </div>
            ) : (
              <div className="space-y-3">
                {recentLog.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between py-2 border-b border-cyber-border last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-cyber-purple animate-pulse-green" />
                      <div>
                        <p className="text-sm text-cyber-text">{entry.action}</p>
                        <p className="text-xs text-cyber-muted">{entry.target} &middot; {new Date(entry.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

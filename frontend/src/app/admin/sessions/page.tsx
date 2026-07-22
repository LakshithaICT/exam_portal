"use client";

import { useState, useMemo } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import PaginationBar from "@/components/admin/shared/PaginationBar";
import toast from "react-hot-toast";

const statusColors: Record<string, string> = {
 "not-started": "text-cyber-muted border-cyber-border bg-cyber-surface/30",
 "in-progress": "text-cyber-purple border-cyber-purple/30 bg-cyber-purple/5",
 completed: "text-cyber-blue border-cyber-blue/30 bg-cyber-blue/5",
 terminated: "text-cyber-red border-cyber-red/30 bg-cyber-red/5",
};

export default function AdminSessions() {
 const { state, updateSession } = useAdminStore();
 const { sessions, pageSize } = state;

 const [search, setSearch] = useState("");
 const [statusFilter, setStatusFilter] = useState("");
 const [page, setPage] = useState(1);

 const filtered = useMemo(() => {
 let result = [...sessions];
 const q = search.toLowerCase();
 if (q) result = result.filter((s) => {
   const name = (s as any).student_name || s.studentName || "";
   const title = (s as any).exam_title || s.examTitle || "";
   return name.toLowerCase().includes(q) || title.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
 });
 if (statusFilter) result = result.filter((s) => s.status === statusFilter);
 return result;
 }, [sessions, search, statusFilter]);

 const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
 const safePage = Math.min(page, totalPages);
 const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

 const terminateSession = (id: string) => {
 updateSession(id, { status: "terminated" });
 toast("Session terminated", { icon: "⚠️" });
 };

 const stats = useMemo(() => ({
 total: sessions.length,
 inProgress: sessions.filter((s) => s.status === "in-progress").length,
 completed: sessions.filter((s) => s.status === "completed").length,
 notStarted: sessions.filter((s) => s.status === "not-started").length,
 }), [sessions]);

 return (
 <>
 <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
 <h1 className="text-base font-bold text-cyber-text">Exam Sessions</h1>
 <span className="text-xs text-cyber-muted">{stats.inProgress} active</span>
 </header>

 <div className="p-6 space-y-6">
 <div className="grid grid-cols-4 gap-4">
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-4 text-center">
 <div className="text-xl font-bold font-mono text-cyber-text">{stats.total}</div>
 <div className="text-xs text-cyber-muted mt-1">Total Sessions</div>
 </div>
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-4 text-center">
 <div className="text-xl font-bold font-mono text-cyber-purple">{stats.inProgress}</div>
 <div className="text-xs text-cyber-muted mt-1">In Progress</div>
 </div>
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-4 text-center">
 <div className="text-xl font-bold font-mono text-cyber-blue">{stats.completed}</div>
 <div className="text-xs text-cyber-muted mt-1">Completed</div>
 </div>
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-4 text-center">
 <div className="text-xl font-bold font-mono text-cyber-muted">{stats.notStarted}</div>
 <div className="text-xs text-cyber-muted mt-1">Not Started</div>
 </div>
 </div>

 <div className="flex items-center gap-3">
 <div className="relative flex-1 max-w-md">
 <svg className="w-4 h-4 text-cyber-muted absolute left-3 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
 <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search sessions..." className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text placeholder:text-cyber-muted/40 focus:outline-none focus:border-cyber-purple/50 transition-all" />
 </div>
 <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="px-3 py-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50">
 <option value="">All Status</option><option value="not-started">Not Started</option><option value="in-progress">In Progress</option><option value="completed">Completed</option><option value="terminated">Terminated</option>
 </select>
 </div>

 <div className="border border-cyber-border rounded-xl overflow-hidden">
 <table className="w-full">
 <thead>
 <tr className="bg-cyber-darker border-b border-cyber-border">
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-20">ID</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Student</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Exam</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-24">Status</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-20">Score</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-24">Started</th>
 <th className="text-right text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-28">Actions</th>
 </tr>
 </thead>
 <tbody>
 {paginated.map((s) => {
   const name = (s as any).student_name || s.studentName || "Unknown";
   const title = (s as any).exam_title || s.examTitle || "Exam";
   const started = (s as any).started_at || s.startedAt;
   return (
 <tr key={s.id} className="border-b border-cyber-border hover:bg-cyber-surface/50 transition-colors">
 <td className="px-4 py-3.5 text-xs font-mono text-cyber-muted">{s.id}</td>
 <td className="px-4 py-3.5">
 <div className="flex items-center gap-3">
 <div className="w-7 h-7 rounded-lg bg-cyber-purple/20 flex items-center justify-center border border-cyber-purple/20">
 <span className="text-cyber-purple text-[10px] font-bold">{name.charAt(0)}</span>
 </div>
 <p className="text-sm text-cyber-text">{name}</p>
 </div>
 </td>
 <td className="px-4 py-3.5 text-sm text-cyber-muted">{title}</td>
 <td className="px-4 py-3.5">
 <span className={"inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border " + statusColors[s.status]}>
 <span className={"w-1.5 h-1.5 rounded-full " + (s.status === "in-progress" ? "bg-cyber-purple" : s.status === "completed" ? "bg-cyber-blue" : s.status === "terminated" ? "bg-cyber-red" : "bg-cyber-muted")} />
 {s.status}
 </span>
 </td>
 <td className="px-4 py-3.5">
 {s.score !== null ? (
 <span className={`font-mono text-sm font-bold ${s.passed ? "text-cyber-purple" : "text-cyber-red"}`}>{s.score}%</span>
 ) : (
 <span className="text-cyber-muted text-xs">--</span>
 )}
 </td>
 <td className="px-4 py-3.5 text-xs text-cyber-muted font-mono">{started ? new Date(started).toLocaleString() : "--"}</td>
 <td className="px-4 py-3.5 text-right">
 {s.status === "in-progress" && (
 <button onClick={() => terminateSession(s.id)} className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-red border border-cyber-red/30 hover:bg-cyber-red/5 transition-all">Terminate</button>
 )}
 {s.status === "not-started" && (
 <button onClick={() => { updateSession(s.id, { status: "in-progress", startedAt: new Date().toISOString() }); toast.success("Session started"); }}
 className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-purple border border-cyber-purple/30 hover:bg-cyber-purple/5 transition-all">Start</button>
 )}
 {s.status === "completed" && (
 <span className="text-xs text-cyber-muted font-mono">{s.duration ? `${Math.floor(s.duration / 60)}m` : "--"}</span>
 )}
 </td>
 </tr>
 );
 })}
 {paginated.length === 0 && <tr><td colSpan={7} className="text-center py-12 text-cyber-muted">No sessions found</td></tr>}
 </tbody>
 </table>
 </div>

 <PaginationBar currentPage={safePage} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} pageSize={pageSize} />
 </div>
 </>
 );
}

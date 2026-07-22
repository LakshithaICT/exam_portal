"use client";

import { useState, useMemo } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import PaginationBar from "@/components/admin/shared/PaginationBar";

export default function AuditLog() {
 const { state } = useAdminStore();
 const { auditLog, pageSize } = state;

 const [search, setSearch] = useState("");
 const [actionFilter, setActionFilter] = useState("");

 const actions = [...new Set(auditLog.map((l) => l.action))];

 const filtered = useMemo(() => {
 let result = [...auditLog];
 const q = search.toLowerCase();
 if (q) result = result.filter((l) => l.target.toLowerCase().includes(q) || l.details.toLowerCase().includes(q) || l.adminName.toLowerCase().includes(q));
 if (actionFilter) result = result.filter((l) => l.action === actionFilter);
 return result;
 }, [auditLog, search, actionFilter]);

 const [page, setPage] = useState(1);
 const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
 const safePage = Math.min(page, totalPages);
 const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

 return (
 <>
 <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
 <h1 className="text-base font-bold text-cyber-text">Audit Log</h1>
 <span className="text-xs text-cyber-muted">{auditLog.length} entries</span>
 </header>

 <div className="p-6 space-y-6">
 <div className="flex items-center gap-3">
 <div className="relative flex-1 max-w-md">
 <svg className="w-4 h-4 text-cyber-muted absolute left-3 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
 <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search target, details, admin..." className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text placeholder:text-cyber-muted/40 focus:outline-none focus:border-cyber-purple/50 transition-all" />
 </div>
 <select value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
 className="px-3 py-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50">
 <option value="">All Actions</option>
 {actions.map((a) => <option key={a} value={a}>{a}</option>)}
 </select>
 </div>

 <div className="border border-cyber-border rounded-xl overflow-hidden">
 <table className="w-full">
 <thead>
 <tr className="bg-cyber-darker border-b border-cyber-border">
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-24">Timestamp</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-20">Action</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-20">Admin</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-20">Target</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Details</th>
 </tr>
 </thead>
 <tbody>
 {paginated.map((entry) => (
 <tr key={entry.id} className="border-b border-cyber-border hover:bg-cyber-surface/50 transition-colors">
 <td className="px-4 py-3 text-xs font-mono text-cyber-muted">{new Date(entry.timestamp).toLocaleString()}</td>
 <td className="px-4 py-3">
 <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-cyber-surface text-cyber-muted border border-cyber-border">{entry.action}</span>
 </td>
 <td className="px-4 py-3 text-xs text-cyber-text">{entry.adminName}</td>
 <td className="px-4 py-3 text-xs font-mono text-cyber-muted">{entry.target}</td>
 <td className="px-4 py-3 text-xs text-cyber-muted">{entry.details}</td>
 </tr>
 ))}
 {paginated.length === 0 && (
 <tr><td colSpan={5} className="text-center py-12 text-cyber-muted">
 {auditLog.length === 0 ? "No audit log entries yet. Actions will be recorded here." : "No matching entries found."}
 </td></tr>
 )}
 </tbody>
 </table>
 </div>

 <PaginationBar currentPage={safePage} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} pageSize={pageSize} />
 </div>
 </>
 );
}

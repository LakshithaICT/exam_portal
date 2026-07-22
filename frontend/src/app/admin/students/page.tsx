"use client";

import { useState, useMemo } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import PaginationBar from "@/components/admin/shared/PaginationBar";
import BulkActionBar from "@/components/admin/shared/BulkActionBar";
import ConfirmModal from "@/components/admin/shared/ConfirmModal";
import toast from "react-hot-toast";

const statusColors: Record<string, string> = {
 active: "text-cyber-purple border-cyber-purple/30 bg-cyber-purple/5",
 inactive: "text-cyber-muted border-cyber-border bg-cyber-surface/30",
 suspended: "text-cyber-red border-cyber-red/30 bg-cyber-red/5",
};

export default function AdminStudents() {
  const {
  state, addStudent, updateStudent, deleteStudent,
  toggleSelectStudent, selectAllStudents, clearSelectStudents,
  bulkSuspendStudents, bulkReactivateStudents, bulkDeleteStudents,
  } = useAdminStore();

  const { students, selectedStudentIds, pageSize } = state;
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [confirmAction, setConfirmAction] = useState<{ type: string; id?: string } | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", status: "active" as "active" | "inactive" | "suspended" });

 const toggleSort = (col: string) => {
 if (sortCol === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
 else { setSortCol(col); setSortDir("asc"); }
 };

 const filtered = useMemo(() => {
 let result = [...students];
 const q = search.toLowerCase();
 if (q) result = result.filter((s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q) || s.id.toLowerCase().includes(q));
 if (statusFilter) result = result.filter((s) => s.status === statusFilter);
 if (sortCol) {
 result.sort((a, b) => {
 const va = (a as any)[sortCol];
 const vb = (b as any)[sortCol];
 if (typeof va === "number") return sortDir === "asc" ? va - vb : vb - va;
 return sortDir === "asc" ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
 });
 }
 return result;
 }, [students, search, statusFilter, sortCol, sortDir]);

 const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
 const safePage = Math.min(page, totalPages);
 const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

 const allSelected = filtered.length > 0 && filtered.every((s) => selectedStudentIds.includes(s.id));

 const exportCSV = () => {
 const header = "ID,Name,Email,Status,Exams Taken,Avg Score,Last Active,Joined";
 const rows = filtered.map((s) => `${s.id},"${s.name}","${s.email}",${s.status},${s.examsTaken},${s.avgScore},"${s.lastActive}","${s.joinDate}"`);
 const blob = new Blob([header + "\n" + rows.join("\n")], { type: "text/csv" });
 const url = URL.createObjectURL(blob);
 const a = document.createElement("a"); a.href = url; a.download = "students.csv"; a.click();
 URL.revokeObjectURL(url);
 toast.success("CSV exported");
 };

 return (
 <>
  <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
  <h1 className="text-base font-bold text-cyber-text">Student Management</h1>
  <div className="flex items-center gap-3">
  <span className="text-xs text-cyber-muted">{students.length} total</span>
  <button onClick={() => { setForm({ name: "", email: "", status: "active" }); setShowForm(true); }}
  className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-cyber-purple hover:bg-cyber-purple/90 transition-all">+ New Student</button>
  </div>
  </header>

  <div className="p-6">
  {showForm && (
  <div className="mb-6 bg-cyber-surface/50 border border-cyber-border rounded-xl p-5 space-y-4 animate-fade-in">
  <h3 className="text-sm font-semibold text-cyber-text">New Student</h3>
  <div className="grid grid-cols-3 gap-4">
  <div>
  <label className="text-xs text-cyber-muted mb-1 block">Full Name</label>
  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
  className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" placeholder="John Doe" />
  </div>
  <div>
  <label className="text-xs text-cyber-muted mb-1 block">Email</label>
  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
  className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" placeholder="john@example.com" />
  </div>
  <div>
  <label className="text-xs text-cyber-muted mb-1 block">Status</label>
  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })}
  className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50">
  <option value="active">Active</option><option value="inactive">Inactive</option>
  </select>
  </div>
  </div>
  <div className="flex justify-end gap-3">
  <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-cyber-border text-sm text-cyber-text hover:bg-cyber-surface transition-all">Cancel</button>
  <button onClick={() => {
  if (!form.name.trim() || !form.email.trim()) { toast.error("Name and email required"); return; }
  const id = "S" + String(students.length + 1).padStart(3, "0");
  const today = new Date().toISOString().split("T")[0];
  addStudent({ id, name: form.name, email: form.email, status: form.status, lastActive: today, examsTaken: 0, avgScore: 0, joinDate: today });
  setShowForm(false);
  }} className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-cyber-purple hover:bg-cyber-purple/90 transition-all">Add Student</button>
  </div>
  </div>
  )}

  <div className="flex items-center gap-3 mb-4">
 <div className="relative flex-1 max-w-md">
 <svg className="w-4 h-4 text-cyber-muted absolute left-3 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
 <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search name, email, ID..." className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text placeholder:text-cyber-muted/40 focus:outline-none focus:border-cyber-purple/50 transition-all" />
 </div>
 <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="px-3 py-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50">
 <option value="">All Status</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option>
 </select>
 <button onClick={exportCSV} className="px-3 py-2.5 rounded-lg border border-cyber-border text-sm text-cyber-muted hover:text-cyber-text hover:bg-cyber-surface transition-all">Export CSV</button>
 </div>

 <BulkActionBar selectedCount={selectedStudentIds.length} onClear={clearSelectStudents} actions={[
 { label: "Suspend All", onClick: () => setConfirmAction({ type: "bulk-suspend" }), variant: "danger" },
 { label: "Reactivate All", onClick: () => setConfirmAction({ type: "bulk-reactivate" }), variant: "primary" },
 { label: "Delete All", onClick: () => setConfirmAction({ type: "bulk-delete" }), variant: "danger" },
 ]} />

 <div className="border border-cyber-border rounded-xl overflow-hidden mt-4">
 <table className="w-full">
 <thead>
 <tr className="bg-cyber-darker border-b border-cyber-border">
 <th className="px-4 py-3 w-10">
 <input type="checkbox" checked={allSelected} onChange={() => allSelected ? clearSelectStudents() : selectAllStudents(filtered.map((s) => s.id))} className="accent-cyber-purple" />
 </th>
 {["name", "email", "status", "examsTaken", "avgScore", "lastActive"].map((col) => (
 <th key={col} onClick={() => toggleSort(col)} className="text-left text-xs text-cyber-muted font-semibold uppercase tracking-wider px-4 py-3 cursor-pointer hover:text-cyber-text">
 {col === "examsTaken" ? "Exams" : col === "avgScore" ? "Avg Score" : col === "lastActive" ? "Last Active" : col}
 {sortCol === col && <span className="ml-1">{sortDir === "asc" ? "\u25B2" : "\u25BC"}</span>}
 </th>
 ))}
 <th className="text-right text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Actions</th>
 </tr>
 </thead>
 <tbody>
 {paginated.map((student) => (
 <tr key={student.id} className="border-b border-cyber-border hover:bg-cyber-surface/50 transition-colors">
 <td className="px-4 py-3.5">
 <input type="checkbox" checked={selectedStudentIds.includes(student.id)} onChange={() => toggleSelectStudent(student.id)} className="accent-cyber-purple" />
 </td>
 <td className="px-4 py-3.5">
 <div className="flex items-center gap-3">
 <div className="w-8 h-8 rounded-lg bg-cyber-purple/20 flex items-center justify-center border border-cyber-purple/20">
 <span className="text-cyber-purple text-xs font-bold">{student.name.charAt(0)}</span>
 </div>
 <div>
 <p className="text-sm font-semibold text-cyber-text">{student.name}</p>
 <p className="text-xs text-cyber-muted">{student.id}</p>
 </div>
 </div>
 </td>
 <td className="px-4 py-3.5 text-sm text-cyber-muted">{student.email}</td>
 <td className="px-4 py-3.5">
 <span className={"inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border " + statusColors[student.status]}>
 <span className={"w-1.5 h-1.5 rounded-full " + (student.status === "active" ? "bg-cyber-purple" : student.status === "suspended" ? "bg-cyber-red" : "bg-cyber-muted")} />
 {student.status}
 </span>
 </td>
 <td className="px-4 py-3.5 text-sm font-mono text-cyber-text">{student.examsTaken}</td>
 <td className="px-4 py-3.5">
 <span className={`font-mono text-sm font-bold ${student.avgScore >= 80 ? "text-cyber-purple" : student.avgScore >= 60 ? "text-cyber-blue" : "text-cyber-red"}`}>{student.avgScore}%</span>
 </td>
 <td className="px-4 py-3.5 text-sm text-cyber-muted">{student.lastActive}</td>
 <td className="px-4 py-3.5 text-right">
 <div className="flex items-center justify-end gap-2">
 <button onClick={() => updateStudent(student.id, { status: student.status === "suspended" ? "active" : "suspended" as const })}
 className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${student.status === "suspended" ? "text-cyber-purple border-cyber-purple/30 hover:bg-cyber-purple/5" : "text-cyber-red border-cyber-red/30 hover:bg-cyber-red/5"}`}>
 {student.status === "suspended" ? "Reactivate" : "Suspend"}
 </button>
 <button onClick={() => setConfirmAction({ type: "delete", id: student.id })} className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-red/70 hover:text-cyber-red border border-transparent hover:border-cyber-red/20 transition-all">Remove</button>
 </div>
 </td>
 </tr>
 ))}
 {paginated.length === 0 && <tr><td colSpan={8} className="text-center py-12 text-cyber-muted">No students found</td></tr>}
 </tbody>
 </table>
 </div>

 <PaginationBar currentPage={safePage} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} pageSize={pageSize} />
 </div>

 <ConfirmModal open={confirmAction?.type === "delete"} title="Remove Student" message="This action cannot be undone. The student record will be permanently deleted." danger confirmLabel="Remove" onConfirm={() => { if (confirmAction?.id) deleteStudent(confirmAction.id); setConfirmAction(null); }} onCancel={() => setConfirmAction(null)} />
 <ConfirmModal open={confirmAction?.type === "bulk-suspend"} title="Suspend Students" message={`Suspend ${selectedStudentIds.length} student(s)? They will lose exam access until reactivated.`} danger confirmLabel="Suspend All" onConfirm={() => { bulkSuspendStudents(); setConfirmAction(null); }} onCancel={() => setConfirmAction(null)} />
 <ConfirmModal open={confirmAction?.type === "bulk-reactivate"} title="Reactivate Students" message={`Reactivate ${selectedStudentIds.length} student(s)?`} confirmLabel="Reactivate All" onConfirm={() => { bulkReactivateStudents(); setConfirmAction(null); }} onCancel={() => setConfirmAction(null)} />
 <ConfirmModal open={confirmAction?.type === "bulk-delete"} title="Delete Students" message={`Delete ${selectedStudentIds.length} student(s) permanently? This cannot be undone.`} danger confirmLabel="Delete All" onConfirm={() => { bulkDeleteStudents(); setConfirmAction(null); }} onCancel={() => setConfirmAction(null)} />
 </>
 );
}

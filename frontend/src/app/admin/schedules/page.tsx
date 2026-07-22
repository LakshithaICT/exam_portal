"use client";

import { useState, useMemo } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import type { ExamSchedule } from "@/data/admin/adminData";
import PaginationBar from "@/components/admin/shared/PaginationBar";
import ConfirmModal from "@/components/admin/shared/ConfirmModal";
import toast from "react-hot-toast";

const statusColors: Record<string, string> = {
 scheduled: "text-cyber-blue border-cyber-blue/30 bg-cyber-blue/5",
 active: "text-cyber-purple border-cyber-purple/30 bg-cyber-purple/5",
 completed: "text-cyber-muted border-cyber-border bg-cyber-surface/30",
 cancelled: "text-cyber-red border-cyber-red/30 bg-cyber-red/5",
};

const emptyForm = {
 title: "", description: "", examType: "CEH Practical",
 scheduledDate: "", scheduledTime: "", durationMinutes: 60,
 totalQuestions: 25, passingScore: 70,
 assignedStudentIds: [] as string[], assignedQuestionIds: [] as string[],
};

export default function AdminSchedules() {
 const { state, addSchedule, updateSchedule, deleteSchedule } = useAdminStore();
 const { schedules, students, quizQuestions, pageSize } = state;

 const [search, setSearch] = useState("");
 const [statusFilter, setStatusFilter] = useState("");
 const [showForm, setShowForm] = useState(false);
 const [editId, setEditId] = useState<string | null>(null);
 const [form, setForm] = useState(emptyForm);
 const [formError, setFormError] = useState("");
 const [page, setPage] = useState(1);
 const [confirmDel, setConfirmDel] = useState<string | null>(null);

 const filtered = useMemo(() => {
 let result = [...schedules];
 const q = search.toLowerCase();
  if (q) result = result.filter((s) => s.title.toLowerCase().includes(q) || ((s as any).exam_type || s.examType || "").toLowerCase().includes(q));
 if (statusFilter) result = result.filter((s) => s.status === statusFilter);
 return result;
 }, [schedules, search, statusFilter]);

 const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
 const safePage = Math.min(page, totalPages);
 const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

 const resetForm = () => { setForm(emptyForm); setFormError(""); };
 const openEdit = (s: ExamSchedule) => {
 setForm({
 title: s.title, description: s.description, examType: (s as any).exam_type || s.examType,
 scheduledDate: (s as any).scheduled_date || s.scheduledDate, scheduledTime: (s as any).scheduled_time || s.scheduledTime,
 durationMinutes: (s as any).duration_minutes || s.durationMinutes, totalQuestions: (s as any).total_questions || s.totalQuestions,
 passingScore: (s as any).passing_score || s.passingScore, assignedStudentIds: (s as any).assigned_student_ids || s.assignedStudentIds || [],
 assignedQuestionIds: (s as any).assigned_question_ids || s.assignedQuestionIds || [],
 });
 setEditId(s.id); setShowForm(true);
 };

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault(); setFormError("");
 if (!form.title.trim()) { setFormError("Title is required"); return; }
 if (!form.scheduledDate || !form.scheduledTime) { setFormError("Date and time required"); return; }

 if (editId) {
 updateSchedule(editId, {
 ...form,
 totalQuestions: form.assignedQuestionIds.length || form.totalQuestions,
 });
 } else {
 addSchedule({
 id: "SCH-" + String(schedules.length + 1).padStart(3, "0"),
 ...form,
 totalQuestions: form.assignedQuestionIds.length || form.totalQuestions,
 status: "scheduled",
 createdBy: "admin",
 createdAt: new Date().toISOString().slice(0, 10),
 });
 toast.success("New exam scheduled");
 }
 resetForm(); setShowForm(false); setEditId(null);
 };

 const toggleStudent = (id: string) => {
 setForm((prev) => ({
 ...prev,
 assignedStudentIds: prev.assignedStudentIds.includes(id)
 ? prev.assignedStudentIds.filter((x) => x !== id)
 : [...prev.assignedStudentIds, id],
 }));
 };

 const toggleQuestion = (id: string) => {
 setForm((prev) => ({
 ...prev,
 assignedQuestionIds: prev.assignedQuestionIds.includes(id)
 ? prev.assignedQuestionIds.filter((x) => x !== id)
 : [...prev.assignedQuestionIds, id],
 }));
 };

 return (
 <>
 <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
 <h1 className="text-base font-bold text-cyber-text">Schedule Exam</h1>
 <span className="text-xs text-cyber-muted">{schedules.filter((s) => s.status === "scheduled").length} upcoming</span>
 </header>

 <div className="p-6">
 <div className="flex items-center gap-3 mb-4">
 <div className="relative flex-1 max-w-md">
 <svg className="w-4 h-4 text-cyber-muted absolute left-3 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
 <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search schedules..." className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text placeholder:text-cyber-muted/40 focus:outline-none focus:border-cyber-purple/50 transition-all" />
 </div>
 <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="px-3 py-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50">
 <option value="">All Status</option><option value="scheduled">Scheduled</option><option value="active">Active</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option>
 </select>
 <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }}
 className="px-4 py-2.5 rounded-lg bg-cyber-purple text-white text-sm font-semibold hover:bg-cyber-purple/90 transition-all">{showForm ? "Cancel" : "+ New Schedule"}</button>
 </div>

 {showForm && (
 <div className="mb-6 border border-cyber-border rounded-xl bg-cyber-surface/30 p-6 animate-fade-in max-h-[500px] overflow-y-auto">
 <h2 className="text-sm font-semibold text-cyber-text mb-4">{editId ? "Edit Schedule" : "Create Exam Schedule"}</h2>
 {formError && <div className="mb-4 px-4 py-3 rounded-lg bg-cyber-red text-white text-sm">{formError}</div>}
 <form onSubmit={handleSubmit} className="space-y-4">
 <div className="grid grid-cols-2 gap-4">
 <div className="col-span-2"><label className="block text-xs text-cyber-muted mb-1">Exam Title</label><input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. CEH Practical - August Batch" className="w-full px-3 py-2 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text placeholder:text-cyber-muted/40 focus:outline-none focus:border-cyber-purple/50 transition-all" /></div>
 <div className="col-span-2"><label className="block text-xs text-cyber-muted mb-1">Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Exam description..." className="w-full px-3 py-2 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text placeholder:text-cyber-muted/40 focus:outline-none focus:border-cyber-purple/50 transition-all resize-none" rows={2} /></div>
 <div><label className="block text-xs text-cyber-muted mb-1">Exam Type</label><select value={form.examType} onChange={(e) => setForm({ ...form, examType: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50"><option>CEH Practical</option><option>Web Security</option><option>Reconnaissance</option><option>Custom</option></select></div>
 <div><label className="block text-xs text-cyber-muted mb-1">Duration (minutes)</label><input type="number" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50 transition-all" /></div>
 <div><label className="block text-xs text-cyber-muted mb-1">Date</label><input type="date" value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50 transition-all" /></div>
 <div><label className="block text-xs text-cyber-muted mb-1">Time</label><input type="time" value={form.scheduledTime} onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50 transition-all" /></div>
 <div><label className="block text-xs text-cyber-muted mb-1">Passing Score (%)</label><input type="number" value={form.passingScore} onChange={(e) => setForm({ ...form, passingScore: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50 transition-all" /></div>
 <div><label className="block text-xs text-cyber-muted mb-1">Total Questions (auto from selection)</label><input type="number" value={form.assignedQuestionIds.length || form.totalQuestions} disabled className="w-full px-3 py-2 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text/50 focus:outline-none transition-all" /></div>
 </div>

 <div className="grid grid-cols-2 gap-4">
 <div>
 <label className="block text-xs text-cyber-muted mb-2">Assign Students ({form.assignedStudentIds.length} selected)</label>
 <div className="border border-cyber-border rounded-lg max-h-32 overflow-y-auto p-2 space-y-1 bg-cyber-dark">
 {students.map((s) => (
 <label key={s.id} className="flex items-center gap-2 text-xs text-cyber-text cursor-pointer hover:text-cyber-purple transition-colors">
 <input type="checkbox" checked={form.assignedStudentIds.includes(s.id)} onChange={() => toggleStudent(s.id)} className="accent-cyber-purple" />
 {s.name} <span className="text-cyber-muted">({s.id})</span>
 </label>
 ))}
 </div>
 </div>
 <div>
 <label className="block text-xs text-cyber-muted mb-2">Assign Questions ({form.assignedQuestionIds.length} selected)</label>
 <div className="border border-cyber-border rounded-lg max-h-32 overflow-y-auto p-2 space-y-1 bg-cyber-dark">
 {quizQuestions.map((q) => (
 <label key={q.id} className="flex items-center gap-2 text-xs text-cyber-text cursor-pointer hover:text-cyber-purple transition-colors">
 <input type="checkbox" checked={form.assignedQuestionIds.includes(q.id)} onChange={() => toggleQuestion(q.id)} className="accent-cyber-purple" />
 {q.question.slice(0, 40)}... <span className="text-cyber-muted">({q.id})</span>
 </label>
 ))}
 </div>
 </div>
 </div>

 <button type="submit" className="w-full py-3 rounded-lg bg-cyber-purple text-white font-semibold text-sm hover:bg-cyber-purple/90 transition-all">{editId ? "Update Schedule" : "Create Schedule"}</button>
 </form>
 </div>
 )}

 <div className="border border-cyber-border rounded-xl overflow-hidden">
 <table className="w-full">
 <thead>
 <tr className="bg-cyber-darker border-b border-cyber-border">
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-20">ID</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Exam</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-24">Type</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-28">Date</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-20">Duration</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-20">Students</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-24">Status</th>
 <th className="text-right text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-28">Actions</th>
 </tr>
 </thead>
 <tbody>
 {paginated.map((s) => (
 <tr key={s.id} className="border-b border-cyber-border hover:bg-cyber-surface/50 transition-colors">
  <td className="px-4 py-3.5 text-xs font-mono text-cyber-muted">{s.id}</td>
  <td className="px-4 py-3.5"><p className="text-sm text-cyber-text font-semibold">{s.title}</p><p className="text-xs text-cyber-muted">{(s.description || "").slice(0, 50)}</p></td>
  <td className="px-4 py-3.5 text-sm text-cyber-muted">{(s as any).exam_type || s.examType}</td>
  <td className="px-4 py-3.5 text-sm font-mono text-cyber-text">{(s as any).scheduled_date || s.scheduledDate}<br /><span className="text-xs text-cyber-muted">{(s as any).scheduled_time || s.scheduledTime}</span></td>
  <td className="px-4 py-3.5 text-sm font-mono text-cyber-text">{(s as any).duration_minutes || s.durationMinutes}m</td>
  <td className="px-4 py-3.5 text-sm font-mono text-cyber-text">{((s as any).assigned_student_ids || s.assignedStudentIds || []).length}</td>
 <td className="px-4 py-3.5">
 <span className={"inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border " + statusColors[s.status]}>
 <span className={"w-1.5 h-1.5 rounded-full " + (s.status === "scheduled" ? "bg-cyber-blue" : s.status === "active" ? "bg-cyber-purple" : s.status === "completed" ? "bg-cyber-muted" : "bg-cyber-red")} />
 {s.status}
 </span>
 </td>
 <td className="px-4 py-3.5 text-right">
 <div className="flex items-center justify-end gap-2">
 {(s.status === "scheduled") && (
 <>
 <button onClick={() => openEdit(s)} className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-blue border border-cyber-blue/20 hover:bg-cyber-blue/5 transition-all">Edit</button>
 <button onClick={() => { updateSchedule(s.id, { status: "active" }); toast.success("Exam activated"); }}
 className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-purple border border-cyber-purple/30 hover:bg-cyber-purple/5 transition-all">Activate</button>
 <button onClick={() => setConfirmDel(s.id)} className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-red/70 hover:text-cyber-red border border-transparent hover:border-cyber-red/20 transition-all">Delete</button>
 </>
 )}
 {s.status === "active" && (
 <button onClick={() => { updateSchedule(s.id, { status: "completed" }); toast.success("Exam marked completed"); }}
 className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-purple border border-cyber-purple/30 hover:bg-cyber-purple/5 transition-all">Complete</button>
 )}
 </div>
 </td>
 </tr>
 ))}
 {paginated.length === 0 && <tr><td colSpan={8} className="text-center py-12 text-cyber-muted">No schedules found</td></tr>}
 </tbody>
 </table>
 </div>

 <PaginationBar currentPage={safePage} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} pageSize={pageSize} />
 </div>

 <ConfirmModal open={!!confirmDel} title="Delete Schedule" message="This will permanently delete this exam schedule." danger confirmLabel="Delete" onConfirm={() => { if (confirmDel) deleteSchedule(confirmDel); setConfirmDel(null); }} onCancel={() => setConfirmDel(null)} />
 </>
 );
}

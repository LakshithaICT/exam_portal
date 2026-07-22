"use client";

import { useState, useMemo } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import ConfirmModal from "@/components/admin/shared/ConfirmModal";
import toast from "react-hot-toast";

export default function ExamTemplates() {
 const { state, addTemplate, updateTemplate, deleteTemplate } = useAdminStore();
 const { templates, quizQuestions } = state;

 const [editId, setEditId] = useState<string | null>(null);
 const [showForm, setShowForm] = useState(false);
 const [deleteId, setDeleteId] = useState<string | null>(null);
 const [form, setForm] = useState({
 title: "", description: "", examType: "CEH Practical", durationMinutes: 60, totalQuestions: 25, passingScore: 70,
 sections: [{ id: "ts-" + Date.now(), title: "", description: "", domain: "Reconnaissance", poolSize: 5, questionsToSelect: 3, assignedQuestionIds: [] as string[] }],
 });

 const domains = [...new Set(quizQuestions.map((q) => q.domain))];

 const resetForm = () => {
 setForm({ title: "", description: "", examType: "CEH Practical", durationMinutes: 60, totalQuestions: 25, passingScore: 70, sections: [{ id: "ts-" + Date.now(), title: "", description: "", domain: "Reconnaissance", poolSize: 5, questionsToSelect: 3, assignedQuestionIds: [] as string[] }] });
 setEditId(null);
 setShowForm(false);
 };

 const openEdit = (t: typeof templates[0]) => {
 setForm({ title: t.title, description: t.description, examType: t.examType, durationMinutes: t.durationMinutes, totalQuestions: t.totalQuestions, passingScore: t.passingScore, sections: t.sections.map((s) => ({ ...s })) });
 setEditId(t.id);
 setShowForm(true);
 };

 const addSection = () => {
 setForm((f) => ({ ...f, sections: [...f.sections, { id: "ts-" + Date.now(), title: "", description: "", domain: "Reconnaissance", poolSize: 5, questionsToSelect: 3, assignedQuestionIds: [] as string[] }] }));
 };

 const updateSection = (idx: number, changes: any) => {
 setForm((f) => {
 const sections = [...f.sections];
 sections[idx] = { ...sections[idx], ...changes };
 return { ...f, sections };
 });
 };

 const removeSection = (idx: number) => {
 setForm((f) => ({ ...f, sections: f.sections.filter((_, i) => i !== idx) }));
 };

 const domainQuestions = (domain: string) => quizQuestions.filter((q) => q.domain === domain);

 const handleSave = () => {
 if (!form.title.trim()) { toast.error("Title is required"); return; }
 if (form.sections.length === 0) { toast.error("At least one section required"); return; }

 const now = new Date().toISOString().split("T")[0];
 if (editId) {
 updateTemplate(editId, {
 title: form.title, description: form.description, examType: form.examType,
 durationMinutes: form.durationMinutes, totalQuestions: form.totalQuestions, passingScore: form.passingScore,
 sections: form.sections, updatedAt: now,
 });
 } else {
 const id = "TMP-" + String(templates.length + 1).padStart(3, "0");
 addTemplate({
 id, title: form.title, description: form.description, examType: form.examType,
 durationMinutes: form.durationMinutes, totalQuestions: form.totalQuestions, passingScore: form.passingScore,
 sections: form.sections, createdAt: now, updatedAt: now,
 });
 }
 resetForm();
 };

 return (
 <>
 <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
 <h1 className="text-base font-bold text-cyber-text">Exam Templates</h1>
 <button onClick={() => { resetForm(); setShowForm(true); }}
 className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-purple border border-cyber-purple/30 hover:bg-cyber-purple/5 transition-all">
 + New Template
 </button>
 </header>

 <div className="p-6 space-y-6">
 {showForm && (
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5 space-y-4 animate-fade-in">
 <h3 className="text-sm font-semibold text-cyber-text">{editId ? "Edit" : "New"} Template</h3>
 <div className="grid grid-cols-2 gap-4">
 <div className="col-span-2">
 <label className="text-xs text-cyber-muted mb-1 block">Title</label>
 <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" placeholder="e.g. CEH Practical Standard" />
 </div>
 <div className="col-span-2">
 <label className="text-xs text-cyber-muted mb-1 block">Description</label>
 <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Exam Type</label>
 <select value={form.examType} onChange={(e) => setForm({ ...form, examType: e.target.value })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50">
 <option>CEH Practical</option><option>Web Security</option><option>Reconnaissance</option><option>Custom</option>
 </select>
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Duration (min)</label>
 <input type="number" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: parseInt(e.target.value) || 0 })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Total Questions</label>
 <input type="number" value={form.totalQuestions} onChange={(e) => setForm({ ...form, totalQuestions: parseInt(e.target.value) || 0 })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Passing Score (%)</label>
 <input type="number" value={form.passingScore} onChange={(e) => setForm({ ...form, passingScore: parseInt(e.target.value) || 0 })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 </div>

 <div className="border-t border-cyber-border pt-4">
 <div className="flex items-center justify-between mb-3">
 <h4 className="text-xs font-semibold text-cyber-text uppercase tracking-wider">Sections</h4>
 <button onClick={addSection} className="px-2 py-1 rounded text-[10px] font-medium text-cyber-blue border border-cyber-blue/30 hover:bg-cyber-blue/5">+ Add Section</button>
 </div>
 <div className="space-y-3">
 {form.sections.map((sec, idx) => (
 <div key={sec.id} className="bg-cyber-darker/50 border border-cyber-border rounded-lg p-4">
 <div className="flex items-center justify-between mb-3">
 <span className="text-xs text-cyber-muted font-mono">Section {idx + 1}</span>
 <button onClick={() => removeSection(idx)} className="text-xs text-cyber-red hover:text-cyber-red/80">Remove</button>
 </div>
 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="text-[10px] text-cyber-muted block mb-1">Title</label>
 <input type="text" value={sec.title} onChange={(e) => updateSection(idx, { title: e.target.value })}
 className="w-full px-2 py-1.5 rounded bg-cyber-surface border border-cyber-border text-xs text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-[10px] text-cyber-muted block mb-1">Domain</label>
 <select value={sec.domain} onChange={(e) => updateSection(idx, { domain: e.target.value, assignedQuestionIds: [] })}
 className="w-full px-2 py-1.5 rounded bg-cyber-surface border border-cyber-border text-xs text-cyber-text focus:outline-none focus:border-cyber-purple/50">
 {domains.map((d) => <option key={d} value={d}>{d}</option>)}
 </select>
 </div>
 <div>
 <label className="text-[10px] text-cyber-muted block mb-1">Questions to Select</label>
 <input type="number" value={sec.questionsToSelect} onChange={(e) => updateSection(idx, { questionsToSelect: parseInt(e.target.value) || 0 })}
 className="w-full px-2 py-1.5 rounded bg-cyber-surface border border-cyber-border text-xs text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-[10px] text-cyber-muted block mb-1">Pool Size</label>
 <input type="number" value={sec.poolSize} onChange={(e) => updateSection(idx, { poolSize: parseInt(e.target.value) || 0 })}
 className="w-full px-2 py-1.5 rounded bg-cyber-surface border border-cyber-border text-xs text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 </div>
 <div className="mt-3">
 <label className="text-[10px] text-cyber-muted block mb-1">Assigned Questions ({sec.assignedQuestionIds.length})</label>
 <div className="max-h-24 overflow-y-auto space-y-1 border border-cyber-border rounded p-2 bg-cyber-surface/30">
 {domainQuestions(sec.domain).map((q) => (
 <label key={q.id} className="flex items-center gap-2 text-xs cursor-pointer hover:text-cyber-text">
 <input type="checkbox" checked={sec.assignedQuestionIds.includes(q.id)}
 onChange={() => updateSection(idx, {
 assignedQuestionIds: sec.assignedQuestionIds.includes(q.id)
 ? sec.assignedQuestionIds.filter((id) => id !== q.id)
 : [...sec.assignedQuestionIds, q.id]
 })} className="accent-cyber-purple" />
 <span className="text-cyber-muted font-mono">{q.id}</span>
 <span className="truncate text-cyber-muted/80">{q.question.substring(0, 40)}...</span>
 </label>
 ))}
 </div>
 </div>
 </div>
 ))}
 </div>
 </div>

 <div className="flex justify-end gap-3 pt-2">
 <button onClick={resetForm} className="px-4 py-2 rounded-lg border border-cyber-border text-sm text-cyber-text hover:bg-cyber-surface transition-all">Cancel</button>
 <button onClick={handleSave} className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-cyber-purple hover:bg-cyber-purple/90 transition-all">{editId ? "Update" : "Create"} Template</button>
 </div>
 </div>
 )}

 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 {templates.map((t) => (
 <div key={t.id} className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5 hover:border-cyber-purple/30 transition-all">
 <div className="flex items-start justify-between mb-3">
 <div>
 <h3 className="text-sm font-bold text-cyber-text">{t.title}</h3>
 <p className="text-xs text-cyber-muted mt-0.5">{t.examType}</p>
 </div>
 <span className="px-2 py-0.5 rounded-full text-[10px] font-medium text-cyber-muted border border-cyber-border">{t.totalQuestions}Q</span>
 </div>
 <p className="text-xs text-cyber-muted mb-3 line-clamp-2">{t.description}</p>
 <div className="flex items-center gap-4 text-xs text-cyber-muted mb-3">
 <span>{t.durationMinutes} min</span>
 <span>Pass: {t.passingScore}%</span>
 <span>{t.sections.length} section(s)</span>
 </div>
 <div className="flex flex-wrap gap-1.5 mb-4">
 {t.sections.map((sec) => (
 <span key={sec.id} className="px-2 py-0.5 rounded bg-cyber-surface text-[10px] text-cyber-muted border border-cyber-border">
 {sec.title || sec.domain} ({sec.questionsToSelect}/{sec.poolSize})
 </span>
 ))}
 </div>
 <div className="flex items-center justify-between border-t border-cyber-border pt-3">
 <span className="text-[10px] text-cyber-muted">Updated: {t.updatedAt}</span>
 <div className="flex gap-2">
 <button onClick={() => openEdit(t)} className="px-2.5 py-1 rounded text-[10px] font-medium text-cyber-blue border border-cyber-blue/30 hover:bg-cyber-blue/5 transition-all">Edit</button>
 <button onClick={() => setDeleteId(t.id)} className="px-2.5 py-1 rounded text-[10px] font-medium text-cyber-red border border-cyber-red/30 hover:bg-cyber-red/5 transition-all">Delete</button>
 </div>
 </div>
 </div>
 ))}
 {templates.length === 0 && (
 <div className="col-span-2 text-center py-12 text-cyber-muted">No templates yet</div>
 )}
 </div>
 </div>

 <ConfirmModal open={!!deleteId} title="Delete Template" message="This will permanently remove this exam template." danger confirmLabel="Delete"
 onConfirm={() => { if (deleteId) { deleteTemplate(deleteId); setDeleteId(null); } }} onCancel={() => setDeleteId(null)} />
 </>
 );
}

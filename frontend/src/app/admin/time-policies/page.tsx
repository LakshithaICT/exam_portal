"use client";

import { useState } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import ConfirmModal from "@/components/admin/shared/ConfirmModal";
import toast from "react-hot-toast";

export default function TimePolicies() {
 const { state, addTimePolicy, updateTimePolicy, deleteTimePolicy } = useAdminStore();
 const { timePolicies } = state;

 const [showForm, setShowForm] = useState(false);
 const [editId, setEditId] = useState<string | null>(null);
 const [deleteId, setDeleteId] = useState<string | null>(null);
 const [form, setForm] = useState({
 title: "", description: "", examType: "CEH Practical", baseDurationMinutes: 60,
 extendedDurationMinutes: null as number | null, gracePeriodMinutes: 5,
 allowedStartWindowMinutes: 30, autoSubmitOnTimeUp: true,
 });

 const resetForm = () => {
 setForm({ title: "", description: "", examType: "CEH Practical", baseDurationMinutes: 60, extendedDurationMinutes: null, gracePeriodMinutes: 5, allowedStartWindowMinutes: 30, autoSubmitOnTimeUp: true });
 setEditId(null);
 setShowForm(false);
 };

 const openEdit = (p: typeof timePolicies[0]) => {
 setForm({ title: p.title, description: p.description, examType: p.examType, baseDurationMinutes: p.baseDurationMinutes, extendedDurationMinutes: p.extendedDurationMinutes, gracePeriodMinutes: p.gracePeriodMinutes, allowedStartWindowMinutes: p.allowedStartWindowMinutes, autoSubmitOnTimeUp: p.autoSubmitOnTimeUp });
 setEditId(p.id);
 setShowForm(true);
 };

 const handleSave = () => {
 if (!form.title.trim()) { toast.error("Title is required"); return; }
 const now = new Date().toISOString().split("T")[0];
 if (editId) {
 updateTimePolicy(editId, form);
 } else {
 const id = "TP-" + String(timePolicies.length + 1).padStart(3, "0");
 addTimePolicy({ ...form, id, createdAt: now });
 }
 resetForm();
 };

 return (
 <>
 <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
 <h1 className="text-base font-bold text-cyber-text">Time Policies</h1>
 <button onClick={() => { resetForm(); setShowForm(true); }}
 className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-purple border border-cyber-purple/30 hover:bg-cyber-purple/5 transition-all">+ New Policy</button>
 </header>

 <div className="p-6 space-y-6">
 {showForm && (
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5 space-y-4 animate-fade-in">
 <h3 className="text-sm font-semibold text-cyber-text">{editId ? "Edit" : "New"} Time Policy</h3>
 <div className="grid grid-cols-2 gap-4">
 <div className="col-span-2">
 <label className="text-xs text-cyber-muted mb-1 block">Title</label>
 <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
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
 <label className="text-xs text-cyber-muted mb-1 block">Base Duration (min)</label>
 <input type="number" value={form.baseDurationMinutes} onChange={(e) => setForm({ ...form, baseDurationMinutes: parseInt(e.target.value) || 0 })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Extended Duration (min, optional)</label>
 <input type="number" value={form.extendedDurationMinutes || ""} onChange={(e) => setForm({ ...form, extendedDurationMinutes: e.target.value ? parseInt(e.target.value) : null })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Grace Period (min)</label>
 <input type="number" value={form.gracePeriodMinutes} onChange={(e) => setForm({ ...form, gracePeriodMinutes: parseInt(e.target.value) || 0 })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Start Window (min)</label>
 <input type="number" value={form.allowedStartWindowMinutes} onChange={(e) => setForm({ ...form, allowedStartWindowMinutes: parseInt(e.target.value) || 0 })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div className="col-span-2">
 <label className="flex items-center gap-2 text-sm text-cyber-text cursor-pointer">
 <input type="checkbox" checked={form.autoSubmitOnTimeUp} onChange={(e) => setForm({ ...form, autoSubmitOnTimeUp: e.target.checked })} className="accent-cyber-purple" />
 Auto-submit exam when time expires
 </label>
 </div>
 </div>
 <div className="flex justify-end gap-3">
 <button onClick={resetForm} className="px-4 py-2 rounded-lg border border-cyber-border text-sm text-cyber-text hover:bg-cyber-surface transition-all">Cancel</button>
 <button onClick={handleSave} className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-cyber-purple hover:bg-cyber-purple/90 transition-all">{editId ? "Update" : "Create"} Policy</button>
 </div>
 </div>
 )}

 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 {timePolicies.map((p) => (
 <div key={p.id} className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5 hover:border-cyber-purple/30 transition-all">
 <div className="flex items-start justify-between mb-3">
 <div>
 <h3 className="text-sm font-bold text-cyber-text">{p.title}</h3>
 <p className="text-xs text-cyber-muted mt-0.5">{p.examType}</p>
 </div>
 <span className="px-2 py-0.5 rounded-full text-[10px] font-medium text-cyber-muted border border-cyber-border">{p.baseDurationMinutes} min</span>
 </div>
 <p className="text-xs text-cyber-muted mb-3">{p.description}</p>
 <div className="grid grid-cols-2 gap-2 text-xs text-cyber-muted">
 <div className="flex items-center gap-2">
 <span className="text-cyber-text">Extended:</span>
 <span>{p.extendedDurationMinutes ? `${p.extendedDurationMinutes} min` : "N/A"}</span>
 </div>
 <div className="flex items-center gap-2">
 <span className="text-cyber-text">Grace:</span>
 <span>{p.gracePeriodMinutes} min</span>
 </div>
 <div className="flex items-center gap-2">
 <span className="text-cyber-text">Start Window:</span>
 <span>{p.allowedStartWindowMinutes} min</span>
 </div>
 <div className="flex items-center gap-2">
 <span className="text-cyber-text">Auto-submit:</span>
 <span className={p.autoSubmitOnTimeUp ? "text-cyber-purple" : "text-cyber-red"}>{p.autoSubmitOnTimeUp ? "Yes" : "No"}</span>
 </div>
 </div>
 <div className="flex items-center justify-between border-t border-cyber-border pt-3 mt-3">
 <span className="text-[10px] text-cyber-muted">Created: {p.createdAt}</span>
 <div className="flex gap-2">
 <button onClick={() => openEdit(p)} className="px-2.5 py-1 rounded text-[10px] font-medium text-cyber-blue border border-cyber-blue/30 hover:bg-cyber-blue/5 transition-all">Edit</button>
 <button onClick={() => setDeleteId(p.id)} className="px-2.5 py-1 rounded text-[10px] font-medium text-cyber-red border border-cyber-red/30 hover:bg-cyber-red/5 transition-all">Delete</button>
 </div>
 </div>
 </div>
 ))}
 </div>
 </div>

 <ConfirmModal open={!!deleteId} title="Delete Time Policy" message="This will permanently remove this time policy." danger confirmLabel="Delete"
 onConfirm={() => { if (deleteId) { deleteTimePolicy(deleteId); setDeleteId(null); } }} onCancel={() => setDeleteId(null)} />
 </>
 );
}

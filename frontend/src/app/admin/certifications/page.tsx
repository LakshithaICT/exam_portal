"use client";

import { useState } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import ConfirmModal from "@/components/admin/shared/ConfirmModal";
import toast from "react-hot-toast";

export default function Certifications() {
 const { state, addCertification, updateCertification, deleteCertification, awardCertification, revokeCertification } = useAdminStore();
 const { certifications, awardedCerts, students, examResults } = state;

 const [tab, setTab] = useState<"templates" | "awarded">("templates");
 const [showForm, setShowForm] = useState(false);
 const [editId, setEditId] = useState<string | null>(null);
 const [deleteId, setDeleteId] = useState<string | null>(null);
 const [revokeId, setRevokeId] = useState<string | null>(null);
 const [awardStudentId, setAwardStudentId] = useState("");
 const [awardCertId, setAwardCertId] = useState("");

 const [form, setForm] = useState({
 title: "", description: "", issuer: "VulnHat", minPassingScore: 70,
 linkedExamIds: [] as string[], validityDays: 1095, badgeSvg: "",
 });

 const examTitles = [...new Set(examResults.map((r) => r.examTitle))];

 const resetForm = () => {
 setForm({ title: "", description: "", issuer: "VulnHat", minPassingScore: 70, linkedExamIds: [], validityDays: 1095, badgeSvg: "" });
 setEditId(null);
 setShowForm(false);
 };

 const openEdit = (c: typeof certifications[0]) => {
 setForm({ title: c.title, description: c.description, issuer: c.issuer, minPassingScore: c.minPassingScore, linkedExamIds: [...c.linkedExamIds], validityDays: c.validityDays, badgeSvg: c.badgeSvg });
 setEditId(c.id);
 setShowForm(true);
 };

 const handleSave = () => {
 if (!form.title.trim()) { toast.error("Title is required"); return; }
 const now = new Date().toISOString().split("T")[0];
 if (editId) {
 updateCertification(editId, form);
 } else {
 const id = "CERT-" + String(certifications.length + 1).padStart(3, "0");
 addCertification({ ...form, id, createdAt: now });
 }
 resetForm();
 };

 const handleAward = () => {
 if (!awardStudentId || !awardCertId) { toast.error("Select student and certification"); return; }
 const cert = certifications.find((c) => c.id === awardCertId);
 const student = students.find((s) => s.id === awardStudentId);
 if (!cert || !student) return;
 const result = examResults.find((r) => r.studentId === awardStudentId && cert.linkedExamIds.includes(r.examId));
 const score = result?.score || 0;
 const now = new Date().toISOString().split("T")[0];
 const expires = new Date(Date.now() + cert.validityDays * 86400000).toISOString().split("T")[0];
 const id = "AC-" + String(awardedCerts.length + 1).padStart(3, "0");
 awardCertification({ id, certId: awardCertId, studentId: awardStudentId, studentName: student.name, certTitle: cert.title, awardedDate: now, expiresAt: expires, score, badgeSvg: cert.badgeSvg || "" });
 setAwardStudentId("");
 setAwardCertId("");
 };

 return (
 <>
 <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
 <h1 className="text-base font-bold text-cyber-text">Certifications & Badges</h1>
 <div className="flex items-center gap-2">
 <button onClick={() => { resetForm(); setShowForm(true); }}
 className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-purple border border-cyber-purple/30 hover:bg-cyber-purple/5 transition-all">+ New Certification</button>
 </div>
 </header>

 <div className="p-6 space-y-6">
 <div className="flex items-center gap-2 border-b border-cyber-border">
 <button onClick={() => setTab("templates")} className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${tab === "templates" ? "text-cyber-purple border-cyber-purple" : "text-cyber-muted border-transparent hover:text-cyber-text"}`}>Certification Templates</button>
 <button onClick={() => setTab("awarded")} className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${tab === "awarded" ? "text-cyber-purple border-cyber-purple" : "text-cyber-muted border-transparent hover:text-cyber-text"}`}>Awarded ({awardedCerts.length})</button>
 </div>

 {tab === "templates" && (
 <>
 {showForm && (
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5 space-y-4 animate-fade-in">
 <h3 className="text-sm font-semibold text-cyber-text">{editId ? "Edit" : "New"} Certification</h3>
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
 <label className="text-xs text-cyber-muted mb-1 block">Issuer</label>
 <input type="text" value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Min Passing Score (%)</label>
 <input type="number" value={form.minPassingScore} onChange={(e) => setForm({ ...form, minPassingScore: parseInt(e.target.value) || 0 })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Validity (days)</label>
 <input type="number" value={form.validityDays} onChange={(e) => setForm({ ...form, validityDays: parseInt(e.target.value) || 0 })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Badge SVG (optional)</label>
 <textarea value={form.badgeSvg} onChange={(e) => setForm({ ...form, badgeSvg: e.target.value })} rows={2}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div className="col-span-2">
 <label className="text-xs text-cyber-muted mb-1 block">Linked Exams</label>
 <div className="flex flex-wrap gap-2">
 {examTitles.map((et) => (
 <label key={et} className="flex items-center gap-1.5 text-xs text-cyber-text cursor-pointer px-2 py-1 rounded bg-cyber-surface border border-cyber-border">
 <input type="checkbox" checked={form.linkedExamIds.includes(et)}
 onChange={() => setForm({ ...form, linkedExamIds: form.linkedExamIds.includes(et) ? form.linkedExamIds.filter((id) => id !== et) : [...form.linkedExamIds, et] })}
 className="accent-cyber-purple" />
 {et}
 </label>
 ))}
 </div>
 </div>
 </div>
 <div className="flex justify-end gap-3">
 <button onClick={resetForm} className="px-4 py-2 rounded-lg border border-cyber-border text-sm text-cyber-text hover:bg-cyber-surface transition-all">Cancel</button>
 <button onClick={handleSave} className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-cyber-purple hover:bg-cyber-purple/90 transition-all">{editId ? "Update" : "Create"}</button>
 </div>
 </div>
 )}

 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 {certifications.map((c) => (
 <div key={c.id} className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5 hover:border-cyber-purple/30 transition-all">
 <div className="flex items-start gap-4">
 <div className="w-14 h-14 rounded-xl bg-cyber-surface flex items-center justify-center border border-cyber-border flex-shrink-0"
 dangerouslySetInnerHTML={{ __html: c.badgeSvg || '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#00B4D8" opacity="0.15"/><circle cx="50" cy="50" r="35" fill="none" stroke="#00B4D8" stroke-width="2"/><text x="50" y="55" text-anchor="middle" fill="#00B4D8" font-size="8">CERT</text></svg>' }} />
 <div className="flex-1">
 <h3 className="text-sm font-bold text-cyber-text">{c.title}</h3>
 <p className="text-xs text-cyber-muted mt-0.5">{c.issuer}</p>
 <p className="text-xs text-cyber-muted mt-1 line-clamp-2">{c.description}</p>
 <div className="flex items-center gap-3 mt-2 text-[10px] text-cyber-muted">
 <span>Pass: {c.minPassingScore}%</span>
 <span>Valid: {c.validityDays}d</span>
 <span>Exams: {c.linkedExamIds.length}</span>
 </div>
 </div>
 </div>
 <div className="flex items-center justify-between border-t border-cyber-border pt-3 mt-3">
 <span className="text-[10px] text-cyber-muted">{awardedCerts.filter((a) => a.certId === c.id).length} awarded</span>
 <div className="flex gap-2">
 <button onClick={() => openEdit(c)} className="px-2.5 py-1 rounded text-[10px] font-medium text-cyber-blue border border-cyber-blue/30 hover:bg-cyber-blue/5 transition-all">Edit</button>
 <button onClick={() => setDeleteId(c.id)} className="px-2.5 py-1 rounded text-[10px] font-medium text-cyber-red border border-cyber-red/30 hover:bg-cyber-red/5 transition-all">Delete</button>
 </div>
 </div>
 </div>
 ))}
 </div>
 </>
 )}

 {tab === "awarded" && (
 <>
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
 <h3 className="text-sm font-semibold text-cyber-text mb-3">Award Certification</h3>
 <div className="flex items-end gap-3">
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Student</label>
 <select value={awardStudentId} onChange={(e) => setAwardStudentId(e.target.value)}
 className="px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50 min-w-[200px]">
 <option value="">Select student...</option>
 {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
 </select>
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Certification</label>
 <select value={awardCertId} onChange={(e) => setAwardCertId(e.target.value)}
 className="px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50 min-w-[200px]">
 <option value="">Select certification...</option>
 {certifications.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
 </select>
 </div>
 <button onClick={handleAward} className="px-4 py-2 rounded-lg text-sm font-medium text-cyber-purple border border-cyber-purple/30 hover:bg-cyber-purple/5 transition-all">Award</button>
 </div>
 </div>

 <div className="border border-cyber-border rounded-xl overflow-hidden">
 <table className="w-full">
 <thead>
 <tr className="bg-cyber-darker border-b border-cyber-border">
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Student</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Certification</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-20">Score</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-24">Awarded</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-24">Expires</th>
 <th className="text-right text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-20">Actions</th>
 </tr>
 </thead>
 <tbody>
 {awardedCerts.map((a) => (
 <tr key={a.id} className="border-b border-cyber-border hover:bg-cyber-surface/50 transition-colors">
 <td className="px-4 py-3.5">
 <div className="flex items-center gap-3">
 <div className="w-7 h-7 rounded-lg bg-cyber-purple/20 flex items-center justify-center border border-cyber-purple/20">
 <span className="text-cyber-purple text-[10px] font-bold">{a.studentName.charAt(0)}</span>
 </div>
 <p className="text-sm text-cyber-text">{a.studentName}</p>
 </div>
 </td>
 <td className="px-4 py-3.5 text-sm text-cyber-text">{a.certTitle}</td>
 <td className="px-4 py-3.5 font-mono text-sm font-bold text-cyber-purple">{a.score}%</td>
 <td className="px-4 py-3.5 text-xs text-cyber-muted">{a.awardedDate}</td>
 <td className="px-4 py-3.5">
 <span className={`text-xs font-mono ${new Date(a.expiresAt) < new Date() ? "text-cyber-red" : "text-cyber-muted"}`}>{a.expiresAt}</span>
 </td>
 <td className="px-4 py-3.5 text-right">
 <button onClick={() => setRevokeId(a.id)} className="px-2.5 py-1 rounded text-[10px] font-medium text-cyber-red border border-cyber-red/30 hover:bg-cyber-red/5 transition-all">Revoke</button>
 </td>
 </tr>
 ))}
 {awardedCerts.length === 0 && <tr><td colSpan={6} className="text-center py-12 text-cyber-muted">No certifications awarded yet</td></tr>}
 </tbody>
 </table>
 </div>
 </>
 )}
 </div>

 <ConfirmModal open={!!deleteId} title="Delete Certification" message="This will permanently remove this certification template." danger confirmLabel="Delete"
 onConfirm={() => { if (deleteId) { deleteCertification(deleteId); setDeleteId(null); } }} onCancel={() => setDeleteId(null)} />
 <ConfirmModal open={!!revokeId} title="Revoke Certification" message="This will revoke the certification from the student. This action cannot be undone." danger confirmLabel="Revoke"
 onConfirm={() => { if (revokeId) { revokeCertification(revokeId); setRevokeId(null); } }} onCancel={() => setRevokeId(null)} />
 </>
 );
}

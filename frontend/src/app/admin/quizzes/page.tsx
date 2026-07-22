"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { quizQuestions as initialQuestions, type QuizQuestion } from "@/data/admin/adminData";

const domainColors: Record<string, string> = {
 Reconnaissance: "text-cyber-purple border-cyber-purple/30 bg-cyber-purple/5",
 "Scanning & Enumeration": "text-cyber-blue border-cyber-blue/30 bg-cyber-blue/5",
 Exploitation: "text-cyber-red border-cyber-red/30 bg-cyber-red/5",
 "Web Security": "text-cyber-purple border-cyber-purple/30 bg-cyber-purple/5",
 Cryptography: "text-yellow-500 border-yellow-500/30 bg-yellow-500/10",
 "Network Security": "text-orange-500 border-orange-500/30 bg-orange-500/10",
};

const diffColors: Record<string, string> = {
 easy: "text-cyber-purple",
 medium: "text-cyber-blue",
 hard: "text-cyber-red",
};

const domains = [
 "Reconnaissance",
 "Scanning & Enumeration",
 "Exploitation",
 "Web Security",
 "Cryptography",
 "Network Security",
];

const types = ["multiple-choice", "true-false", "multiple-answer"];

export default function AdminQuizzes() {
 const [questions, setQuestions] = useState<QuizQuestion[]>(initialQuestions);
 const [search, setSearch] = useState("");
 const [filterDomain, setFilterDomain] = useState("");
 const [showForm, setShowForm] = useState(false);
 const [editId, setEditId] = useState<string | null>(null);
 const [form, setForm] = useState({ question: "", domain: domains[0], type: "multiple-choice" as QuizQuestion["type"], options: ["", "", "", ""], correctAnswer: "", difficulty: "medium" as QuizQuestion["difficulty"] });
 const [formError, setFormError] = useState("");

 const filtered = questions.filter((q) => {
 const matchSearch = q.question.toLowerCase().includes(search.toLowerCase()) || q.domain.toLowerCase().includes(search.toLowerCase());
 const matchDomain = filterDomain ? q.domain === filterDomain : true;
 return matchSearch && matchDomain;
 });

 const resetForm = () => {
 setForm({ question: "", domain: domains[0], type: "multiple-choice", options: ["", "", "", ""], correctAnswer: "", difficulty: "medium" });
 setFormError("");
 };

 const openEdit = (q: QuizQuestion) => {
 setForm({
 question: q.question,
 domain: q.domain,
 type: q.type,
 options: q.options.length === 4 ? q.options : ["", "", "", ""],
 correctAnswer: typeof q.correctAnswer === "string" ? q.correctAnswer : q.correctAnswer[0] || "",
 difficulty: q.difficulty,
 });
 setEditId(q.id);
 setShowForm(true);
 };

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 setFormError("");

 if (!form.question.trim()) {
 setFormError("Question is required");
 return;
 }
 if (form.type !== "true-false" && form.options.some((o) => !o.trim())) {
 setFormError("All options must be filled");
 return;
 }
 if (!form.correctAnswer.trim()) {
 setFormError("Correct answer is required");
 return;
 }

 if (editId) {
 setQuestions((prev) =>
 prev.map((q) =>
 q.id === editId
 ? {
 ...q,
 question: form.question,
 domain: form.domain,
 type: form.type,
 options: form.type === "true-false" ? ["True", "False"] : form.options,
 correctAnswer: form.correctAnswer,
 difficulty: form.difficulty,
 }
 : q
 )
 );
 toast.success("Question updated successfully");
 } else {
 const newQ: QuizQuestion = {
 id: "Q" + String(questions.length + 1).padStart(3, "0"),
 domain: form.domain,
 question: form.question,
 type: form.type,
 options: form.type === "true-false" ? ["True", "False"] : form.options,
 correctAnswer: form.correctAnswer,
 difficulty: form.difficulty,
 created: new Date().toISOString().slice(0, 10),
 };
 setQuestions((prev) => [...prev, newQ]);
 toast.success("Question added to question bank");
 }

 resetForm();
 setShowForm(false);
 setEditId(null);
 };

 const deleteQuestion = (q: QuizQuestion) => {
 setQuestions((prev) => prev.filter((x) => x.id !== q.id));
 toast.success(`Question removed from bank`);
 };

 return (
 <div className="flex-1 overflow-y-auto">
 <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6">
 <h1 className="text-base font-bold text-cyber-text">Quiz Questions</h1>
 <span className="text-xs text-cyber-muted">{questions.length} questions</span>
 </header>

 <div className="p-6">
 <div className="flex items-center gap-3 mb-5">
 <div className="relative flex-1 max-w-md">
 <svg className="w-4 h-4 text-cyber-muted absolute left-3 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
 <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
 </svg>
 <input
 type="text"
 value={search}
 onChange={(e) => setSearch(e.target.value)}
 placeholder="Search questions..."
 className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text placeholder:text-cyber-muted/40 focus:outline-none focus:border-cyber-purple/50 transition-all"
 />
 </div>
 <select
 value={filterDomain}
 onChange={(e) => setFilterDomain(e.target.value)}
 className="px-3 py-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50 transition-all"
 >
 <option value="">All Domains</option>
 {domains.map((d) => (<option key={d} value={d}>{d}</option>))}
 </select>
 <button
 onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }}
 className="px-4 py-2.5 rounded-lg bg-cyber-purple text-white text-sm font-semibold hover:bg-cyber-purple/90 transition-all flex items-center gap-2"
 >
 <span>{showForm ? "Cancel" : "+ Add Question"}</span>
 </button>
 </div>

 {showForm && (
 <div className="mb-6 border border-cyber-border rounded-xl bg-cyber-surface/30 p-6 animate-fade-in">
 <h2 className="text-sm font-semibold text-cyber-text mb-4">
 {editId ? "Edit Question" : "Add New Question"}
 </h2>
 {formError && (
 <div className="mb-4 px-4 py-3 rounded-lg bg-cyber-red text-white text-sm">
 {formError}
 </div>
 )}
 <form onSubmit={handleSubmit} className="space-y-4">
 <div>
 <label className="block text-xs text-cyber-muted mb-1">Question</label>
 <textarea
 value={form.question}
 onChange={(e) => setForm({ ...form, question: e.target.value })}
 placeholder="Enter the question text..."
 className="w-full px-4 py-3 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text placeholder:text-cyber-muted/40 focus:outline-none focus:border-cyber-purple/50 transition-all resize-none"
 rows={2}
 />
 </div>
 <div className="grid grid-cols-2 gap-4">
 <div>
 <label className="block text-xs text-cyber-muted mb-1">Domain</label>
 <select value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50 transition-all">
 {domains.map((d) => (<option key={d} value={d}>{d}</option>))}
 </select>
 </div>
 <div>
 <label className="block text-xs text-cyber-muted mb-1">Type</label>
 <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as QuizQuestion["type"] })} className="w-full px-3 py-2.5 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50 transition-all">
 {types.map((t) => (<option key={t} value={t}>{t}</option>))}
 </select>
 </div>
 </div>
 {form.type !== "true-false" && (
 <div>
 <label className="block text-xs text-cyber-muted mb-1">Options</label>
 <div className="grid grid-cols-2 gap-2">
 {form.options.map((opt, i) => (
 <input key={i} type="text" value={opt} onChange={(e) => { const n = [...form.options]; n[i] = e.target.value; setForm({ ...form, options: n }); }} placeholder={`Option ${i + 1}`} className="w-full px-3 py-2 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text placeholder:text-cyber-muted/40 focus:outline-none focus:border-cyber-purple/50 transition-all" />
 ))}
 </div>
 </div>
 )}
 <div className="grid grid-cols-2 gap-4">
 <div>
 <label className="block text-xs text-cyber-muted mb-1">Correct Answer</label>
 <input type="text" value={form.correctAnswer} onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })} placeholder="Correct answer text..." className="w-full px-3 py-2 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text placeholder:text-cyber-muted/40 focus:outline-none focus:border-cyber-purple/50 transition-all" />
 </div>
 <div>
 <label className="block text-xs text-cyber-muted mb-1">Difficulty</label>
 <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as QuizQuestion["difficulty"] })} className="w-full px-3 py-2 rounded-lg bg-cyber-dark border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50 transition-all">
 <option value="easy">Easy</option>
 <option value="medium">Medium</option>
 <option value="hard">Hard</option>
 </select>
 </div>
 </div>
 <button type="submit" className="w-full py-3 rounded-lg bg-cyber-purple text-white font-semibold text-sm hover:bg-cyber-purple/90 transition-all">
 {editId ? "Update Question" : "Add to Question Bank"}
 </button>
 </form>
 </div>
 )}

 <div className="border border-cyber-border rounded-xl overflow-hidden">
 <table className="w-full">
 <thead>
 <tr className="bg-cyber-darker border-b border-cyber-border">
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-16">ID</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Question</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-36">Domain</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-24">Type</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-24">Difficulty</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-28">Created</th>
 <th className="text-right text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-28">Actions</th>
 </tr>
 </thead>
 <tbody>
 {filtered.map((q) => (
 <tr key={q.id} className="border-b border-cyber-border hover:bg-cyber-surface/50 transition-colors">
 <td className="px-4 py-3.5 text-xs font-mono text-cyber-muted">{q.id}</td>
 <td className="px-4 py-3.5">
 <p className="text-sm text-cyber-text">{q.question}</p>
 <p className="text-xs text-cyber-muted mt-0.5">
 Options: {q.options.join(", ")}
 </p>
 </td>
 <td className="px-4 py-3.5">
 <span className={"inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border " + (domainColors[q.domain] || domainColors["Reconnaissance"])}>
 {q.domain}
 </span>
 </td>
 <td className="px-4 py-3.5 text-xs text-cyber-muted font-mono">{q.type}</td>
 <td className="px-4 py-3.5">
 <span className={`text-xs font-bold ${diffColors[q.difficulty]} uppercase`}>{q.difficulty}</span>
 </td>
 <td className="px-4 py-3.5 text-xs text-cyber-muted">{q.created}</td>
 <td className="px-4 py-3.5 text-right">
 <div className="flex items-center justify-end gap-2">
 <button
 onClick={() => openEdit(q)}
 className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-blue border border-cyber-blue/20 hover:bg-cyber-blue/5 transition-all"
 >
 Edit
 </button>
 <button
 onClick={() => deleteQuestion(q)}
 className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-red/70 hover:text-cyber-red border border-transparent hover:border-cyber-red/20 transition-all"
 >
 Delete
 </button>
 </div>
 </td>
 </tr>
 ))}
 {filtered.length === 0 && (
 <tr>
 <td colSpan={7} className="text-center py-12 text-cyber-muted">No questions found</td>
 </tr>
 )}
 </tbody>
 </table>
 </div>
 </div>
 </div>
 );
}

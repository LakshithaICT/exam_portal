"use client";

import { useState, useRef } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import toast from "react-hot-toast";

export default function BulkImport() {
 const { state, bulkAddQuestions } = useAdminStore();
 const fileRef = useRef<HTMLInputElement>(null);
 const [importMode, setImportMode] = useState<"csv" | "json" | "">("");
 const [jsonText, setJsonText] = useState("");
 const [preview, setPreview] = useState<any[] | null>(null);

 const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (!file) return;
 const reader = new FileReader();
 reader.onload = (ev) => {
 const text = ev.target?.result as string;
 if (file.name.endsWith(".json")) {
 try {
 const data = JSON.parse(text);
 const questions = Array.isArray(data) ? data : data.questions || [];
 if (questions.length === 0) { toast.error("No questions found in file"); return; }
 setPreview(questions);
 setJsonText(text);
 setImportMode("json");
 toast.success(`${questions.length} questions parsed`);
 } catch { toast.error("Invalid JSON format"); }
 } else if (file.name.endsWith(".csv")) {
 try {
 const lines = text.split("\n").filter((l) => l.trim());
 const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
 const required = ["question", "domain", "type", "options", "answer"];
 const missing = required.filter((r) => !headers.includes(r));
 if (missing.length > 0) { toast.error(`Missing columns: ${missing.join(", ")}`); return; }
 const questions = lines.slice(1).map((line, idx) => {
 const vals = line.split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
 const obj: any = {};
 headers.forEach((h, i) => { obj[h] = vals[i]; });
 const q = {
 id: "Q" + String(state.quizQuestions.length + idx + 1).padStart(3, "0"),
 domain: obj.domain || "General",
 question: obj.question,
 type: (obj.type === "true-false" || obj.type === "multiple-answer" ? obj.type : "multiple-choice") as any,
 options: obj.options ? obj.options.split(";").map((o: string) => o.trim()) : ["True", "False"],
 correctAnswer: obj.answer || "",
 difficulty: (obj.difficulty || "medium") as any,
 created: new Date().toISOString().split("T")[0],
 tags: obj.tags ? obj.tags.split(";").map((t: string) => t.trim()) : undefined,
 };
 return q;
 });
 setPreview(questions);
 setImportMode("csv");
 toast.success(`${questions.length} questions parsed from CSV`);
 } catch { toast.error("Error parsing CSV"); }
 } else {
 toast.error("Please upload a .csv or .json file");
 }
 };
 reader.readAsText(file);
 };

 const handleImport = () => {
 if (!preview || preview.length === 0) { toast.error("No questions to import"); return; }
 bulkAddQuestions(preview);
 setPreview(null);
 setImportMode("");
 setJsonText("");
 if (fileRef.current) fileRef.current.value = "";
 };

 const exportQuestions = () => {
 const questions = state.quizQuestions;
 const header = "id,domain,question,type,options,answer,difficulty,tags";
 const rows = questions.map((q) =>
 `${q.id},"${q.domain}","${q.question.replace(/"/g, '""')}",${q.type},"${q.options.join(";")}","${Array.isArray(q.correctAnswer) ? q.correctAnswer.join(";") : q.correctAnswer}",${q.difficulty},"${q.tags?.join(";") || ""}"`
 );
 const blob = new Blob([header + "\n" + rows.join("\n")], { type: "text/csv" });
 const url = URL.createObjectURL(blob);
 const a = document.createElement("a"); a.href = url; a.download = "questions-export.csv"; a.click();
 URL.revokeObjectURL(url);
 toast.success("Questions exported");
 };

 const exportJson = () => {
 const blob = new Blob([JSON.stringify(state.quizQuestions, null, 2)], { type: "application/json" });
 const url = URL.createObjectURL(blob);
 const a = document.createElement("a"); a.href = url; a.download = "questions-export.json"; a.click();
 URL.revokeObjectURL(url);
 toast.success("Questions exported as JSON");
 };

 return (
 <>
 <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
 <h1 className="text-base font-bold text-cyber-text">Bulk Question Import / Export</h1>
 <div className="flex items-center gap-2">
 <button onClick={exportQuestions} className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-blue border border-cyber-blue/30 hover:bg-cyber-blue/5 transition-all">Export CSV</button>
 <button onClick={exportJson} className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-purple border border-cyber-purple/30 hover:bg-cyber-purple/5 transition-all">Export JSON</button>
 </div>
 </header>

 <div className="p-6">
 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-6">
 <h2 className="text-sm font-bold text-cyber-text mb-2">Import Questions</h2>
 <p className="text-xs text-cyber-muted mb-4">Upload a CSV or JSON file with question data.</p>

 <div className="border-2 border-dashed border-cyber-border rounded-xl p-8 text-center hover:border-cyber-purple/50 transition-all mb-4">
 <svg className="w-10 h-10 mx-auto text-cyber-muted mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
 <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
 </svg>
 <p className="text-sm text-cyber-muted mb-1">Drop a CSV or JSON file here</p>
 <p className="text-xs text-cyber-muted/60 mb-4">or click to browse</p>
 <input ref={fileRef} type="file" accept=".csv,.json" onChange={handleFileUpload} className="hidden" id="file-upload" />
 <label htmlFor="file-upload" className="px-4 py-2 rounded-lg text-sm font-medium text-cyber-purple border border-cyber-purple/30 hover:bg-cyber-purple/5 cursor-pointer transition-all inline-block">Choose File</label>
 </div>

 <div className="text-xs text-cyber-muted bg-cyber-darker/50 rounded-lg p-3 space-y-1">
 <p className="font-semibold text-cyber-text mb-1">CSV Format Requirements:</p>
 <code className="block text-[10px] text-cyber-muted">question,domain,type,options,answer,difficulty,tags</code>
 <code className="block text-[10px] text-cyber-muted">"What is XSS?",Web Security,multiple-choice,"SQLi;XSS;CSRF;SSRF",XSS,medium,</code>
 <p className="mt-2 text-cyber-text">JSON Format:</p>
 <code className="block text-[10px] text-cyber-muted">{'[{question,domain,type,options,correctAnswer,difficulty}]'}</code>
 </div>
 </div>

 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-6">
 <h2 className="text-sm font-bold text-cyber-text mb-2">Current Question Bank</h2>
 <p className="text-xs text-cyber-muted mb-4">{state.quizQuestions.length} questions currently in the bank.</p>

 <div className="space-y-1 max-h-64 overflow-y-auto">
 {state.quizQuestions.map((q) => (
 <div key={q.id} className="flex items-center gap-2 py-1.5 px-2 rounded hover:bg-cyber-surface text-xs">
 <span className="font-mono text-cyber-muted w-12">{q.id}</span>
 <span className="text-cyber-text flex-1 truncate">{q.question.substring(0, 50)}</span>
 <span className="text-cyber-muted">{q.domain}</span>
 </div>
 ))}
 </div>
 </div>
 </div>

 {preview && preview.length > 0 && (
 <div className="mt-6 bg-cyber-surface/50 border border-cyber-border rounded-xl p-5 animate-fade-in">
 <div className="flex items-center justify-between mb-4">
 <h3 className="text-sm font-semibold text-cyber-text">Preview: {preview.length} questions</h3>
 <div className="flex gap-2">
 <button onClick={() => { setPreview(null); setImportMode(""); if (fileRef.current) fileRef.current.value = ""; }} className="px-3 py-1.5 rounded-lg text-xs text-cyber-muted border border-cyber-border hover:text-cyber-text transition-all">Cancel</button>
 <button onClick={handleImport} className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-cyber-purple hover:bg-cyber-purple/90 transition-all">Import {preview.length} Questions</button>
 </div>
 </div>
 <div className="border border-cyber-border rounded-lg overflow-hidden max-h-80 overflow-y-auto">
 <table className="w-full">
 <thead>
 <tr className="bg-cyber-darker">
 <th className="text-left text-[10px] text-cyber-muted font-semibold uppercase px-3 py-2">#</th>
 <th className="text-left text-[10px] text-cyber-muted font-semibold uppercase px-3 py-2">Question</th>
 <th className="text-left text-[10px] text-cyber-muted font-semibold uppercase px-3 py-2">Domain</th>
 <th className="text-left text-[10px] text-cyber-muted font-semibold uppercase px-3 py-2">Type</th>
 <th className="text-left text-[10px] text-cyber-muted font-semibold uppercase px-3 py-2">Difficulty</th>
 </tr>
 </thead>
 <tbody>
 {preview.map((q, i) => (
 <tr key={i} className="border-t border-cyber-border hover:bg-cyber-surface/50">
 <td className="px-3 py-2 text-[10px] font-mono text-cyber-muted">{i + 1}</td>
 <td className="px-3 py-2 text-xs text-cyber-text">{q.question?.substring(0, 60)}</td>
 <td className="px-3 py-2 text-[10px] text-cyber-muted">{q.domain}</td>
 <td className="px-3 py-2 text-[10px] text-cyber-muted">{q.type}</td>
 <td className="px-3 py-2 text-[10px] text-cyber-muted">{q.difficulty || "medium"}</td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 )}
 </div>
 </>
 );
}

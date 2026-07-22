"use client";

interface Props {
 open: boolean;
 title: string;
 message: string;
 confirmLabel?: string;
 danger?: boolean;
 onConfirm: () => void;
 onCancel: () => void;
}

export default function ConfirmModal({ open, title, message, confirmLabel = "Confirm", danger, onConfirm, onCancel }: Props) {
 if (!open) return null;
 return (
 <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 " onClick={onCancel}>
 <div className="bg-cyber-surface border border-cyber-border rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
 <div className="flex items-center gap-3 mb-3">
 <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${danger ? "bg-cyber-red/10" : "bg-cyber-purple/10"}`}>
 {danger ? (
 <svg className="w-4 h-4 text-cyber-red" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
 ) : (
 <svg className="w-4 h-4 text-cyber-purple" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
 )}
 </div>
 <h3 className="text-sm font-bold text-cyber-text">{title}</h3>
 </div>
 <p className="text-sm text-cyber-muted mb-6">{message}</p>
 <div className="flex justify-end gap-3">
 <button onClick={onCancel} className="px-4 py-2 rounded-lg border border-cyber-border text-sm text-cyber-text hover:bg-cyber-surface transition-all">Cancel</button>
 <button onClick={onConfirm} className={`px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all ${danger ? "bg-cyber-red hover:bg-cyber-red/90" : "bg-cyber-purple hover:bg-cyber-purple/90"}`}>{confirmLabel}</button>
 </div>
 </div>
 </div>
 );
}

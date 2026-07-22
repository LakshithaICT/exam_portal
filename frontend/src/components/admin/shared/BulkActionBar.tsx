"use client";

interface Props {
 selectedCount: number;
 onClear: () => void;
 actions: { label: string; onClick: () => void; variant?: "danger" | "warning" | "primary" }[];
}

export default function BulkActionBar({ selectedCount, onClear, actions }: Props) {
 if (selectedCount === 0) return null;
 return (
 <div className="flex flex-wrap items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 rounded-lg bg-cyber-blue/5 border border-cyber-blue/20 animate-fade-in">
 <span className="text-sm text-cyber-blue font-semibold">{selectedCount} selected</span>
 <span className="w-px h-4 bg-cyber-blue/20" />
 {actions.map((action) => {
 const colors = action.variant === "danger" ? "text-cyber-red border-cyber-red/30 hover:bg-cyber-red/5" :
 action.variant === "warning" ? "text-yellow-500 border-yellow-500/30 hover:bg-yellow-500/5" :
 "text-cyber-purple border-cyber-purple/30 hover:bg-cyber-purple/5";
 return (
 <button key={action.label} onClick={action.onClick} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${colors}`}>
 {action.label}
 </button>
 );
 })}
 <span className="hidden sm:block flex-1" />
 <button onClick={onClear} className="ml-auto text-xs text-cyber-muted hover:text-cyber-text transition-all">Clear selection</button>
 </div>
 );
}

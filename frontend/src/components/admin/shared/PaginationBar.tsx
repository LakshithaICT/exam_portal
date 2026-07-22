"use client";

interface Props {
 currentPage: number;
 totalPages: number;
 onPageChange: (page: number) => void;
 totalItems: number;
 pageSize: number;
}

export default function PaginationBar({ currentPage, totalPages, onPageChange, totalItems, pageSize }: Props) {
 const start = (currentPage - 1) * pageSize + 1;
 const end = Math.min(currentPage * pageSize, totalItems);

 return (
 <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-4 py-3 border-t border-cyber-border">
 <span className="text-xs text-cyber-muted">
 Showing <span className="font-mono text-cyber-text">{start}-{end}</span> of <span className="font-mono text-cyber-text">{totalItems}</span>
 </span>
 <div className="flex items-center gap-1 self-end sm:self-auto">
 <button
 onClick={() => onPageChange(1)}
 disabled={currentPage <= 1}
 className="px-2 py-1.5 rounded text-xs font-mono text-cyber-muted hover:text-cyber-text hover:bg-cyber-surface disabled:opacity-30 disabled:cursor-not-allowed transition-all"
 >
 &laquo;
 </button>
 <button
 onClick={() => onPageChange(currentPage - 1)}
 disabled={currentPage <= 1}
 className="px-2 py-1.5 rounded text-xs font-mono text-cyber-muted hover:text-cyber-text hover:bg-cyber-surface disabled:opacity-30 disabled:cursor-not-allowed transition-all"
 >
 &lsaquo;
 </button>
 {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
 let pageNum: number;
 if (totalPages <= 5) {
 pageNum = i + 1;
 } else if (currentPage <= 3) {
 pageNum = i + 1;
 } else if (currentPage >= totalPages - 2) {
 pageNum = totalPages - 4 + i;
 } else {
 pageNum = currentPage - 2 + i;
 }
 return (
 <button
 key={pageNum}
 onClick={() => onPageChange(pageNum)}
 className={`w-7 h-7 rounded text-xs font-mono transition-all ${
 pageNum === currentPage
 ? "bg-cyber-purple text-white"
 : "text-cyber-muted hover:text-cyber-text hover:bg-cyber-surface"
 }`}
 >
 {pageNum}
 </button>
 );
 })}
 <button
 onClick={() => onPageChange(currentPage + 1)}
 disabled={currentPage >= totalPages}
 className="px-2 py-1.5 rounded text-xs font-mono text-cyber-muted hover:text-cyber-text hover:bg-cyber-surface disabled:opacity-30 disabled:cursor-not-allowed transition-all"
 >
 &rsaquo;
 </button>
 <button
 onClick={() => onPageChange(totalPages)}
 disabled={currentPage >= totalPages}
 className="px-2 py-1.5 rounded text-xs font-mono text-cyber-muted hover:text-cyber-text hover:bg-cyber-surface disabled:opacity-30 disabled:cursor-not-allowed transition-all"
 >
 &raquo;
 </button>
 </div>
 </div>
 );
}

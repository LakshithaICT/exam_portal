"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAdminStore } from "@/lib/AdminStore";

const navItems = [
 { href: "/admin", label: "Dashboard", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
 { href: "/admin/students", label: "Students", icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" },
 { href: "/admin/questions", label: "Question Bank", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
 { href: "/admin/schedules", label: "Schedule Exam", icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" },
 { href: "/admin/sessions", label: "Exam Sessions", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" },
 { href: "/admin/templates", label: "Exam Templates", icon: "M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm0 8a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1v-2zm0 8a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1v-2z" },
  { href: "/admin/proctoring", label: "Live Proctoring", icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0zm-3-8a7 7 0 000 14 7 7 0 000-14z" },
  { href: "/proctor/dashboard", label: "Proctor View", icon: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" },
 { href: "/admin/answer-sheets", label: "Answer Sheets", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
 { href: "/admin/question-analytics", label: "Question Analytics", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
 { href: "/admin/bulk-import", label: "Bulk Import", icon: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" },
 { href: "/admin/certifications", label: "Certifications", icon: "M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" },
 { href: "/admin/analytics", label: "Analytics", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
 { href: "/admin/admin-users", label: "Admin Users", icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197" },
 { href: "/admin/audit-log", label: "Audit Log", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
 { href: "/admin/time-policies", label: "Time Policies", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
 { href: "/admin/settings", label: "Settings", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" },
];

export default function AdminSidebar() {
 const pathname = usePathname();
 const router = useRouter();
 const { logout, state } = useAdminStore();
 const [isOpen, setIsOpen] = useState(false);

 const activeCount = state.students.filter((s) => s.status === "active").length;
 const pendingSchedules = state.schedules.filter((s) => s.status === "scheduled").length;
 const undismissedFlags = state.proctorFlags.filter((f) => !f.dismissed).length;

 return (
 <>
 <button
   type="button"
   aria-label="Open navigation"
   aria-expanded={isOpen}
   onClick={() => setIsOpen(true)}
   className="fixed left-4 top-3 z-40 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-cyber-border bg-cyber-surface text-cyber-text shadow-md md:hidden"
 >
   <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
 </button>
 {isOpen && <button type="button" aria-label="Close navigation" onClick={() => setIsOpen(false)} className="fixed inset-0 z-40 bg-black/55 md:hidden" />}
 <aside className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] -translate-x-full bg-cyber-darker border-r border-cyber-border flex flex-col transition-transform duration-200 md:sticky md:top-0 md:z-auto md:h-screen md:w-60 md:max-w-none md:translate-x-0 ${isOpen ? "translate-x-0" : ""}`}>
  <button type="button" aria-label="Close navigation" onClick={() => setIsOpen(false)} className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-md text-cyber-muted hover:bg-cyber-surface md:hidden">
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg>
  </button>
  <div className="h-14 flex items-center gap-3 px-5 border-b border-cyber-border">
    <div className="w-7 h-7 rounded-md bg-cyber-purple flex items-center justify-center">
      <span className="text-white font-bold text-[10px]">VH</span>
    </div>
    <div>
      <span className="text-sm font-bold text-cyber-text">Admin</span>
    </div>
  </div>

  <div className="px-4 py-3 border-b border-cyber-border flex items-center gap-3">
    <div className="w-8 h-8 rounded-full bg-cyber-purple flex items-center justify-center">
      <span className="text-white text-xs font-bold">A</span>
    </div>
 <div className="flex-1 min-w-0">
 <p className="text-[10px] text-cyber-muted font-mono">{state.user?.name || "Admin"}</p>
 </div>
 </div>

 <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
 {navItems.map((item) => {
 const isActive = pathname === item.href;
 const isSchedules = item.href === "/admin/schedules";
 const isProctoring = item.href === "/admin/proctoring";
 return (
 <Link
 key={item.href}
 href={item.href}
 onClick={() => setIsOpen(false)}
  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
    isActive
      ? "bg-cyber-purple text-white"
      : "text-cyber-muted hover:text-cyber-text hover:bg-cyber-surface"
  }`}
 >
 <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
 <path d={item.icon} />
 </svg>
 <span className="flex-1 truncate">{item.label}</span>
  {isSchedules && pendingSchedules > 0 && (
    <span className="px-1.5 py-0.5 rounded-full bg-cyber-purple text-white text-[10px] font-bold">{pendingSchedules}</span>
  )}
  {isProctoring && undismissedFlags > 0 && (
    <span className="px-1.5 py-0.5 rounded-full bg-cyber-red text-white text-[10px] font-bold animate-pulse">{undismissedFlags}</span>
  )}
 </Link>
 );
 })}
 </nav>

 <div className="p-3 border-t border-cyber-border">
 <button
 onClick={() => { logout(); router.push("/"); }}
  className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-cyber-muted hover:text-cyber-red hover:bg-cyber-red/10 transition-all"
 >
 <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
 <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
 </svg>
 Sign Out
 </button>
 </div>
 </aside>
 </>
 );
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdminStore } from "@/lib/AdminStore";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminLayout({
 children,
}: {
 children: React.ReactNode;
}) {
 const router = useRouter();
 const { state } = useAdminStore();

 useEffect(() => {
 if (!state.user) {
 router.push("/login?admin=true");
 }
 }, [state.user, router]);

 if (!state.user) {
 return (
 <div className="min-h-screen bg-cyber-dark flex items-center justify-center">
 <div className="flex items-center gap-3 text-cyber-purple">
 <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
 </svg>
 Verifying credentials...
 </div>
 </div>
 );
 }

 return (
 <div className="admin-shell min-h-screen bg-cyber-dark flex">
 <AdminSidebar />
 <div className="flex-1 flex flex-col min-w-0 min-h-screen md:max-h-screen overflow-y-auto">
 {children}
 </div>
 </div>
 );
}

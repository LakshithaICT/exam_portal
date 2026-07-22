"use client";

import { useState } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import ConfirmModal from "@/components/admin/shared/ConfirmModal";
import toast from "react-hot-toast";

const roleColors: Record<string, string> = {
 "super-admin": "text-cyber-red border-cyber-red/30 bg-cyber-red/5",
 proctor: "text-cyber-blue border-cyber-blue/30 bg-cyber-blue/5",
 "content-editor": "text-cyber-purple border-cyber-purple/30 bg-cyber-purple/5",
 "read-only": "text-cyber-muted border-cyber-border bg-cyber-surface/30",
};

const roleDescriptions: Record<string, string> = {
 "super-admin": "Full access to all features",
 proctor: "Can monitor sessions and view data",
 "content-editor": "Can manage questions and content",
 "read-only": "View-only access",
};

export default function AdminUsers() {
 const { state, addAdminUser, updateAdminUser, deleteAdminUser } = useAdminStore();
 const { adminUsers } = state;

 const [showForm, setShowForm] = useState(false);
 const [editId, setEditId] = useState<string | null>(null);
 const [deleteId, setDeleteId] = useState<string | null>(null);
 const [form, setForm] = useState({
 username: "", password: "", name: "", role: "read-only" as "super-admin" | "proctor" | "content-editor" | "read-only",
 permissions: [] as string[],
 });

 const allPermissions = ["read", "write", "delete", "manage-users", "manage-questions", "manage-certifications", "manage-settings", "proctor"];

 const rolePermissions: Record<string, string[]> = {
 "super-admin": ["read", "write", "delete", "manage-users", "manage-questions", "manage-certifications", "manage-settings", "proctor"],
 proctor: ["read", "proctor"],
 "content-editor": ["read", "write", "manage-questions"],
 "read-only": ["read"],
 };

 const resetForm = () => {
 setForm({ username: "", password: "", name: "", role: "read-only", permissions: [] });
 setEditId(null);
 setShowForm(false);
 };

 const openEdit = (u: typeof adminUsers[0]) => {
 setForm({ username: u.username, password: "", name: u.name, role: u.role, permissions: [...u.permissions] });
 setEditId(u.id);
 setShowForm(true);
 };

 const handleRoleChange = (role: typeof form.role) => {
 setForm({ ...form, role, permissions: rolePermissions[role] || [] });
 };

 const togglePermission = (perm: string) => {
 setForm({ ...form, permissions: form.permissions.includes(perm) ? form.permissions.filter((p) => p !== perm) : [...form.permissions, perm] });
 };

 const handleSave = () => {
 if (!form.username.trim() || !form.name.trim()) { toast.error("Username and name are required"); return; }
 if (!editId && !form.password.trim()) { toast.error("Password is required for new users"); return; }
 if (!editId && adminUsers.find((u) => u.username === form.username)) { toast.error("Username already exists"); return; }

  const now = new Date().toISOString().split("T")[0];
  if (editId) {
  const changes: any = { username: form.username, name: form.name, role: form.role, permissions: form.permissions };
  if (form.password.trim()) changes.password = form.password;
  updateAdminUser(editId, changes);
  } else {
  addAdminUser({ id: "", username: form.username, password: form.password, name: form.name, role: form.role, permissions: form.permissions, lastLogin: null, createdAt: now });
  }
 resetForm();
 };

 return (
 <>
 <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
 <h1 className="text-base font-bold text-cyber-text">Admin Users</h1>
 <button onClick={() => { resetForm(); setShowForm(true); }}
 className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyber-purple border border-cyber-purple/30 hover:bg-cyber-purple/5 transition-all">+ New User</button>
 </header>

 <div className="p-6 space-y-6">
 {showForm && (
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5 space-y-4 animate-fade-in">
 <h3 className="text-sm font-semibold text-cyber-text">{editId ? "Edit" : "New"} Admin User</h3>
 <div className="grid grid-cols-2 gap-4">
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Username</label>
 <input type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">{editId ? "New Password (leave blank to keep)" : "Password"}</label>
 <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Display Name</label>
 <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Role</label>
 <select value={form.role} onChange={(e) => handleRoleChange(e.target.value as any)}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50">
 <option value="super-admin">Super Admin</option>
 <option value="proctor">Proctor</option>
 <option value="content-editor">Content Editor</option>
 <option value="read-only">Read Only</option>
 </select>
 <p className="text-[10px] text-cyber-muted mt-1">{roleDescriptions[form.role]}</p>
 </div>
 <div className="col-span-2">
 <label className="text-xs text-cyber-muted mb-1 block">Permissions</label>
 <div className="flex flex-wrap gap-2">
 {allPermissions.map((perm) => (
 <label key={perm} className="flex items-center gap-1.5 text-xs text-cyber-text cursor-pointer px-2 py-1 rounded bg-cyber-surface border border-cyber-border">
 <input type="checkbox" checked={form.permissions.includes(perm)} onChange={() => togglePermission(perm)} className="accent-cyber-purple" />
 {perm}
 </label>
 ))}
 </div>
 </div>
 </div>
 <div className="flex justify-end gap-3">
 <button onClick={resetForm} className="px-4 py-2 rounded-lg border border-cyber-border text-sm text-cyber-text hover:bg-cyber-surface transition-all">Cancel</button>
 <button onClick={handleSave} className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-cyber-purple hover:bg-cyber-purple/90 transition-all">{editId ? "Update" : "Create"} User</button>
 </div>
 </div>
 )}

 <div className="border border-cyber-border rounded-xl overflow-hidden">
 <table className="w-full">
 <thead>
 <tr className="bg-cyber-darker border-b border-cyber-border">
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Name</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Username</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-28">Role</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3">Permissions</th>
 <th className="text-left text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-28">Last Login</th>
 <th className="text-right text-xs text-cyber-muted font-semibold uppercase px-4 py-3 w-24">Actions</th>
 </tr>
 </thead>
 <tbody>
 {adminUsers.map((u) => (
 <tr key={u.id} className="border-b border-cyber-border hover:bg-cyber-surface/50 transition-colors">
 <td className="px-4 py-3.5">
 <div className="flex items-center gap-3">
 <div className="w-7 h-7 rounded-lg bg-cyber-purple/20 flex items-center justify-center border border-cyber-purple/20">
 <span className="text-cyber-purple text-[10px] font-bold">{u.name.charAt(0)}</span>
 </div>
 <p className="text-sm font-semibold text-cyber-text">{u.name}</p>
 </div>
 </td>
 <td className="px-4 py-3.5 text-sm font-mono text-cyber-muted">{u.username}</td>
 <td className="px-4 py-3.5">
 <span className={"inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border " + (roleColors[u.role] || "")}>{u.role}</span>
 </td>
 <td className="px-4 py-3.5">
 <div className="flex flex-wrap gap-1">
 {u.permissions.map((p) => (
 <span key={p} className="px-1.5 py-0.5 rounded text-[10px] bg-cyber-surface text-cyber-muted border border-cyber-border">{p}</span>
 ))}
 </div>
 </td>
 <td className="px-4 py-3.5 text-xs text-cyber-muted font-mono">{u.lastLogin || "Never"}</td>
 <td className="px-4 py-3.5 text-right">
 <div className="flex items-center justify-end gap-2">
 <button onClick={() => openEdit(u)} className="px-2.5 py-1 rounded text-[10px] font-medium text-cyber-blue border border-cyber-blue/30 hover:bg-cyber-blue/5 transition-all">Edit</button>
 <button onClick={() => setDeleteId(u.id)} className="px-2.5 py-1 rounded text-[10px] font-medium text-cyber-red border border-cyber-red/30 hover:bg-cyber-red/5 transition-all">Remove</button>
 </div>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>

 <ConfirmModal open={!!deleteId} title="Remove Admin User" message="This will permanently remove this admin user account." danger confirmLabel="Remove"
 onConfirm={() => { if (deleteId) { deleteAdminUser(deleteId); setDeleteId(null); } }} onCancel={() => setDeleteId(null)} />
 </>
 );
}

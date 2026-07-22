"use client";

import { useState } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import ConfirmModal from "@/components/admin/shared/ConfirmModal";

export default function SystemSettings() {
 const { state, updateSystemSettings } = useAdminStore();
 const { systemSettings } = state;

 const [confirmReset, setConfirmReset] = useState(false);
 const [saved, setSaved] = useState(false);

 const toggleSetting = (key: keyof typeof systemSettings, value?: any) => {
 if (value !== undefined) {
 updateSystemSettings({ [key]: value });
 } else {
 updateSystemSettings({ [key]: !systemSettings[key] });
 }
 setSaved(true);
 setTimeout(() => setSaved(false), 2000);
 };

 return (
 <>
 <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
 <h1 className="text-base font-bold text-cyber-text">System Settings</h1>
 <div className="flex items-center gap-3">
 {saved && <span className="text-xs text-cyber-purple animate-fade-in">Saved</span>}
 <span className={`text-xs ${systemSettings.maintenanceMode ? "text-cyber-red" : "text-cyber-purple"}`}>
 {systemSettings.maintenanceMode ? "MAINTENANCE MODE" : "System Online"}
 </span>
 </div>
 </header>

 <div className="p-6 space-y-6">
 <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
 <h2 className="text-sm font-bold text-cyber-text mb-4">General</h2>
 <div className="space-y-4">
 <div className="flex items-center justify-between">
 <div>
 <p className="text-sm text-cyber-text">Allow Registration</p>
 <p className="text-xs text-cyber-muted">Let new students create accounts</p>
 </div>
 <button type="button" onClick={() => toggleSetting("allowRegistration")} aria-pressed={systemSettings.allowRegistration}
 className={`relative w-11 h-6 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyber-purple/70 ${systemSettings.allowRegistration ? "bg-cyber-purple" : "bg-cyber-surface border border-cyber-border"}`}>
 <span className={`absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${systemSettings.allowRegistration ? "translate-x-5" : "translate-x-0"}`} />
 </button>
 </div>

 <div className="flex items-center justify-between">
 <div>
 <p className="text-sm text-cyber-text">Maintenance Mode</p>
 <p className="text-xs text-cyber-muted">Disable all user-facing features</p>
 </div>
 <button type="button" onClick={() => toggleSetting("maintenanceMode")} aria-pressed={systemSettings.maintenanceMode}
 className={`relative w-11 h-6 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyber-red/70 ${systemSettings.maintenanceMode ? "bg-cyber-red" : "bg-cyber-surface border border-cyber-border"}`}>
 <span className={`absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${systemSettings.maintenanceMode ? "translate-x-5" : "translate-x-0"}`} />
 </button>
 </div>

 <div className="flex items-center justify-between">
 <div>
 <p className="text-sm text-cyber-text">Email Notifications</p>
 <p className="text-xs text-cyber-muted">Send email alerts for exam events</p>
 </div>
 <button type="button" onClick={() => toggleSetting("emailNotifications")} aria-pressed={systemSettings.emailNotifications}
 className={`relative w-11 h-6 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyber-purple/70 ${systemSettings.emailNotifications ? "bg-cyber-purple" : "bg-cyber-surface border border-cyber-border"}`}>
 <span className={`absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${systemSettings.emailNotifications ? "translate-x-5" : "translate-x-0"}`} />
 </button>
 </div>
 </div>
 </div>

 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
 <h2 className="text-sm font-bold text-cyber-text mb-4">Exam Defaults</h2>
 <div className="space-y-4">
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Default Passing Score (%)</label>
 <input type="number" value={systemSettings.defaultPassingScore}
 onChange={(e) => toggleSetting("defaultPassingScore", parseInt(e.target.value) || 70)}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Session Timeout (minutes)</label>
 <input type="number" value={systemSettings.sessionTimeoutMinutes}
 onChange={(e) => toggleSetting("sessionTimeoutMinutes", parseInt(e.target.value) || 120)}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Max Login Attempts</label>
 <input type="number" value={systemSettings.maxLoginAttempts}
 onChange={(e) => toggleSetting("maxLoginAttempts", parseInt(e.target.value) || 5)}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 </div>
 </div>

 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
 <h2 className="text-sm font-bold text-cyber-text mb-4">Data Management</h2>
 <div className="space-y-4">
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Audit Log Retention (days)</label>
 <input type="number" value={systemSettings.auditLogRetentionDays}
 onChange={(e) => toggleSetting("auditLogRetentionDays", parseInt(e.target.value) || 365)}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50" />
 </div>
 <div>
 <label className="text-xs text-cyber-muted mb-1 block">Default Language</label>
 <select value={systemSettings.defaultLanguage}
 onChange={(e) => toggleSetting("defaultLanguage", e.target.value)}
 className="w-full px-3 py-2 rounded-lg bg-cyber-surface border border-cyber-border text-sm text-cyber-text focus:outline-none focus:border-cyber-purple/50">
 <option value="en">English</option>
 <option value="es">Spanish</option>
 <option value="fr">French</option>
 <option value="de">German</option>
 </select>
 </div>
 </div>
 </div>

 <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-5">
 <h2 className="text-sm font-bold text-cyber-text mb-4">System Status</h2>
 <div className="space-y-3 text-sm">
 <div className="flex justify-between py-2 border-b border-cyber-border">
 <span className="text-cyber-muted">Registration</span>
 <span className={systemSettings.allowRegistration ? "text-cyber-purple" : "text-cyber-red"}>{systemSettings.allowRegistration ? "Open" : "Closed"}</span>
 </div>
 <div className="flex justify-between py-2 border-b border-cyber-border">
 <span className="text-cyber-muted">Maintenance</span>
 <span className={systemSettings.maintenanceMode ? "text-cyber-red" : "text-cyber-purple"}>{systemSettings.maintenanceMode ? "Active" : "Inactive"}</span>
 </div>
 <div className="flex justify-between py-2 border-b border-cyber-border">
 <span className="text-cyber-muted">Notifications</span>
 <span className={systemSettings.emailNotifications ? "text-cyber-purple" : "text-cyber-muted"}>{systemSettings.emailNotifications ? "Enabled" : "Disabled"}</span>
 </div>
 <div className="flex justify-between py-2 border-b border-cyber-border">
 <span className="text-cyber-muted">Passing Score</span>
 <span className="text-cyber-text font-mono">{systemSettings.defaultPassingScore}%</span>
 </div>
 <div className="flex justify-between py-2 border-b border-cyber-border">
 <span className="text-cyber-muted">Session Timeout</span>
 <span className="text-cyber-text font-mono">{systemSettings.sessionTimeoutMinutes}m</span>
 </div>
 <div className="flex justify-between py-2">
 <span className="text-cyber-muted">Language</span>
 <span className="text-cyber-text">{systemSettings.defaultLanguage.toUpperCase()}</span>
 </div>
 </div>

 <div className="border-t border-cyber-border pt-4 mt-4">
 <button onClick={() => setConfirmReset(true)}
 className="px-4 py-2 rounded-lg text-sm font-medium text-cyber-red border border-cyber-red/30 hover:bg-cyber-red/5 transition-all w-full">
 Reset to Defaults
 </button>
 </div>
 </div>
 </div>
 </div>

 <ConfirmModal open={confirmReset} title="Reset Settings" message="This will reset all system settings to their default values." danger confirmLabel="Reset"
 onConfirm={() => { updateSystemSettings({ allowRegistration: true, maintenanceMode: false, defaultPassingScore: 70, sessionTimeoutMinutes: 120, maxLoginAttempts: 5, auditLogRetentionDays: 365, emailNotifications: true, defaultLanguage: "en" }); setConfirmReset(false); }}
 onCancel={() => setConfirmReset(false)} />
 </>
 );
}

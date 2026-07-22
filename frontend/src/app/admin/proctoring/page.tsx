"use client";

import { useState, useEffect, useMemo } from "react";
import { useAdminStore } from "@/lib/AdminStore";
import { api } from "@/lib/api";
import ConfirmModal from "@/components/admin/shared/ConfirmModal";
import toast from "react-hot-toast";

const severityColors: Record<string, string> = {
  low: "text-cyber-muted border-cyber-border bg-cyber-surface/30",
  medium: "text-yellow-500 border-yellow-500/30 bg-yellow-500/5",
  high: "text-cyber-red border-cyber-red/30 bg-cyber-red/5",
  critical: "text-cyber-red border-cyber-red/30 bg-cyber-red/10",
};

const flagTypeIcons: Record<string, string> = {
  "tab-switch": "M15 12a3 3 0 11-6 0 3 3 0 016 0zm-3-8a7 7 0 000 14 7 7 0 000-14z",
  "copy-paste": "M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z",
  "time-warning": "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  "suspicious-activity": "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.072 16.5c-.77.833.192 2.5 1.732 2.5z",
  "idle-timeout": "M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636",
  "suspicious-tab": "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.072 16.5c-.77.833.192 2.5 1.732 2.5z",
};

export default function Proctoring() {
  const { state, updateSession, dismissProctorFlag } = useAdminStore();
  const { sessions, pageSize } = state;

  const [liveFlags, setLiveFlags] = useState<any[]>([]);
  const [flagFilter, setFlagFilter] = useState("");
  const [dismissId, setDismissId] = useState<string | null>(null);
  const [terminateId, setTerminateId] = useState<string | null>(null);

  const activeSessions = useMemo(() => sessions.filter((s) => s.status === "in-progress"), [sessions]);

  const fetchFlags = async () => {
    try {
      const flags = await api.getProctorFlags();
      setLiveFlags(flags);
    } catch {
      setLiveFlags(state.proctorFlags);
    }
  };

  useEffect(() => {
    fetchFlags();
    const interval = setInterval(fetchFlags, 10000);
    return () => clearInterval(interval);
  }, []);

  const allFlags = liveFlags.length > 0 ? liveFlags : state.proctorFlags;

  const filteredFlags = useMemo(() => {
    let result = [...allFlags];
    if (flagFilter === "undismissed") result = result.filter((f) => !f.dismissed);
    else if (flagFilter === "high") result = result.filter((f) => f.severity === "high" || f.severity === "critical");
    return result;
  }, [allFlags, flagFilter]);

  const undismissedCount = allFlags.filter((f: any) => !f.dismissed).length;
  const criticalCount = allFlags.filter((f: any) => !f.dismissed && (f.severity === "high" || f.severity === "critical")).length;

  const handleDismiss = async (id: string) => {
    try {
      await api.dismissFlag(id);
      setLiveFlags((prev) =>
        prev.map((f: any) => (f.id === id ? { ...f, dismissed: true, dismissed_by: "admin" } : f))
      );
    } catch {
      dismissProctorFlag(id);
    }
    setDismissId(null);
  };

  return (
    <>
      <header className="h-14 border-b border-cyber-border bg-cyber-darker flex items-center justify-between px-6 flex-shrink-0">
        <h1 className="text-base font-bold text-cyber-text">Live Proctoring</h1>
        <div className="flex items-center gap-3">
          {undismissedCount > 0 && <span className="text-xs text-cyber-red animate-pulse">{undismissedCount} active flags</span>}
          <span className="text-xs text-cyber-muted">{activeSessions.length} active sessions</span>
        </div>
      </header>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-4 text-center">
            <div className="text-xl font-bold font-mono text-cyber-text">{sessions.length}</div>
            <div className="text-xs text-cyber-muted mt-1">Total Sessions</div>
          </div>
          <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-4 text-center">
            <div className="text-xl font-bold font-mono text-cyber-purple">{activeSessions.length}</div>
            <div className="text-xs text-cyber-muted mt-1">Active Now</div>
          </div>
          <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-4 text-center">
            <div className="text-xl font-bold font-mono text-cyber-red">{undismissedCount}</div>
            <div className="text-xs text-cyber-muted mt-1">Active Flags</div>
          </div>
          <div className="bg-cyber-surface/50 border border-cyber-border rounded-xl p-4 text-center">
            <div className="text-xl font-bold font-mono text-cyber-red">{criticalCount}</div>
            <div className="text-xs text-cyber-muted mt-1">Critical Flags</div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="border border-cyber-border rounded-xl overflow-hidden">
            <div className="bg-cyber-darker px-4 py-3 border-b border-cyber-border flex items-center justify-between">
              <h2 className="text-xs font-semibold text-cyber-text uppercase tracking-wider">Active Sessions ({activeSessions.length})</h2>
            </div>
            <div className="divide-y divide-cyber-border">
              {activeSessions.length === 0 && (
                <div className="text-center py-8 text-cyber-muted text-sm">No active sessions</div>
              )}
              {activeSessions.map((s) => {
                const sessionFlags = allFlags.filter((f: any) => (f.session_id || f.sessionId) === s.id && !f.dismissed);
                const name = (s as any).student_name || s.studentName || "Unknown";
                const title = (s as any).exam_title || s.examTitle || "Exam";
                const started = (s as any).started_at || s.startedAt;
                return (
                  <div key={s.id} className="p-4 hover:bg-cyber-surface/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-cyber-purple/20 flex items-center justify-center border border-cyber-purple/20">
                          <span className="text-cyber-purple text-xs font-bold">{name.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-cyber-text">{name}</p>
                          <p className="text-xs text-cyber-muted">{title}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {sessionFlags.length > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-cyber-red/20 text-cyber-red text-[10px] font-bold">{sessionFlags.length} flag(s)</span>
                        )}
                        <span className="text-[10px] text-cyber-muted font-mono">{started ? new Date(started).toLocaleTimeString() : "--"}</span>
                        <button onClick={() => setTerminateId(s.id)}
                          className="px-2 py-1 rounded text-xs font-medium text-cyber-red border border-cyber-red/30 hover:bg-cyber-red/5 transition-all">
                          Terminate
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border border-cyber-border rounded-xl overflow-hidden">
            <div className="bg-cyber-darker px-4 py-3 border-b border-cyber-border flex items-center justify-between">
              <h2 className="text-xs font-semibold text-cyber-text uppercase tracking-wider">Security Flags ({filteredFlags.length})</h2>
              <select value={flagFilter} onChange={(e) => setFlagFilter(e.target.value)}
                className="px-2 py-1 rounded bg-cyber-surface border border-cyber-border text-[10px] text-cyber-text focus:outline-none">
                <option value="">All Flags</option>
                <option value="undismissed">Undismissed</option>
                <option value="high">High/Critical</option>
              </select>
            </div>
            <div className="divide-y divide-cyber-border max-h-[400px] overflow-y-auto">
              {filteredFlags.length === 0 && (
                <div className="text-center py-8 text-cyber-muted text-sm">No flags</div>
              )}
              {filteredFlags.map((f: any) => (
                <div key={f.id} className={`p-4 hover:bg-cyber-surface/50 transition-colors ${f.dismissed ? "opacity-50" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1">
                      <svg className="w-4 h-4 mt-0.5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke={f.dismissed ? "#9CA3AF" : "#EF4444"} strokeWidth="1.5">
                        <path d={flagTypeIcons[f.flag_type || f.type] || flagTypeIcons["suspicious-activity"]} />
                      </svg>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-semibold text-cyber-text">{f.student_name || f.studentName}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${severityColors[f.severity]}`}>{f.severity}</span>
                          <span className="text-[10px] text-cyber-muted">{(f.flag_type || f.type || "").replace(/-/g, " ")}</span>
                        </div>
                        <p className="text-xs text-cyber-muted">{f.message}</p>
                        <p className="text-[10px] text-cyber-muted/60 mt-1 font-mono">{new Date(f.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                    {!f.dismissed && (
                      <button onClick={() => setDismissId(f.id)}
                        className="px-2 py-1 rounded text-[10px] font-medium text-cyber-muted border border-cyber-border hover:text-cyber-text transition-all flex-shrink-0">
                        Dismiss
                      </button>
                    )}
                    {f.dismissed && (
                      <span className="text-[10px] text-cyber-muted flex-shrink-0">Dismissed by {f.dismissed_by || f.dismissedBy}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal open={!!dismissId} title="Dismiss Flag" message="Are you sure you want to dismiss this security flag? It will be removed from the active alerts." confirmLabel="Dismiss"
        onConfirm={() => { if (dismissId) handleDismiss(dismissId); }} onCancel={() => setDismissId(null)} />
      <ConfirmModal open={!!terminateId} title="Terminate Session" message="This will immediately end the student's exam session. They will not be able to continue." danger confirmLabel="Terminate"
        onConfirm={() => { if (terminateId) { updateSession(terminateId, { status: "terminated" }); toast("Session terminated", { icon: "⚠️" }); setTerminateId(null); } }} onCancel={() => setTerminateId(null)} />
    </>
  );
}

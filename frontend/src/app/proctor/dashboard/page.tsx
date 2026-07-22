"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { useWebRTCProctor } from "@/lib/useWebRTC";
import {
  ProctorUser,
  StudentTab,
  ProctorAlert,
  SUSPICIOUS_DOMAINS,
} from "@/data/proctorData";

function formatTime(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

function isSuspiciousUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return SUSPICIOUS_DOMAINS.some((d) => host.includes(d) || host === d);
  } catch {
    return false;
  }
}

interface MonitoredStudent {
  id: string;
  name: string;
  examTitle: string;
  status: "active" | "idle" | "completed" | "terminated";
  cameraOn: boolean;
  tabCount: number;
  flagCount: number;
}

export default function ProctorDashboard() {
  const router = useRouter();
  const [proctor, setProctor] = useState<ProctorUser | null>(null);
  const [students, setStudents] = useState<MonitoredStudent[]>([]);
  const [tabs, setTabs] = useState<StudentTab[]>([]);
  const [alerts, setAlerts] = useState<ProctorAlert[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [alertFilter, setAlertFilter] = useState<"all" | "unread" | "critical">("all");
  const [tabInput, setTabInput] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  // WebRTC connection for selected student
  const { remoteStream, connected: webrtcConnected } = useWebRTCProctor(
    selectedStudent || "",
    !!selectedStudent
  );

  // Attach remote stream to video element
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem("proctor_user");
    if (!stored) {
      router.push("/proctor/login");
      return;
    }
    const user = JSON.parse(stored);
    setProctor(user);
    api.setToken(localStorage.getItem("proctor_token"));
  }, [router]);

  const loadAssignments = useCallback(async () => {
    if (!proctor) return;
    try {
      // Load real students from API
      const allStudents = await api.getStudents();
      const assigned = proctor.role === "admin"
        ? allStudents
        : allStudents.filter((s: any) => (proctor.assignedStudentIds || []).includes(s.id));

      // Load live heartbeat for each student
      const enriched = await Promise.all(
        assigned.map(async (s: any) => {
          try {
            const hb = await api.getStudentHeartbeat(s.id);
            return {
              id: s.id,
              name: s.name,
              examTitle: hb.exam_title || "Exam",
              status: hb.violations > 0 ? "idle" as const : "active" as const,
              cameraOn: hb.camera_active,
              tabCount: 0,
              flagCount: hb.violations || 0,
            };
          } catch {
            return {
              id: s.id,
              name: s.name,
              examTitle: "No active exam",
              status: "idle" as const,
              cameraOn: false,
              tabCount: 0,
              flagCount: 0,
            };
          }
        })
      );
      setStudents(enriched);
    } catch {
      setStudents([]);
    }
  }, [proctor]);

  const loadTabs = useCallback(async (studentId: string) => {
    try {
      const apiTabs = await api.getStudentTabs(studentId);
      if (apiTabs.length > 0) {
        const mapped = apiTabs.map((t: any) => ({
          id: String(t.id),
          studentId: t.student_id || t.studentId,
          url: t.url,
          title: t.title,
          timestamp: new Date(t.timestamp).getTime(),
          isSuspicious: t.is_suspicious,
        }));
        setTabs((prev) => {
          const others = prev.filter((t) => t.studentId !== studentId);
          return [...others, ...mapped];
        });
      }
    } catch {}
  }, []);

  const loadAlerts = useCallback(async () => {
    try {
      const flags = await api.getProctorFlags();
      const mapped: ProctorAlert[] = flags.map((f: any) => ({
        id: f.id,
        studentId: f.student_id,
        studentName: f.student_name,
        type: f.flag_type,
        message: f.message,
        url: f.url,
        timestamp: new Date(f.timestamp).getTime(),
        read: f.dismissed,
        severity: f.severity,
      }));
      setAlerts(mapped);
    } catch {
      setAlerts([]);
    }
  }, []);

  useEffect(() => {
    if (!proctor) return;
    loadAssignments();
    loadAlerts();
    const interval = setInterval(() => {
      loadAssignments();
      loadAlerts();
    }, 10000);
    return () => clearInterval(interval);
  }, [proctor, loadAssignments, loadAlerts]);

  useEffect(() => {
    if (selectedStudent) loadTabs(selectedStudent);
  }, [selectedStudent, loadTabs]);

  const playNotif = useCallback(() => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 800;
      gain.gain.value = 0.15;
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {}
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setAlerts((prev) => {
        const unread = prev.filter((a) => !a.read);
        if (unread.length > 0) playNotif();
        return prev;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [playNotif]);

  const filteredAlerts = alerts.filter((a) => {
    if (alertFilter === "unread") return !a.read;
    if (alertFilter === "critical") return a.severity === "critical";
    return true;
  });

  const unreadCount = alerts.filter((a) => !a.read).length;

  const studentTabs = selectedStudent
    ? tabs.filter((t) => t.studentId === selectedStudent)
    : [];

  const handleDismissAlert = async (id: string) => {
    try {
      await api.dismissFlag(id);
    } catch {}
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  };

  const handleAddTab = async (url: string) => {
    if (!selectedStudent) return;
    const fullUrl = url.startsWith("http") ? url : `https://${url}`;
    const suspicious = isSuspiciousUrl(fullUrl);
    const student = students.find((s) => s.id === selectedStudent);

    try {
      await api.reportStudentTab({
        student_id: selectedStudent,
        url: fullUrl,
        title: new URL(fullUrl).hostname,
        is_suspicious: suspicious,
        student_name: student?.name || "Unknown",
      });
    } catch {}

    const newTab: StudentTab = {
      id: `tab-${Date.now()}`,
      studentId: selectedStudent,
      url: fullUrl,
      title: new URL(fullUrl).hostname,
      timestamp: Date.now(),
      isSuspicious: suspicious,
    };
    setTabs((prev) => [...prev, newTab]);
    setTabInput("");
    if (suspicious) {
      const newAlert: ProctorAlert = {
        id: `alert-${Date.now()}`,
        studentId: selectedStudent,
        studentName: student?.name || "Unknown",
        type: "suspicious-tab",
        message: `Opened suspicious site: ${new URL(fullUrl).hostname}`,
        url: fullUrl,
        timestamp: Date.now(),
        read: false,
        severity: "critical",
      };
      setAlerts((prev) => [newAlert, ...prev]);
      playNotif();
    }
  };

  const handleTerminate = async (studentId: string) => {
    const assignment = await api.getProctorAssignments();
    const activeAssignment = assignment.find((item: any) => item.student_id === studentId && item.status === "active");
    if (activeAssignment) {
      await api.updateProctorAssignment(activeAssignment.id, { status: "terminated" });
    }
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, status: "terminated" as const } : s))
    );
  };

  if (!proctor) return null;

  return (
    <div className="min-h-screen bg-cyber-dark">
      <header className="sticky top-0 z-50 h-14 border-b border-cyber-border bg-cyber-darker">
        <div className="max-w-full mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-cyber-purple/20 flex items-center justify-center border border-cyber-purple/30">
                <span className="text-cyber-purple font-bold text-xs">VH</span>
              </div>
              <span className="text-sm font-bold text-cyber-text">VulnHat</span>
            </Link>
            <div className="hidden sm:block h-5 w-px bg-cyber-border" />
            <span className="hidden sm:block text-sm text-cyber-muted">Proctor Dashboard</span>
          </div>

          <div className="flex items-center gap-4">
            {unreadCount > 0 && (
              <div className="relative">
                <button className="relative p-2 rounded-lg hover:bg-cyber-surface transition-colors">
                  <svg className="w-5 h-5 text-cyber-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-cyber-red text-[10px] font-bold text-white flex items-center justify-center">
                    {unreadCount}
                  </span>
                </button>
              </div>
            )}

            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-cyber-surface transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-cyber-purple/20 flex items-center justify-center border border-cyber-purple/30">
                  <span className="text-cyber-purple text-xs font-bold">{proctor.name[0]}</span>
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-medium text-cyber-text leading-none">{proctor.name}</p>
                  <p className="text-[10px] text-cyber-muted mt-0.5">{proctor.role === "admin" ? "Admin Proctor" : "Proctor"}</p>
                </div>
                <svg className={`w-3 h-3 text-cyber-muted transition-transform ${showUserMenu ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showUserMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                  <div className="absolute right-0 top-full mt-1 w-64 bg-cyber-darker border border-cyber-border rounded-xl shadow-xl z-50 overflow-hidden">
                    <div className="p-3 border-b border-cyber-border">
                      <p className="text-[10px] text-cyber-muted uppercase tracking-wider font-medium">Switch Account</p>
                    </div>
                    <div className="p-1">
                      {[
                        { id: "admin", username: "admin", name: "Admin Proctor", role: "admin" as const },
                        { id: "proctor1", username: "proctor1", name: "John Proctor", role: "proctor" as const },
                      ].map((p) => (
                        <button
                          key={p.id}
                          onClick={async () => {
                            try {
                              const res = await api.proctorLogin(p.username, p.username);
                              api.setToken(res.token);
                              localStorage.setItem("proctor_user", JSON.stringify(res.user));
                              localStorage.setItem("proctor_token", res.token);
                              setProctor(res.user);
                            } catch {
                              const fallback = { ...p, assignedStudentIds: [] };
                              localStorage.setItem("proctor_user", JSON.stringify(fallback));
                              setProctor(fallback as ProctorUser);
                            }
                            setSelectedStudent(null);
                            setShowUserMenu(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                            proctor.id === p.id ? "bg-cyber-purple/10 border border-cyber-purple/20" : "hover:bg-cyber-surface/50"
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                            p.role === "admin" ? "bg-cyber-purple/20 border-cyber-purple/30" : "bg-cyber-blue/20 border-cyber-blue/30"
                          }`}>
                            <span className={`text-xs font-bold ${p.role === "admin" ? "text-cyber-purple" : "text-cyber-blue"}`}>
                              {p.name[0]}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-cyber-text">{p.name}</p>
                            <p className="text-[10px] text-cyber-muted">
                              {p.role === "admin" ? "Admin — All students" : "Proctor"}
                            </p>
                          </div>
                          {proctor.id === p.id && (
                            <svg className="w-4 h-4 text-cyber-purple flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="p-2 border-t border-cyber-border">
                      <button
                        onClick={() => {
                          localStorage.removeItem("proctor_user");
                          localStorage.removeItem("proctor_token");
                          api.setToken(null);
                          router.push("/proctor/login");
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-cyber-red hover:bg-cyber-red/10 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-56px)] flex-col lg:h-[calc(100vh-56px)] lg:flex-row">
        <div className="w-full border-b border-cyber-border bg-cyber-darker flex flex-col lg:w-80 lg:border-b-0 lg:border-r lg:max-h-none max-h-64">
          <div className="p-4 border-b border-cyber-border">
            <h2 className="text-sm font-semibold text-cyber-text mb-3">
              Assigned Students
              <span className="ml-2 text-cyber-muted font-normal">
                ({students.filter((s) => s.status === "active").length} active)
              </span>
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {students.map((student) => (
              <button
                key={student.id}
                onClick={() => setSelectedStudent(student.id)}
                className={`w-full text-left p-4 border-b border-cyber-border hover:bg-cyber-surface/50 transition-colors ${
                  selectedStudent === student.id ? "bg-cyber-surface/70 border-l-2 border-l-cyber-purple" : ""
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-2 h-2 rounded-full ${
                        student.status === "active" ? "bg-green-500" : student.status === "idle" ? "bg-cyber-warning" : "bg-cyber-muted"
                      }`} />
                      <span className="text-sm font-medium text-cyber-text truncate">{student.name}</span>
                    </div>
                    <p className="text-xs text-cyber-muted ml-4">{student.examTitle}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 ml-2">
                    <div className="flex items-center gap-1">
                      <svg className={`w-3 h-3 ${student.cameraOn ? "text-green-500" : "text-cyber-red"}`} viewBox="0 0 24 24" fill="currentColor">
                        <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </div>
                    {student.flagCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyber-red/20 text-cyber-red">
                        {student.flagCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 flex min-h-0 flex-col overflow-hidden">
          {selectedStudent ? (
            <>
              <div className="p-4 border-b border-cyber-border bg-cyber-darker/50 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-cyber-text">
                    {students.find((s) => s.id === selectedStudent)?.name}
                  </h3>
                  <p className="text-xs text-cyber-muted">
                    {students.find((s) => s.id === selectedStudent)?.examTitle}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 text-xs text-cyber-muted">
                    <div className={`w-2 h-2 rounded-full ${
                      students.find((s) => s.id === selectedStudent)?.status === "active" ? "bg-green-500 animate-pulse" : "bg-cyber-muted"
                    }`} />
                    {students.find((s) => s.id === selectedStudent)?.status === "active" ? "Live" : "Offline"}
                  </div>
                  <button
                    onClick={() => handleTerminate(selectedStudent)}
                    className="px-3 py-1.5 rounded-lg bg-cyber-red text-white text-xs font-semibold hover:bg-cyber-red/90 transition-colors"
                  >
                    Terminate
                  </button>
                </div>
              </div>

              <div className="flex flex-1 flex-col overflow-visible lg:flex-row lg:overflow-hidden">
                <div className="flex-1 p-4 overflow-y-auto">
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-cyber-text mb-3">Camera Feed</h4>
                    <div className="aspect-video rounded-xl bg-cyber-dark border border-cyber-border overflow-hidden relative">
                      {remoteStream ? (
                        <video
                          ref={remoteVideoRef}
                          autoPlay
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center">
                            <svg className="w-12 h-12 text-cyber-muted/30 mx-auto mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                              <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            <p className="text-xs text-cyber-muted">
                              {students.find((s) => s.id === selectedStudent)?.cameraOn
                                ? "Connecting to camera..."
                                : "Camera is off"}
                            </p>
                          </div>
                        </div>
                      )}
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2 py-1 rounded bg-black/60">
                        <div className={`w-1.5 h-1.5 rounded-full ${webrtcConnected ? "bg-cyber-red animate-pulse" : "bg-cyber-muted"}`} />
                        <span className="text-[10px] text-white font-medium">{webrtcConnected ? "LIVE" : "CONNECTING"}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-cyber-text">
                        Open Tabs
                        <span className="ml-2 text-cyber-muted font-normal">
                          ({studentTabs.length})
                        </span>
                      </h4>
                    </div>
                    <div className="flex gap-2 mb-3">
                      <input
                        value={tabInput}
                        onChange={(e) => setTabInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && tabInput.trim()) {
                            handleAddTab(tabInput.trim());
                          }
                        }}
                        placeholder="Simulate tab open (URL)..."
                        className="flex-1 px-3 py-2 rounded-lg bg-cyber-dark border border-cyber-border text-cyber-text text-xs placeholder-cyber-muted/50 focus:outline-none focus:border-cyber-purple transition-colors"
                      />
                      <button
                        onClick={() => tabInput.trim() && handleAddTab(tabInput.trim())}
                        className="px-3 py-2 rounded-lg bg-cyber-purple text-white text-xs font-semibold hover:bg-cyber-purple/90 transition-colors"
                      >
                        Add
                      </button>
                    </div>
                    <div className="space-y-2">
                      {studentTabs.length === 0 ? (
                        <p className="text-xs text-cyber-muted py-4 text-center">No tabs recorded</p>
                      ) : (
                        [...studentTabs].reverse().map((tab) => (
                          <div
                            key={tab.id}
                            className={`p-3 rounded-lg border ${
                              tab.isSuspicious
                                ? "bg-cyber-red/5 border-cyber-red/30"
                                : "bg-cyber-surface/30 border-cyber-border"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-cyber-text truncate">{tab.title}</p>
                                <p className="text-[11px] text-cyber-muted truncate mt-0.5">{tab.url}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                {tab.isSuspicious && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyber-red/20 text-cyber-red">
                                    SUSPICIOUS
                                  </span>
                                )}
                                <span className="text-[10px] text-cyber-muted whitespace-nowrap">{formatTime(tab.timestamp)}</span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="w-full border-t border-cyber-border bg-cyber-darker/50 flex flex-col lg:w-80 lg:border-l lg:border-t-0">
                  <div className="p-4 border-b border-cyber-border">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-cyber-text">
                        Alerts
                        {unreadCount > 0 && (
                          <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyber-red text-white">
                            {unreadCount}
                          </span>
                        )}
                      </h4>
                    </div>
                    <div className="flex gap-1">
                      {(["all", "unread", "critical"] as const).map((f) => (
                        <button
                          key={f}
                          onClick={() => setAlertFilter(f)}
                          className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                            alertFilter === f
                              ? "bg-cyber-purple/20 text-cyber-purple"
                              : "text-cyber-muted hover:text-cyber-text"
                          }`}
                        >
                          {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="max-h-72 lg:max-h-none flex-1 overflow-y-auto p-3 space-y-2">
                    {filteredAlerts.length === 0 ? (
                      <p className="text-xs text-cyber-muted py-8 text-center">No alerts</p>
                    ) : (
                      filteredAlerts.map((alert) => (
                        <div
                          key={alert.id}
                          className={`p-3 rounded-lg border ${
                            alert.read
                              ? "bg-cyber-surface/20 border-cyber-border"
                              : alert.severity === "critical"
                              ? "bg-cyber-red/5 border-cyber-red/30"
                              : "bg-cyber-warning/5 border-cyber-warning/30"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <span className={`text-[10px] font-bold uppercase ${
                              alert.severity === "critical" ? "text-cyber-red" :
                              alert.severity === "high" ? "text-cyber-warning" : "text-cyber-muted"
                            }`}>
                              {alert.severity}
                            </span>
                            <span className="text-[10px] text-cyber-muted">{formatTime(alert.timestamp)}</span>
                          </div>
                          <p className="text-xs text-cyber-text font-medium">{alert.studentName}</p>
                          <p className="text-[11px] text-cyber-muted mt-0.5">{alert.message}</p>
                          {alert.url && (
                            <p className="text-[10px] text-cyber-purple truncate mt-1">{alert.url}</p>
                          )}
                          {!alert.read && (
                            <button
                              onClick={() => handleDismissAlert(alert.id)}
                              className="mt-2 text-[10px] text-cyber-muted hover:text-cyber-text transition-colors"
                            >
                              Dismiss
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <svg className="w-16 h-16 text-cyber-muted/20 mx-auto mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5">
                  <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <p className="text-sm text-cyber-muted">Select a student to monitor</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

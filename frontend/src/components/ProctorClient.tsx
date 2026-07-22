"use client";

import { useEffect, useRef, useState } from "react";
import { useTabTracking } from "@/lib/useTabTracking";
import { useWebRTCStudent } from "@/lib/useWebRTC";
import { api } from "@/lib/api";
import { SUSPICIOUS_DOMAINS } from "@/data/proctorData";

interface ProctorClientProps {
  studentId: string;
  studentName: string;
  examTitle: string;
  enabled: boolean;
  onViolation: (msg: string, severity: "low" | "medium" | "high" | "critical") => void;
}

export default function ProctorClient({
  studentId,
  studentName,
  examTitle,
  enabled,
  onViolation,
}: ProctorClientProps) {
  const { connected, cameraActive, error: webrtcError } = useWebRTCStudent(studentId, enabled);
  const { tabs, violations, reportTab, setOnViolation } = useTabTracking(studentId, enabled);
  const reportedRef = useRef<Set<string>>(new Set());
  const [activityWarning, setActivityWarning] = useState<{
    message: string;
    severity: "low" | "medium" | "high" | "critical";
  } | null>(null);

  // Wire up onViolation callback
  useEffect(() => {
    setOnViolation((message, severity) => {
      setActivityWarning({ message, severity });
      onViolation(message, severity);
    });
  }, [onViolation, setOnViolation]);

  useEffect(() => {
    if (!activityWarning) return;
    const timer = window.setTimeout(() => setActivityWarning(null), 4000);
    return () => window.clearTimeout(timer);
  }, [activityWarning]);

  // Send heartbeat to backend every 5 seconds
  useEffect(() => {
    if (!enabled) return;

    const heartbeat = setInterval(() => {
      api.studentHeartbeat({
        student_id: studentId,
        student_name: studentName,
        exam_title: examTitle,
        camera_active: cameraActive,
        violations,
      }).catch(() => {});
    }, 5000);

    return () => clearInterval(heartbeat);
  }, [enabled, studentId, studentName, examTitle, cameraActive, violations]);

  // Send tab events to backend
  useEffect(() => {
    if (!enabled || tabs.length === 0) return;

    const latest = tabs[tabs.length - 1];
    if (reportedRef.current.has(latest.id)) return;
    reportedRef.current.add(latest.id);

    api.reportStudentTab({
      student_id: studentId,
      student_name: studentName,
      exam_title: examTitle,
      url: latest.url,
      title: latest.title,
      is_suspicious: latest.isSuspicious,
    }).catch(() => {});
  }, [tabs, enabled, studentId, studentName, examTitle]);

  // Monitor page title for suspicious keywords
  useEffect(() => {
    if (!enabled) return;

    const checkForSuspicious = () => {
      const title = document.title.toLowerCase();
      const suspiciousKeywords = ["chatgpt", "openai", "claude", "copilot", "chegg", "quizlet"];
      if (suspiciousKeywords.some((k) => title.includes(k))) {
        reportTab(window.location.href, document.title);
      }
    };

    const interval = setInterval(checkForSuspicious, 2000);
    return () => clearInterval(interval);
  }, [enabled, reportTab]);

  if (!enabled) return null;

  return (
    <>
      {activityWarning && (
        <div className="fixed top-4 right-4 z-[110] max-w-sm animate-slide-down">
          <div className={`rounded-xl border px-4 py-3 shadow-2xl ${
            activityWarning.severity === "critical" || activityWarning.severity === "high"
              ? "border-red-500/60 bg-red-950/95 text-red-100"
              : "border-yellow-500/60 bg-yellow-950/95 text-yellow-100"
          }`}>
            <p className="text-sm font-semibold">Suspicious activity detected</p>
            <p className="mt-1 text-xs opacity-90">{activityWarning.message}</p>
            <p className="mt-1 text-[10px] uppercase tracking-wide opacity-60">This activity has been recorded</p>
          </div>
        </div>
      )}
      <div className="fixed bottom-4 right-4 z-50">
      <div className="relative w-48 rounded-lg overflow-hidden border border-cyber-border bg-cyber-dark shadow-lg">
        {webrtcError && (
          <div className="px-2 py-1 bg-cyber-red/20 border-b border-cyber-red/30">
            <p className="text-[9px] text-cyber-red text-center">{webrtcError}</p>
          </div>
        )}
        <div className="p-2 space-y-1">
          <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${connected ? "bg-cyber-red animate-pulse" : "bg-cyber-muted"}`} />
            <span className="text-[9px] text-white font-medium">
              {connected ? "STREAMING" : cameraActive ? "CAMERA READY" : "CONNECTING..."}
            </span>
          </div>
          <div className="text-[8px] text-cyber-muted font-mono">
            ID: {studentId}
          </div>
        </div>
      </div>
      </div>
    </>
  );
}

export { SUSPICIOUS_DOMAINS };

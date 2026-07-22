"use client";

import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

const DEMO_STUDENTS = [
  { id: "S001", password: "student123", name: "Alex Johnson" },
  { id: "S002", password: "student123", name: "Maria Garcia" },
  { id: "S003", password: "student123", name: "James Wilson" },
];

export default function StudentLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-cyber-dark flex items-center justify-center"><div className="text-cyber-purple animate-pulse">Loading...</div></div>}>
      <StudentLoginForm />
    </Suspense>
  );
}

function StudentLoginForm() {
  const router = useRouter();
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.studentLogin(studentId, password);
      api.setToken(res.token);
      localStorage.setItem("student_token", res.token);
      localStorage.setItem("student_user", JSON.stringify(res.student));
      router.push("/exam");
    } catch (err: any) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (id: string, pw: string) => {
    setStudentId(id);
    setPassword(pw);
    setError("");
  };

  return (
    <div className="min-h-screen bg-cyber-dark relative flex items-center justify-center overflow-hidden">
      <div className="pointer-events-none fixed inset-0 z-50" style={{ background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,180,216,0.02) 2px, rgba(0,180,216,0.02) 4px)" }} />

      <div className="relative z-10 w-full max-w-md mx-4 py-8">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-cyber-purple/20 flex items-center justify-center border border-cyber-purple/30">
              <span className="text-cyber-purple font-bold text-sm">VH</span>
            </div>
            <span className="text-xl font-bold text-cyber-text">
              Vuln<span className="text-cyber-purple">Hat</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-cyber-text">Student Login</h1>
          <p className="text-cyber-muted text-sm mt-1">Sign in to take your exam</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-cyber-surface border border-cyber-border rounded-xl p-5 sm:p-8 space-y-5">
          {error && (
            <div className="px-4 py-3 rounded-lg bg-cyber-red text-white text-sm">{error}</div>
          )}

          <div>
            <label className="block text-xs font-semibold text-cyber-muted uppercase tracking-wider mb-1.5">Student ID / Email</label>
            <input
              type="text"
              value={studentId}
              onChange={(e) => { setStudentId(e.target.value); setError(""); }}
              placeholder="Enter student ID or email..."
              className="w-full px-4 py-3 rounded-lg bg-cyber-dark border border-cyber-border text-cyber-text text-sm font-mono placeholder:text-cyber-muted/40 focus:outline-none focus:border-cyber-purple/50 focus:ring-1 focus:ring-cyber-purple/20 transition-all"
              autoFocus
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-cyber-muted uppercase tracking-wider mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              placeholder="&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;"
              className="w-full px-4 py-3 rounded-lg bg-cyber-dark border border-cyber-border text-cyber-text text-sm font-mono placeholder:text-cyber-muted/40 focus:outline-none focus:border-cyber-purple/50 focus:ring-1 focus:ring-cyber-purple/20 transition-all"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-cyber-purple text-white font-bold text-sm hover:bg-cyber-purple/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Signing in...
              </>
            ) : (
              "Start Exam"
            )}
          </button>
        </form>

        <div className="mt-6 p-5 border border-dashed border-cyber-border rounded-xl bg-cyber-surface/30">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-4 h-4 text-cyber-purple" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 14l9-5-9-5-9 5 9 5z" />
              <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
            <span className="text-xs font-semibold text-cyber-purple uppercase tracking-wider">Demo Students</span>
          </div>
          <div className="space-y-2">
            {DEMO_STUDENTS.map((s) => (
              <button
                key={s.id}
                onClick={() => fillDemo(s.id, s.password)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-cyber-dark border border-cyber-border hover:border-cyber-purple/30 transition-all text-left group"
              >
                <div>
                  <span className="text-sm text-cyber-text">{s.name}</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <code className="text-xs text-cyber-purple font-mono">{s.id}</code>
                    <span className="text-cyber-muted text-[10px]">/</span>
                    <code className="text-xs text-cyber-muted font-mono">{s.password}</code>
                  </div>
                </div>
                <span className="text-xs text-cyber-purple opacity-0 group-hover:opacity-100 transition-opacity">Fill &rarr;</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 text-center">
          <Link href="/login" className="text-sm text-cyber-muted hover:text-cyber-purple transition-colors">
            &larr; Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminStore } from "@/lib/AdminStore";
import { api } from "@/lib/api";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-cyber-dark flex items-center justify-center"><div className="text-cyber-purple animate-pulse-green">Loading...</div></div>}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const { setUser } = useAdminStore();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.login(username, password);
      api.setToken(res.token);
      localStorage.setItem("admin_token", res.token);
      localStorage.setItem("admin_user", JSON.stringify(res.user));
      // Authentication has succeeded. Dashboard data continues loading in the
      // background, so a transient dashboard request cannot block sign-in.
      void setUser(res.user, res.token);
      router.replace("/admin");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to sign in. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cyber-dark relative flex items-center justify-center overflow-hidden">
      <div className="pointer-events-none fixed inset-0 z-50" style={{ background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,180,216,0.02) 2px, rgba(0,180,216,0.02) 4px)" }} />

      <div className="relative z-10 w-full max-w-md mx-4 py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyber-purple/10 border border-cyber-purple/30 mb-4">
            <span className="text-cyber-purple font-bold text-xl">VH</span>
          </div>
          <h1 className="text-2xl font-bold text-cyber-text">Login</h1>
          <p className="text-cyber-muted text-sm mt-1">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-cyber-surface border border-cyber-border rounded-xl p-5 sm:p-8 space-y-5">
          {error && <div className="px-4 py-3 rounded-lg bg-cyber-red text-white text-sm">{error}</div>}

          <div>
            <label className="block text-xs font-semibold text-cyber-muted uppercase tracking-wider mb-1.5">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => { setUsername(e.target.value); setError(""); }}
              autoComplete="username"
              placeholder="Enter username..."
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
              autoComplete="current-password"
              placeholder="••••••••"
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
            ) : "Sign In"}
          </button>
        </form>

      </div>
    </div>
  );
}

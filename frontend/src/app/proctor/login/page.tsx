"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

export default function ProctorLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.proctorLogin(username, password);
      api.setToken(res.token);
      localStorage.setItem("proctor_user", JSON.stringify(res.user));
      localStorage.setItem("proctor_token", res.token);
      router.push("/proctor/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cyber-dark flex items-center justify-center px-4">
      <div className="w-full max-w-md px-4 py-8">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-cyber-purple/20 flex items-center justify-center border border-cyber-purple/30">
              <span className="text-cyber-purple font-bold text-sm">VH</span>
            </div>
            <span className="text-xl font-bold text-cyber-text">Vuln<span className="text-cyber-purple">Hat</span></span>
          </Link>
          <h1 className="text-2xl font-bold text-cyber-text mb-2">Proctor Login</h1>
          <p className="text-sm text-cyber-muted">Exam proctoring access</p>
        </div>

        <div className="border border-cyber-border rounded-2xl bg-cyber-surface p-5 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-cyber-text mb-2">Username</label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-4 py-3 rounded-lg bg-cyber-dark border border-cyber-border text-cyber-text placeholder-cyber-muted/50 focus:outline-none focus:border-cyber-purple transition-colors text-sm" placeholder="Enter username" autoFocus required />
            </div>

            <div>
              <label className="block text-sm font-medium text-cyber-text mb-2">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 rounded-lg bg-cyber-dark border border-cyber-border text-cyber-text placeholder-cyber-muted/50 focus:outline-none focus:border-cyber-purple transition-colors text-sm" placeholder="Enter password" required />
            </div>

            {error && <div className="px-4 py-3 rounded-lg bg-cyber-red/10 border border-cyber-red/30 text-cyber-red text-sm">{error}</div>}

            <button type="submit" disabled={loading} className="w-full py-3 rounded-lg bg-cyber-purple text-white font-semibold text-sm hover:bg-cyber-purple/90 transition-all disabled:opacity-50">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

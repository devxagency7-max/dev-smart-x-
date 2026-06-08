"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, isFirebaseActive } from "@/lib/firebase";
import { Cpu, Lock, Mail, AlertTriangle } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    const checkAuth = () => {
      if (!isFirebaseActive) {
        const mockAuth = localStorage.getItem("devsmartx_admin_session");
        if (mockAuth === "true") {
          router.push("/admin");
        }
      } else {
        // Firebase auth check is handled inside dashboard
      }
    };
    checkAuth();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (isFirebaseActive) {
      try {
        await signInWithEmailAndPassword(auth, email, password);
        router.push("/admin");
      } catch (err: any) {
        setError(err.message || "Invalid administrative credentials");
      } finally {
        setIsLoading(false);
      }
    } else {
      // Mock mode authentication
      setTimeout(() => {
        if (email === "admin@devsmartx.com" && password === "admin123") {
          localStorage.setItem("devsmartx_admin_session", "true");
          router.push("/admin");
        } else {
          setError("Invalid mock credentials. Hint: use admin@devsmartx.com & admin123");
        }
        setIsLoading(false);
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen bg-background-dark digital-grid flex items-center justify-center px-6 py-12 relative">
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] ambient-light-cyan -z-10 opacity-20"></div>

      <div className="w-full max-w-md glassmorphism p-8 rounded-3xl flex flex-col gap-6 relative">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="p-3.5 rounded-full bg-brand-cyan/5 border border-brand-cyan/20 text-brand-cyan shadow-[0_0_15px_rgba(0,212,255,0.2)]">
            <Cpu className="w-6 h-6" />
          </div>
          <h1 className="font-syne font-bold text-2xl text-white mt-2">ADMIN CONSOLE</h1>
          <span className="font-dm-sans text-xs text-white/45 uppercase tracking-wider">
            DevSmartX Enterprise Systems
          </span>
        </div>

        {!isFirebaseActive && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-amber-400 text-xs font-dm-sans leading-relaxed">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span>Currently in <strong>Mock Mode</strong>. Admin access is simulated.</span>
              <br />
              <span>Use: <code className="bg-black/40 px-1 py-0.5 rounded text-[10px] text-white">admin@devsmartx.com</code> / <code className="bg-black/40 px-1 py-0.5 rounded text-[10px] text-white">admin123</code></span>
            </div>
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              <span>Email Link</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/10 text-white font-dm-sans text-sm focus:border-brand-cyan/50 focus:outline-none transition-all"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              <span>Security Key</span>
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/10 text-white font-dm-sans text-sm focus:border-brand-cyan/50 focus:outline-none transition-all"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-500/5 border border-red-500/20 rounded-xl text-red-500 text-xs font-dm-sans">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 mt-2 rounded-xl font-bold text-sm bg-brand-cyan text-brand-navy hover:bg-white hover:text-brand-navy shadow-[0_0_15px_rgba(0,212,255,0.2)] disabled:opacity-50 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{isLoading ? "Authenticating Node..." : "Initiate Terminal Link"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

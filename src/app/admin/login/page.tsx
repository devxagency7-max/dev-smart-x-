"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth, isFirebaseActive } from "@/lib/firebase";
import { AlertTriangle, Cpu, Loader2, Lock, Mail } from "lucide-react";

/** Firebase auth codes mapped to something a human can act on. */
function friendlyAuthError(code: string | undefined, fallback: string): string {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a few minutes and try again.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/network-request-failed":
      return "Network error — check your connection and try again.";
    default:
      return fallback || "Could not sign in.";
  }
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  /** Mock mode only exists for local development without Firebase credentials. */
  const mockModeAvailable = !isFirebaseActive && process.env.NODE_ENV !== "production";

  const redirectAfterLogin = () => {
    const next = new URLSearchParams(window.location.search).get("next");
    router.push(next && next.startsWith("/admin") ? next : "/admin");
    router.refresh();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (!isFirebaseActive) {
      if (!mockModeAvailable) {
        setError("Authentication is not configured on this deployment.");
        setIsLoading(false);
        return;
      }
      // Local dev: the server grants a dev session when no Admin SDK is present.
      document.cookie = "__session=dev-local; path=/; SameSite=Lax";
      redirectAfterLogin();
      return;
    }

    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);

      // Force-refresh so a freshly granted `admin` claim is present in the token.
      const idToken = await credential.user.getIdToken(true);

      // Trade the ID token for an httpOnly session cookie. The server rejects
      // accounts without admin rights, so authentication alone is not access.
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        // Do not leave the browser signed in to an account the console rejected.
        await signOut(auth).catch(() => undefined);
        setError(payload.error || "This account is not authorized for the admin console.");
        return;
      }

      redirectAfterLogin();
    } catch (err: any) {
      setError(friendlyAuthError(err?.code, err?.message));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background-dark digital-grid flex items-center justify-center px-6 py-12 relative">
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] ambient-light-cyan -z-10 opacity-20" />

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

        {mockModeAvailable && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-amber-400 text-xs font-dm-sans leading-relaxed">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Firebase is not configured, so the console is running in local <strong>Mock Mode</strong>.
              Sign in with any value — data is read from this browser only.
            </span>
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-email"
              className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required={!mockModeAvailable}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/10 text-white font-dm-sans text-sm focus:border-brand-cyan/50 focus:outline-none transition-all"
              dir="ltr"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-password"
              className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Password</span>
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required={!mockModeAvailable}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/10 text-white font-dm-sans text-sm focus:border-brand-cyan/50 focus:outline-none transition-all"
              dir="ltr"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 bg-red-500/5 border border-red-500/20 rounded-xl text-red-400 text-xs font-dm-sans leading-relaxed"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 mt-2 rounded-xl font-bold text-sm bg-brand-cyan text-brand-navy hover:bg-white shadow-[0_0_15px_rgba(0,212,255,0.2)] disabled:opacity-50 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isLoading ? "Verifying..." : "Sign in"}</span>
          </button>
        </form>

        <p className="text-white/25 text-[11px] text-center font-dm-sans leading-relaxed">
          Access is restricted to accounts granted admin rights. Sessions expire after 5 days.
        </p>
      </div>
    </div>
  );
}

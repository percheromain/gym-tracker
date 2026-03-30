"use client";
import Link from "next/link";
import { Activity, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    try {
      const res = await fetch("http://localhost:8000/api/users/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ username: email, password: password }),
      });
      
      if (!res.ok) {
        throw new Error("Invalid credentials");
      }
      
      const data = await res.json();
      localStorage.setItem("gymTrackerToken", data.access_token);
      
      // Récupérer et mémoriser le nom de l'utilisateur
      try {
        const userRes = await fetch("http://localhost:8000/api/users/me", {
          headers: { "Authorization": `Bearer ${data.access_token}` }
        });
        if (userRes.ok) {
          const userData = await userRes.json();
          localStorage.setItem("gymTrackerUserName", userData.name);
        }
      } catch {}
      
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neon_bg_darkest flex flex-col justify-center py-12 px-6 lg:px-8 selection:bg-neon_bg_light/30">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex justify-center items-center gap-2 font-bold text-2xl tracking-tighter text-neon_text_light">
          <div className="w-8 h-8 rounded-lg bg-neon_secondary flex items-center justify-center">
            <Activity className="w-5 h-5 text-neon_text_light" />
          </div>
          GymTracker
        </Link>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-neon_text_light">
          Sign in to your account
        </h2>
        <p className="mt-2 text-center text-sm text-neon_text_light/60">
          Or{" "}
          <Link href="/register" className="font-medium text-neon_bg_light hover:text-neon_accent_muted transition-colors">
            create a new account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-neon_bg_light/10 border border-neon_bg_light/20 py-8 px-4 shadow-2xl sm:rounded-2xl sm:px-10 backdrop-blur-xl">
          <form className="space-y-6" onSubmit={handleLogin}>
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-500 text-sm p-3 rounded-xl">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-neon_text_light/80">
                Email address
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-4 py-3 border border-neon_bg_light/20 rounded-xl bg-neon_bg_light/20 text-neon_text_light placeholder-neon_bg_light/50 focus:outline-none focus:ring-2 focus:ring-neon_secondary focus:border-transparent transition-all sm:text-sm"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-neon_text_light/80">
                Password
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-4 py-3 border border-neon_bg_light/20 rounded-xl bg-neon_bg_light/20 text-neon_text_light placeholder-neon_bg_light/50 focus:outline-none focus:ring-2 focus:ring-neon_secondary focus:border-transparent transition-all sm:text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-neon_secondary focus:ring-neon_secondary border-neon_bg_light/30 rounded bg-neon_bg_darkest/50"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-neon_text_light/70">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-medium text-neon_bg_light hover:text-neon_accent_muted transition-colors">
                  Forgot password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-neon_text_light bg-neon_secondary hover:bg-neon_tertiary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-neon_secondary focus:ring-offset-neon_bg_darkest transition-all hover:scale-[1.02] active:scale-95 group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Signing in..." : "Sign in"}
                {!loading && <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

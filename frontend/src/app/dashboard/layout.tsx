"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, Dumbbell, History, Settings, LogOut, Home } from "lucide-react";
import CoachChat from "./CoachChat";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [userName, setUserName] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem("gymTrackerToken");
    if (!token) {
      router.push("/login");
    } else {
      setLoading(false);
      // Load name
      const saved = localStorage.getItem("gymTrackerUserName");
      if (saved && !["athlète", "athlete"].includes(saved.toLowerCase())) {
        setUserName(saved);
      }
      
      fetch("http://localhost:8000/api/users/me", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      .then(r => r.json())
      .then(data => {
        if (data.name) {
          setUserName(data.name);
          localStorage.setItem("gymTrackerUserName", data.name);
        }
      })
      .catch(() => {});
    }
  }, [router]);

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    localStorage.removeItem("gymTrackerToken");
    localStorage.removeItem("gymTrackerUserName");
    router.push("/login");
  };

  if (loading) {
    return <div className="min-h-screen bg-neon_bg_darkest flex items-center justify-center text-neon_text_light">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-neon_bg_darkest text-neon_text_light flex selection:bg-neon_bg_light/30">
      {/* Sidebar */}
      <aside className="w-64 border-r border-neon_bg_light/20 bg-neon_bg_darkest/50 backdrop-blur-md hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-neon_bg_light/20">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tighter">
            <div className="w-8 h-8 rounded-lg bg-neon_secondary flex items-center justify-center">
              <Activity className="w-5 h-5 text-neon_text_light" />
            </div>
            GymTracker
          </Link>
        </div>
        
        <nav className="flex-1 py-6 px-4 space-y-2">
          <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2 rounded-lg bg-neon_bg_light/20 text-neon_text_light font-medium transition-colors">
            <Home className="w-5 h-5 text-neon_secondary" />
            Résumé & Historique
          </Link>
          <Link href="/dashboard/workouts" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-neon_bg_light/10 text-neon_text_light/60 hover:text-neon_text_light transition-colors">
            <Dumbbell className="w-5 h-5" />
            Nouvelle Séance
          </Link>
          <Link href="/dashboard/exercises" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-neon_bg_light/10 text-neon_text_light/60 hover:text-neon_text_light transition-colors">
            <History className="w-5 h-5" />
            Base d'Exercices
          </Link>

        </nav>
        
        <div className="p-4 border-t border-neon_bg_light/20 space-y-2">
          {mounted && userName && (
            <div className="px-3 py-4 mb-2 flex items-center gap-3 bg-neon_bg_light/10 rounded-xl border border-neon_bg_light/10">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-neon_secondary to-neon_tertiary flex items-center justify-center font-bold text-sm shadow-lg text-neon_text_light">
                {userName.substring(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{userName}</p>
                <p className="text-[10px] text-neon_bg_light uppercase tracking-widest font-bold">Standard Pro</p>
              </div>
            </div>
          )}
          <Link href="#" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-neon_bg_light/10 text-neon_text_light/60 hover:text-neon_text_light transition-colors">
            <Settings className="w-5 h-5" />
            Settings
          </Link>
          <Link href="/" onClick={handleLogout} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-neon_tertiary/10 text-neon_text_light/60 hover:text-neon_tertiary-400 transition-colors">
            <LogOut className="w-5 h-5" />
            Sign Out
          </Link>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden h-16 border-b border-neon_bg_light/20 flex items-center justify-between px-4 bg-neon_bg_darkest/80 backdrop-blur-md">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tighter">
            <div className="w-8 h-8 rounded-lg bg-neon_secondary flex items-center justify-center">
              <Activity className="w-5 h-5 text-neon_text_light" />
            </div>
            GymTracker
          </div>
          {mounted && userName && (
             <div className="w-8 h-8 rounded-full bg-neon_secondary flex items-center justify-center text-[10px] font-bold text-neon_text_light">
                {userName.substring(0, 2).toUpperCase()}
             </div>
          )}
        </header>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
      <CoachChat />
    </div>
  );
}

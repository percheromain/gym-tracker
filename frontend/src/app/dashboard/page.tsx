"use client";
import { Brain, Flame, TrendingUp, Trash2, Volume2, Music } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [mounted, setMounted] = useState(false);
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [exercises, setExercises] = useState<any>({});
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [isVoiceLoading, setIsVoiceLoading] = useState(false);
  
  useEffect(() => {
    setMounted(true);
    const savedName = localStorage.getItem("gymTrackerUserName");
    // Filter out "Athlète" or "Athlete" if it was accidentally stored
    if (savedName && !["athlète", "athlete"].includes(savedName.toLowerCase())) {
      setUser({ name: savedName });
    }
    
    const token = localStorage.getItem("gymTrackerToken");
    if (!token) return;

    fetch("http://localhost:8000/api/users/me", {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(data => {
        setUser(data);
        if (data.name) localStorage.setItem("gymTrackerUserName", data.name);
      })
      .catch(console.error);

    fetch("http://localhost:8000/api/exercises", {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(data => {
        const exMap: any = {};
        data.forEach((ex: any) => exMap[ex.id] = ex.name);
        setExercises(exMap);
      })
      .catch(console.error);

    fetch("http://localhost:8000/api/workouts/me", {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(data => setWorkouts(data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())))
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (workouts.length > 0 && Object.keys(exercises).length > 0 && !aiInsight && !aiLoading) {
      setAiLoading(true);
      const latest = workouts[0];
      const payload = {
        exercises: latest.sets?.map((s: any) => ({
          name: exercises[s.exercise_id] || `Ex ${s.exercise_id}`,
          reps: s.reps,
          weight: s.weight
        })) || []
      };
      
      if (payload.exercises.length > 0) {
        const token = localStorage.getItem("gymTrackerToken");
        fetch("http://localhost:8000/analyze-workout", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
          body: JSON.stringify(payload)
        })
        .then(r => r.json())
        .then(d => {
          if (d.analysis) setAiInsight(d.analysis);
        })
        .catch(console.error)
        .finally(() => setAiLoading(false));
      } else {
        setAiLoading(false);
      }
    }
  }, [workouts, exercises]);

  // Compute exact metrics mathematically over the database records
  const calculateTotalVolume = () => {
    let vol = 0;
    workouts.forEach(w => {
        w.sets?.forEach((s: any) => {
            vol += (s.reps * s.weight);
        });
    });
    return vol;
  };

  const calculateStreak = () => {
    if (workouts.length === 0) return 0;
    return workouts.length;
  };

  const deleteWorkout = async (id: number) => {
    if (!confirm("Voulez-vous vraiment supprimer cette séance ?")) return;
    const token = localStorage.getItem("gymTrackerToken");
    try {
      const res = await fetch(`http://localhost:8000/api/workouts/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setWorkouts(workouts.filter(w => w.id !== id));
      } else {
        alert("Erreur lors de la suppression");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const playVoice = async () => {
    if (!aiInsight || isVoiceLoading) return;
    setIsVoiceLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: aiInsight })
      });
      if (!res.ok) throw new Error("Erreur TTS");
      
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.play();
    } catch (err) {
      console.error(err);
    } finally {
      setIsVoiceLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Bienvenue{mounted && user?.name ? `, ${user.name}` : ""} !
        </h1>
        <p className="text-neon_text_light/60 mt-1">Voici le récapitulatif pur et dur de vos performances enregistrées.</p>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 rounded-2xl border border-neon_bg_light/20 bg-neon_bg_light/20 backdrop-blur-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-10 rounded-full bg-neon_tertiary/20 flex items-center justify-center">
              <Flame className="w-5 h-5 text-neon_tertiary" />
            </div>
            <div>
              <p className="text-sm font-medium text-neon_text_light/60">Total Séances</p>
              <h3 className="text-2xl font-bold text-neon_text_light">{calculateStreak()} Sessions</h3>
            </div>
          </div>
          <div className="w-full bg-neon_bg_light/20 rounded-full h-1.5 mt-4 overflow-hidden">
            <div className="bg-neon_tertiary h-1.5 rounded-full w-full opacity-50"></div>
          </div>
        </div>
        
        <div className="p-6 rounded-2xl border border-neon_bg_light/20 bg-neon_bg_light/20 backdrop-blur-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-10 rounded-full bg-neon_bg_light/20 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-neon_bg_light" />
            </div>
            <div>
              <p className="text-sm font-medium text-neon_text_light/60">Volume Soulevé Global</p>
              <h3 className="text-2xl font-bold text-neon_text_light">{calculateTotalVolume().toLocaleString()} kg</h3>
            </div>
          </div>
          <p className="text-sm text-neon_bg_light mt-4 opacity-70">Basé sur vos 100% de données d'entrées.</p>
        </div>
        
        <div className="p-6 rounded-2xl border border-neon_secondary/50 bg-neon_bg_darkest/40 backdrop-blur-xl relative overflow-hidden flex flex-col justify-between shadow-[0_0_30px_rgba(241,0,134,0.15)] col-span-1 md:col-span-1">
          <div className="absolute top-0 right-0 w-32 h-32 bg-neon_tertiary/20 rounded-full blur-3xl -mr-16 -mt-16 animate-pulse"></div>
          <div className="flex items-center gap-4 mb-4 relative z-10">
            <div className="w-10 h-10 rounded-full bg-neon_secondary/20 flex items-center justify-center animate-[pulseBorder_2s_infinite]">
              <Brain className="w-5 h-5 text-neon_tertiary drop-shadow-[0_0_5px_rgba(245,130,167,0.8)]" />
            </div>
            <div>
              <p className="text-sm font-medium text-neon_text_light/80">Coach Mistral AI</p>
              <h3 className="text-lg font-bold text-neon_tertiary">Analyse de séance</h3>
            </div>
          </div>
          <div className="flex justify-end mb-2 relative z-10 px-2">
            {aiInsight && (
              <button 
                onClick={playVoice}
                disabled={isVoiceLoading}
                className={`p-2 rounded-full border border-neon_tertiary/30 bg-neon_tertiary/10 hover:bg-neon_tertiary/20 text-neon_tertiary transition-all ${isVoiceLoading ? 'animate-pulse' : ''}`}
                title="Écouter le coach (Voxtral TTS)"
              >
                {isVoiceLoading ? <Music className="w-4 h-4 animate-bounce" /> : <Volume2 className="w-4 h-4" />}
              </button>
            )}
          </div>
          <div className="relative z-10 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {aiLoading ? (
              <div className="flex items-center gap-2 mt-2 text-neon_text_light/70 animate-pulse">
                <Brain className="w-4 h-4 animate-spin" /> Analyse en cours par Mistral...
              </div>
            ) : aiInsight ? (
              <div className="text-sm text-neon_text_light prose prose-invert max-w-none prose-sm">
                <ReactMarkdown>
                  {aiInsight}
                </ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-neon_text_light/60 mt-2 italic">
                Enregistrez votre première séance avec des séries pour que je l'analyse et vous donne des conseils de progression.
              </p>
            )}
          </div>
        </div>
      </div>
      
      {/* Recent Activity Detailed */}
      <h2 className="text-xl font-bold text-neon_text_light mt-12 mb-4">Votre Historique Exhaustif</h2>
      <div className="space-y-6">
        {workouts.length === 0 ? (
          <div className="text-center p-12 border border-neon_bg_light/10 rounded-2xl bg-neon_bg_light/10">
            <p className="text-neon_text_light/60 mb-4">Vous n'avez pas encore transpiré ! Il est temps d'enregistrer une vraie séance.</p>
            <Link href="/dashboard/workouts" className="px-6 py-3 bg-neon_secondary hover:bg-neon_tertiary rounded-full text-neon_text_light font-medium transition-colors shadow-lg shadow-neon_secondary/20 inline-block">
              Débuter une séance
            </Link>
          </div>
        ) : (
          workouts.map((workout) => (
            <div key={workout.id} className="p-6 rounded-2xl border border-neon_bg_light/20 bg-neon_bg_light/40 backdrop-blur-md shadow-lg">
              <div className="flex items-center justify-between mb-4 border-b border-neon_bg_light/20 pb-4">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-bold text-neon_text_light">Séance du {new Date(workout.date).toLocaleDateString('fr-FR')}</h3>
                  <span className="px-3 py-1 bg-neon_bg_light/20 text-neon_bg_light font-semibold text-xs rounded-full border border-neon_bg_light/30 shadow-inner">
                    {workout.sets?.length || 0} séries
                  </span>
                </div>
                <button onClick={() => deleteWorkout(workout.id)} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors" title="Supprimer la séance">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-2">
                {workout.sets?.length > 0 ? (
                  workout.sets.map((set: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center text-sm py-3 px-4 hover:bg-neon_bg_light/10 rounded-xl border border-transparent hover:border-neon_bg_light/20 transition-colors">
                      <div className="font-semibold text-neon_secondary uppercase tracking-widest text-xs">
                        {exercises[set.exercise_id] || `Exo ID #${set.exercise_id}`}
                      </div>
                      <div className="text-neon_text_light/80 font-medium">
                        <span className="text-neon_text_light text-lg">{set.weight}</span> kg 
                        <span className="text-neon_bg_light mx-2 text-lg">×</span> 
                        <span className="text-neon_text_light text-lg">{set.reps}</span> reps
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-neon_text_light/50">Aucune série enregistrée.</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

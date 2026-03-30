"use client";
import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2, ChevronDown, ChevronUp, Dumbbell } from "lucide-react";
import { useRouter } from "next/navigation";
import { EXERCISES } from "../exercises/exerciseData";

interface SetEntry {
  reps: number;
  weight: number;
}

interface ExerciseBlock {
  exercise_id: string;
  sets: SetEntry[];
  collapsed: boolean;
}

export default function WorkoutsBuilder() {
  const [exercises, setExercises] = useState<any[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [blocks, setBlocks] = useState<ExerciseBlock[]>([
    { exercise_id: "", sets: [{ reps: 10, weight: 60 }], collapsed: false },
  ]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("gymTrackerToken");
    if (!token) return;
    fetch("http://localhost:8000/api/exercises", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((apiData) => {
        const combined = [...apiData];
        EXERCISES.forEach((staticEx) => {
          if (!apiData.some((a: any) => a.name.toLowerCase() === staticEx.name.toLowerCase())) {
            combined.push({
              id: "CATALOG_" + staticEx.name,
              name: staticEx.name,
              target_muscle: staticEx.muscleGroup,
            });
          }
        });
        combined.sort((a: any, b: any) => a.name.localeCompare(b.name));
        setExercises(combined);
      });
  }, []);

  // --- Block-level helpers ---
  const addBlock = () =>
    setBlocks([...blocks, { exercise_id: "", sets: [{ reps: 10, weight: 60 }], collapsed: false }]);

  const removeBlock = (bIdx: number) => {
    const nb = [...blocks];
    nb.splice(bIdx, 1);
    setBlocks(nb);
  };

  const updateBlockExercise = (bIdx: number, value: string) => {
    const nb = [...blocks];
    nb[bIdx] = { ...nb[bIdx], exercise_id: value };
    setBlocks(nb);
  };

  const toggleCollapse = (bIdx: number) => {
    const nb = [...blocks];
    nb[bIdx] = { ...nb[bIdx], collapsed: !nb[bIdx].collapsed };
    setBlocks(nb);
  };

  // --- Set-level helpers ---
  const addSetToBlock = (bIdx: number) => {
    const nb = [...blocks];
    const lastSet = nb[bIdx].sets[nb[bIdx].sets.length - 1];
    nb[bIdx] = {
      ...nb[bIdx],
      sets: [...nb[bIdx].sets, { reps: lastSet?.reps ?? 10, weight: lastSet?.weight ?? 60 }],
    };
    setBlocks(nb);
  };

  const removeSetFromBlock = (bIdx: number, sIdx: number) => {
    const nb = [...blocks];
    const ns = [...nb[bIdx].sets];
    ns.splice(sIdx, 1);
    nb[bIdx] = { ...nb[bIdx], sets: ns };
    setBlocks(nb);
  };

  const updateSet = (bIdx: number, sIdx: number, field: keyof SetEntry, value: number) => {
    const nb = [...blocks];
    const ns = [...nb[bIdx].sets];
    ns[sIdx] = { ...ns[sIdx], [field]: value };
    nb[bIdx] = { ...nb[bIdx], sets: ns };
    setBlocks(nb);
  };

  // --- Save ---
  const handleSave = async () => {
    const token = localStorage.getItem("gymTrackerToken");
    if (!token) return;

    const validBlocks = blocks.filter((b) => b.exercise_id !== "" && b.sets.length > 0);
    if (validBlocks.length === 0)
      return alert("Ajoutez au moins un exercice avec une série !");

    setLoading(true);
    try {
      // 1. Resolve catalog exercises
      const resolvedBlocks: { exercise_id: number; sets: SetEntry[] }[] = [];
      const currentExercises = [...exercises];

      for (const block of validBlocks) {
        let actualId: any = block.exercise_id;
        if (typeof actualId === "string" && actualId.startsWith("CATALOG_")) {
          const exName = actualId.replace("CATALOG_", "");
          const staticEx = EXERCISES.find((e) => e.name === exName);
          if (staticEx) {
            const resEx = await fetch("http://localhost:8000/api/exercises", {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ name: staticEx.name, target_muscle: staticEx.muscleGroup }),
            });
            const newEx = await resEx.json();
            actualId = newEx.id;
          }
        }
        resolvedBlocks.push({ exercise_id: Number(actualId), sets: block.sets });
      }
      setExercises(currentExercises);

      // 2. Create workout
      const resW = await fetch("http://localhost:8000/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ date }),
      });
      if (!resW.ok) throw new Error("Erreur lors de la création de la séance");
      const workout = await resW.json();

      // 3. Add all sets
      const allSetRequests: Promise<any>[] = [];
      for (const rb of resolvedBlocks) {
        for (const s of rb.sets) {
          allSetRequests.push(
            fetch(`http://localhost:8000/api/workouts/${workout.id}/sets`, {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({
                exercise_id: rb.exercise_id,
                reps: Number(s.reps),
                weight: Number(s.weight),
              }),
            })
          );
        }
      }
      await Promise.all(allSetRequests);

      router.push("/dashboard");
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  // --- UI helpers ---
  const getExerciseName = (id: string) => {
    const ex = exercises.find((e) => String(e.id) === String(id));
    return ex?.name ?? "Exercice";
  };

  const totalSets = blocks.reduce((acc, b) => acc + b.sets.length, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight uppercase text-neon_text_light">
            Nouvelle Séance
          </h1>
          <p className="text-neon_text_light/60 mt-1">
            {blocks.length} exercice{blocks.length > 1 ? "s" : ""} · {totalSets} série{totalSets > 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-neon_secondary hover:bg-neon_tertiary disabled:opacity-50 text-neon_text_light font-bold rounded-xl transition-all shadow-[0_0_20px_-5px_var(--tw-shadow-color)] shadow-neon_secondary/50"
        >
          <Save className="w-5 h-5" />
          {loading ? "Sauvegarde..." : "Enregistrer la séance"}
        </button>
      </div>

      {/* Date */}
      <div className="bg-neon_bg_light/10 border border-neon_bg_light/20 rounded-2xl p-6 backdrop-blur-sm shadow-xl">
        <label className="block text-sm font-medium text-neon_text_light/80 mb-2">Date de la séance</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-4 py-3 w-full md:w-1/3 border border-neon_bg_light/20 rounded-xl bg-neon_bg_light/20 text-neon_text_light focus:ring-2 focus:ring-neon_bg_light transition-all custom-calendar-icon"
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `::-webkit-calendar-picker-indicator { filter: invert(1) sepia(1) saturate(5) hue-rotate(340deg); cursor: pointer; }`,
          }}
        />
      </div>

      {/* Exercise Blocks */}
      <div className="space-y-5">
        {blocks.map((block, bIdx) => (
          <div
            key={bIdx}
            className="bg-neon_bg_light/5 border border-neon_bg_light/20 rounded-2xl overflow-hidden relative group"
          >
            {/* Exercise Header */}
            <div className="flex items-center gap-3 p-5 pb-4">
              <div className="w-9 h-9 rounded-xl bg-neon_secondary/20 flex items-center justify-center flex-shrink-0">
                <Dumbbell className="w-5 h-5 text-neon_secondary" />
              </div>

              <div className="flex-1">
                <label className="block text-[10px] font-semibold text-neon_text_light/40 uppercase tracking-widest mb-1">
                  Exercice {bIdx + 1}
                </label>
                <select
                  value={block.exercise_id}
                  onChange={(e) => updateBlockExercise(bIdx, e.target.value)}
                  className="w-full px-4 py-2.5 border border-neon_bg_light/20 rounded-xl bg-neon_bg_light/20 text-neon_text_light focus:ring-2 focus:ring-neon_bg_light transition-all appearance-none text-sm"
                >
                  <option value="" disabled>
                    -- Choisir un exercice --
                  </option>
                  {exercises.map((ex) => (
                    <option key={ex.id} value={ex.id} className="text-neon_bg_darkest font-medium">
                      {ex.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1 self-end">
                <button
                  onClick={() => toggleCollapse(bIdx)}
                  className="p-2 rounded-lg hover:bg-white/10 text-neon_text_light/40 hover:text-neon_text_light transition-colors"
                  title={block.collapsed ? "Déplier" : "Replier"}
                >
                  {block.collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => removeBlock(bIdx)}
                  className="p-2 rounded-lg hover:bg-red-500/20 text-neon_text_light/40 hover:text-red-400 transition-colors"
                  title="Supprimer l'exercice"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sets table */}
            {!block.collapsed && (
              <div className="px-5 pb-5">
                <div className="bg-neon_bg_light/5 rounded-xl border border-neon_bg_light/10 overflow-hidden">
                  {/* Table header */}
                  <div className="grid grid-cols-[50px_1fr_1fr_40px] gap-2 px-4 py-2 text-[10px] font-bold text-neon_text_light/40 uppercase tracking-widest border-b border-neon_bg_light/10">
                    <span>Série</span>
                    <span>Poids (kg)</span>
                    <span>Reps</span>
                    <span></span>
                  </div>

                  {/* Set rows */}
                  {block.sets.map((set, sIdx) => (
                    <div
                      key={sIdx}
                      className="grid grid-cols-[50px_1fr_1fr_40px] gap-2 px-4 py-2 items-center border-b border-neon_bg_light/5 last:border-b-0 hover:bg-neon_bg_light/5 transition-colors"
                    >
                      <span className="text-sm font-bold text-neon_secondary">{sIdx + 1}</span>

                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={set.weight}
                        onChange={(e) => updateSet(bIdx, sIdx, "weight", parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-neon_bg_light/20 rounded-lg bg-neon_bg_light/20 text-neon_text_light text-sm focus:ring-2 focus:ring-neon_bg_light transition-all"
                      />

                      <input
                        type="number"
                        min="1"
                        value={set.reps}
                        onChange={(e) => updateSet(bIdx, sIdx, "reps", parseInt(e.target.value) || 1)}
                        className="w-full px-3 py-2 border border-neon_bg_light/20 rounded-lg bg-neon_bg_light/20 text-neon_text_light text-sm focus:ring-2 focus:ring-neon_bg_light transition-all"
                      />

                      <button
                        onClick={() => removeSetFromBlock(bIdx, sIdx)}
                        disabled={block.sets.length <= 1}
                        className="p-1.5 rounded-lg hover:bg-red-500/20 text-neon_text_light/30 hover:text-red-400 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                        title="Supprimer la série"
                      >
                        ×
                      </button>
                    </div>
                  ))}

                  {/* Add set row */}
                  <button
                    onClick={() => addSetToBlock(bIdx)}
                    className="w-full py-2.5 text-xs font-semibold text-neon_accent_muted hover:text-neon_text_light hover:bg-neon_bg_light/10 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter une série
                  </button>
                </div>
              </div>
            )}

            {/* Collapsed summary */}
            {block.collapsed && (
              <div className="px-5 pb-4">
                <p className="text-xs text-neon_text_light/40">
                  {block.sets.length} série{block.sets.length > 1 ? "s" : ""} ·{" "}
                  {block.exercise_id ? getExerciseName(block.exercise_id) : "Aucun exercice"}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add exercise button */}
      <button
        onClick={addBlock}
        className="w-full flex justify-center items-center gap-2 py-5 border-2 border-dashed border-neon_bg_light/30 rounded-2xl text-neon_accent_muted hover:text-neon_text_light hover:border-neon_bg_light/60 hover:bg-neon_bg_light/10 transition-all font-semibold uppercase tracking-wider text-sm"
      >
        <Plus className="w-5 h-5" />
        Ajouter un exercice
      </button>
    </div>
  );
}

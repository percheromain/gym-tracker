"use client";
import React, { useState } from "react";
import { Search, X, Dumbbell, ChevronRight, Play, ExternalLink, Filter } from "lucide-react";
import { EXERCISES, MUSCLE_GROUPS, EQUIPMENT_TYPES, DIFFICULTY_COLORS, MUSCLE_GROUP_COLORS, ExerciseItem } from "./exerciseData";
import BodyMap from "./BodyMap";

export default function ExercisesPage() {
  const [search, setSearch] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState<string | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<ExerciseItem | null>(null);

  const filtered = EXERCISES.filter((ex) => {
    if (search && !ex.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (selectedMuscle && ex.muscleGroup !== selectedMuscle) return false;
    if (selectedEquipment && ex.equipment !== selectedEquipment) return false;
    if (selectedDifficulty && ex.difficulty !== selectedDifficulty) return false;
    return true;
  });

  const handleMuscleClick = (muscle: string) => {
    setSelectedMuscle(selectedMuscle === muscle ? null : muscle);
  };

  const activeFilters = [selectedMuscle, selectedEquipment, selectedDifficulty].filter(Boolean).length;

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.5px" }}>
          Catalogue d&apos;Exercices
        </h1>
        <p style={{ color: "rgba(253,240,213,0.6)", marginTop: 4, fontSize: 15 }}>
          {EXERCISES.length} exercices avec instructions détaillées et vidéos de démonstration
        </p>
      </div>

      <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
        {/* Left Panel: Body Map + Filters */}
        <div style={{ width: 400, flexShrink: 0 }}>
          {/* Body Map */}
          <div style={{
            background: "rgba(102,155,188,0.1)",
            border: "1px solid rgba(102,155,188,0.2)",
            borderRadius: 16,
            padding: "16px 12px",
            marginBottom: 16,
          }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "#fdf0d5", marginBottom: 8, textAlign: "center" }}>
              Cliquez sur un muscle pour filtrer
            </p>
            <BodyMap selectedMuscle={selectedMuscle} onMuscleClick={handleMuscleClick} />
            {selectedMuscle && (
              <div style={{ textAlign: "center", marginTop: 8 }}>
                <button
                  onClick={() => setSelectedMuscle(null)}
                  style={{
                    fontSize: 12, color: "#c1121f", background: "rgba(193,18,31,0.1)",
                    border: "1px solid rgba(193,18,31,0.3)", borderRadius: 8, padding: "4px 12px",
                    cursor: "pointer",
                  }}
                >
                  ✕ Réinitialiser: {selectedMuscle}
                </button>
              </div>
            )}
          </div>

          {/* Equipment Filter */}
          <div style={{
            background: "rgba(102,155,188,0.1)",
            border: "1px solid rgba(102,155,188,0.2)",
            borderRadius: 16,
            padding: 16,
            marginBottom: 16,
          }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "#fdf0d5", marginBottom: 10 }}>
              Équipement
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {EQUIPMENT_TYPES.map((eq) => (
                <button
                  key={eq}
                  onClick={() => setSelectedEquipment(selectedEquipment === eq ? null : eq)}
                  style={{
                    fontSize: 12,
                    padding: "5px 10px",
                    borderRadius: 8,
                    border: selectedEquipment === eq ? "1px solid #c1121f" : "1px solid rgba(102,155,188,0.2)",
                    background: selectedEquipment === eq ? "rgba(193,18,31,0.2)" : "rgba(102,155,188,0.1)",
                    color: selectedEquipment === eq ? "#fdf0d5" : "#9ca3af",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  {eq}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Filter */}
          <div style={{
            background: "rgba(102,155,188,0.1)",
            border: "1px solid rgba(102,155,188,0.2)",
            borderRadius: 16,
            padding: 16,
          }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "#fdf0d5", marginBottom: 10 }}>
              Difficulté
            </p>
            <div style={{ display: "flex", gap: 6 }}>
              {(["Débutant", "Intermédiaire", "Avancé"] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDifficulty(selectedDifficulty === d ? null : d)}
                  style={{
                    fontSize: 12,
                    padding: "5px 12px",
                    borderRadius: 8,
                    border: selectedDifficulty === d
                      ? `1px solid ${DIFFICULTY_COLORS[d]}`
                      : "1px solid rgba(102,155,188,0.2)",
                    background: selectedDifficulty === d
                      ? `${DIFFICULTY_COLORS[d]}22`
                      : "rgba(102,155,188,0.1)",
                    color: selectedDifficulty === d ? DIFFICULTY_COLORS[d] : "#9ca3af",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Muscle Groups List */}
          <div style={{
            background: "rgba(102,155,188,0.1)",
            border: "1px solid rgba(102,155,188,0.2)",
            borderRadius: 16,
            padding: 16,
            marginTop: 16,
          }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "#fdf0d5", marginBottom: 10 }}>
              Groupes musculaires
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {MUSCLE_GROUPS.map((mg) => {
                const count = EXERCISES.filter(e => e.muscleGroup === mg).length;
                return (
                  <button
                    key={mg}
                    onClick={() => handleMuscleClick(mg)}
                    style={{
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                      padding: "8px 12px", borderRadius: 10, border: "none",
                      background: selectedMuscle === mg ? "rgba(99,102,241,0.15)" : "transparent",
                      color: selectedMuscle === mg ? "#fdf0d5" : "#d1d5db",
                      cursor: "pointer", fontSize: 13, textAlign: "left",
                      transition: "all 0.2s",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{
                        width: 8, height: 8, borderRadius: "50%",
                        background: MUSCLE_GROUP_COLORS[mg] || "#6366f1",
                      }} />
                      {mg}
                    </span>
                    <span style={{ fontSize: 11, color: "#6b7280" }}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Panel: Search + Exercise Grid */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Search Bar */}
          <div style={{ position: "relative", marginBottom: 16 }}>
            <Search style={{
              position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)",
              width: 18, height: 18, color: "#6b7280",
            }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un exercice..."
              style={{
                width: "100%", padding: "12px 16px 12px 42px",
                borderRadius: 12, border: "1px solid rgba(102,155,188,0.2)",
                background: "rgba(0,0,0,0.4)", color: "white", fontSize: 14,
                outline: "none",
              }}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                style={{
                  position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", color: "#6b7280", cursor: "pointer",
                }}
              >
                <X style={{ width: 16, height: 16 }} />
              </button>
            )}
          </div>

          {/* Active Filters Summary */}
          {activeFilters > 0 && (
            <div style={{
              display: "flex", alignItems: "center", gap: 8, marginBottom: 12,
              fontSize: 13, color: "rgba(253,240,213,0.6)",
            }}>
              <Filter style={{ width: 14, height: 14 }} />
              <span>{filtered.length} exercices trouvés</span>
              <button
                onClick={() => {
                  setSelectedMuscle(null);
                  setSelectedEquipment(null);
                  setSelectedDifficulty(null);
                }}
                style={{
                  marginLeft: "auto", fontSize: 12, color: "#ef4444",
                  background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
                  borderRadius: 6, padding: "3px 10px", cursor: "pointer",
                }}
              >
                Tout effacer
              </button>
            </div>
          )}

          {/* Exercise Grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: 12,
          }}>
            {filtered.map((ex) => (
              <div
                key={ex.id}
                onClick={() => setSelectedExercise(ex)}
                style={{
                  padding: 16, borderRadius: 14,
                  border: "1px solid rgba(255,255,255,0.06)",
                  background: "rgba(255,255,255,0.02)",
                  cursor: "pointer",
                  transition: "all 0.25s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                  e.currentTarget.style.borderColor = "rgba(193,18,31,0.3)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.02)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: `${MUSCLE_GROUP_COLORS[ex.muscleGroup] || "#6366f1"}20`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <Dumbbell style={{ width: 18, height: 18, color: MUSCLE_GROUP_COLORS[ex.muscleGroup] || "#6366f1" }} />
                  </div>
                  <ChevronRight style={{ width: 16, height: 16, color: "#4b5563" }} />
                </div>
                <h4 style={{ fontWeight: 700, fontSize: 14, color: "white", marginBottom: 4 }}>{ex.name}</h4>
                <p style={{ fontSize: 12, color: "rgba(253,240,213,0.6)", marginBottom: 10, lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {ex.description}
                </p>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <span style={{
                    fontSize: 10, padding: "2px 8px", borderRadius: 6,
                    background: `${MUSCLE_GROUP_COLORS[ex.muscleGroup] || "#6366f1"}20`,
                    color: MUSCLE_GROUP_COLORS[ex.muscleGroup] || "#6366f1",
                    fontWeight: 600,
                  }}>
                    {ex.muscleGroup}
                  </span>
                  <span style={{
                    fontSize: 10, padding: "2px 8px", borderRadius: 6,
                    background: `${DIFFICULTY_COLORS[ex.difficulty]}18`,
                    color: DIFFICULTY_COLORS[ex.difficulty],
                    fontWeight: 600,
                  }}>
                    {ex.difficulty}
                  </span>
                  <span style={{
                    fontSize: 10, padding: "2px 8px", borderRadius: 6,
                    background: "rgba(102,155,188,0.15)",
                    color: "rgba(253,240,213,0.6)",
                  }}>
                    {ex.equipment}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div style={{
              textAlign: "center", padding: "48px 24px",
              border: "1px solid rgba(102,155,188,0.15)", borderRadius: 16,
              background: "rgba(255,255,255,0.01)",
            }}>
              <Dumbbell style={{ width: 40, height: 40, color: "#374151", margin: "0 auto 12px" }} />
              <p style={{ color: "#6b7280", fontSize: 15 }}>Aucun exercice trouvé</p>
              <p style={{ color: "#4b5563", fontSize: 13, marginTop: 4 }}>Essayez de modifier vos filtres</p>
            </div>
          )}
        </div>
      </div>

      {/* Exercise Detail Modal */}
      {selectedExercise && (
        <div
          onClick={() => setSelectedExercise(null)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
            backdropFilter: "blur(8px)", display: "flex", alignItems: "center",
            justifyContent: "center", zIndex: 1000, padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#111118", border: "1px solid rgba(102,155,188,0.2)",
              borderRadius: 20, width: "100%", maxWidth: 640,
              maxHeight: "85vh", overflowY: "auto", padding: 0,
              boxShadow: "0 25px 60px rgba(0,0,0,0.6)",
            }}
          >
            {/* Video */}
            <div style={{
              width: "100%", aspectRatio: "16/9", borderRadius: "20px 20px 0 0",
              overflow: "hidden", background: "#000",
            }}>
              <iframe
                src={`https://www.youtube.com/embed/${selectedExercise.videoId}`}
                style={{ width: "100%", height: "100%", border: "none" }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={selectedExercise.name}
              />
            </div>

            <div style={{ padding: "24px 28px 28px" }}>
              {/* Title + Badges */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                <span style={{
                  fontSize: 11, padding: "3px 10px", borderRadius: 6,
                  background: `${MUSCLE_GROUP_COLORS[selectedExercise.muscleGroup]}22`,
                  color: MUSCLE_GROUP_COLORS[selectedExercise.muscleGroup],
                  fontWeight: 700,
                }}>
                  {selectedExercise.muscleGroup}
                </span>
                <span style={{
                  fontSize: 11, padding: "3px 10px", borderRadius: 6,
                  background: `${DIFFICULTY_COLORS[selectedExercise.difficulty]}18`,
                  color: DIFFICULTY_COLORS[selectedExercise.difficulty],
                  fontWeight: 700,
                }}>
                  {selectedExercise.difficulty}
                </span>
                <span style={{
                  fontSize: 11, padding: "3px 10px", borderRadius: 6,
                  background: "rgba(255,255,255,0.06)", color: "#d1d5db",
                }}>
                  {selectedExercise.equipment}
                </span>
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: "white", marginBottom: 8 }}>
                {selectedExercise.name}
              </h2>
              <p style={{ fontSize: 14, color: "rgba(253,240,213,0.6)", lineHeight: 1.6, marginBottom: 20 }}>
                {selectedExercise.description}
              </p>

              {/* Secondary muscles */}
              {selectedExercise.secondaryMuscles.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: "#fdf0d5", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    Muscles secondaires
                  </h3>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {selectedExercise.secondaryMuscles.map((m) => (
                      <span key={m} style={{
                        fontSize: 11, padding: "3px 10px", borderRadius: 6,
                        background: "rgba(102,155,188,0.15)", color: "rgba(253,240,213,0.6)",
                      }}>
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Instructions */}
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: "#fdf0d5", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Instructions
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {selectedExercise.instructions.map((step, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                      <span style={{
                        minWidth: 24, height: 24, borderRadius: 8,
                        background: "rgba(99,102,241,0.15)", color: "#c1121f",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 12, fontWeight: 700, flexShrink: 0,
                      }}>
                        {i + 1}
                      </span>
                      <p style={{ fontSize: 13, color: "#d1d5db", lineHeight: 1.5 }}>{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tips */}
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: "#fdf0d5", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  💡 Conseils
                </h3>
                <div style={{
                  background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)",
                  borderRadius: 12, padding: 14,
                }}>
                  {selectedExercise.tips.map((tip, i) => (
                    <p key={i} style={{ fontSize: 13, color: "#fcd34d", lineHeight: 1.5, marginBottom: i < selectedExercise.tips.length - 1 ? 6 : 0 }}>
                      • {tip}
                    </p>
                  ))}
                </div>
              </div>

              {/* YouTube Link */}
              <a
                href={`https://www.youtube.com/watch?v=${selectedExercise.videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex", alignItems: "center", gap: 8,
                  padding: "10px 18px", borderRadius: 10,
                  background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
                  color: "#fca5a5", fontSize: 13, fontWeight: 600,
                  textDecoration: "none", transition: "all 0.2s",
                }}
              >
                <Play style={{ width: 16, height: 16 }} />
                Voir sur YouTube
                <ExternalLink style={{ width: 12, height: 12 }} />
              </a>

              {/* Close */}
              <button
                onClick={() => setSelectedExercise(null)}
                style={{
                  display: "block", width: "100%", marginTop: 16,
                  padding: "12px", borderRadius: 10, border: "1px solid rgba(102,155,188,0.2)",
                  background: "rgba(102,155,188,0.1)", color: "rgba(253,240,213,0.6)",
                  fontSize: 14, cursor: "pointer", transition: "all 0.2s",
                }}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

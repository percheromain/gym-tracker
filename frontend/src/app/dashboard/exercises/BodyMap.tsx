"use client";
import React from "react";
import Model from "react-body-highlighter";

interface BodyMapProps {
  selectedMuscle: string | null;
  onMuscleClick: (muscle: string) => void;
}

const MUSCLE_MAPPING: Record<string, string[]> = {
  "Pectoraux": ["chest"],
  "Dos": ["upper-back", "lower-back", "trapezius"],
  "Épaules": ["front-deltoids", "back-deltoids"],
  "Biceps": ["biceps"],
  "Triceps": ["triceps"],
  "Quadriceps": ["quadriceps"],
  "Ischio-jambiers": ["hamstring"],
  "Mollets": ["calves"],
  "Abdominaux": ["abs", "obliques"],
  "Fessiers": ["gluteal"]
};

// Create a reverse mapping for clicks
const REVERSE_MUSCLE_MAPPING: Record<string, string> = {};
for (const [fr, enArr] of Object.entries(MUSCLE_MAPPING)) {
  for (const en of enArr) {
    REVERSE_MUSCLE_MAPPING[en] = fr;
  }
}

export default function BodyMap({ selectedMuscle, onMuscleClick }: BodyMapProps) {
  // If a muscle is selected, glow it with our neon tertiary color
  const data = selectedMuscle 
    ? [{ name: "Sélection", muscles: MUSCLE_MAPPING[selectedMuscle] || [] }] 
    : [];

  const handleClick = React.useCallback(
    ({ muscle }: { muscle: string }) => {
      const frMuscle = REVERSE_MUSCLE_MAPPING[muscle];
      if (frMuscle) {
        onMuscleClick(frMuscle);
      }
    },
    [onMuscleClick]
  );

  return (
    <div className="body-map-container" style={{ display: "flex", gap: "10px", justifyContent: "center", alignItems: "center", width: "100%", height: "280px" }}>
      {/* Front Model */}
      <div style={{ flex: 1, height: "100%" }}>
        <Model
          type="anterior"
          data={data as any}
          highlightedColors={["#F10086", "#F582A7"]} // Neon pink mapping
          style={{ width: "100%", height: "100%", cursor: "pointer", filter: selectedMuscle ? "drop-shadow(0 0 8px rgba(241,0,134,0.6))" : "none" }}
          onClick={handleClick}
        />
      </div>
      
      {/* Back Model */}
      <div style={{ flex: 1, height: "100%" }}>
        <Model
          type="posterior"
          data={data as any}
          highlightedColors={["#F10086", "#F582A7"]}
          style={{ width: "100%", height: "100%", cursor: "pointer", filter: selectedMuscle ? "drop-shadow(0 0 8px rgba(241,0,134,0.6))" : "none" }}
          onClick={handleClick}
        />
      </div>
    </div>
  );
}

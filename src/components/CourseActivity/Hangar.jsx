import React, { useState } from "react";
import {
  FiActivity,
  FiAward,
  FiBookOpen,
  FiCalendar,
  FiCheck,
  FiCloud,
  FiCompass,
  FiDatabase,
  FiEye,
  FiFilter,
  FiHeart,
  FiList,
  FiMap,
  FiMoon,
  FiSearch,
  FiShield,
  FiStar,
  FiZap,
} from "react-icons/fi";
import Sky from "./Sky";

// Picks edit the same project brief that the learner can type and build from.
const upgrades = {
  tutorial: [
    [FiCompass, "A trip planner", "Un planificador de viajes"],
    [FiBookOpen, "A flashcard tutor", "Un tutor con tarjetas"],
    [FiHeart, "A habit tracker", "Un registro de hábitos"],
  ],
  1: [
    [FiFilter, "Filter by category", "Filtrar por categoría"],
    [FiAward, "Award points", "Dar puntos"],
    [FiActivity, "Track a streak", "Registrar una racha"],
  ],
  2: [
    [FiStar, "Save favorites", "Guardar favoritos"],
    [FiDatabase, "Create user profiles", "Crear perfiles"],
    [FiList, "Group items into lists", "Agrupar elementos en listas"],
  ],
  3: [
    [FiSearch, "Live search", "Búsqueda en vivo"],
    [FiCalendar, "Calendar view", "Vista de calendario"],
    [FiMoon, "Dark mode", "Modo oscuro"],
  ],
  4: [
    [FiCloud, "Sync status", "Estado de sincronización"],
    [FiShield, "Sign-in screen", "Pantalla de acceso"],
    [FiZap, "Retry failed requests", "Reintentar solicitudes fallidas"],
  ],
  5: [
    [FiMap, "Welcome tour", "Recorrido de bienvenida"],
    [FiEye, "Accessibility settings", "Ajustes de accesibilidad"],
    [FiAward, "Completion badges", "Insignias de logros"],
  ],
};
export default function Hangar({
  step,
  es,
  idea,
  setIdea,
  disabled,
  built,
  onBuild,
}) {
  const cards = upgrades[step.group];
  const [pick, setPick] = useState(null);
  const label = (i) => cards[i][es ? 2 : 1];
  const active = pick !== null && idea.endsWith(label(pick)) ? pick : null;
  const start = step.group === "tutorial";
  function install(i) {
    const base = (
      active === null
        ? idea
        : idea.slice(0, -label(active).length).replace(/ · $/, "")
    ).trim();
    const next = i === active ? null : i;
    setPick(next);
    setIdea([base, next === null ? "" : label(i)].filter(Boolean).join(" · "));
  }
  return (
    <section className="ca-shell" data-game="hangar" aria-label={step.title}>
      <Sky
        step={step}
        es={es}
        solved={built}
        progress={[Number(!!idea.trim()), 1]}
      >
        {start
          ? es
            ? "Elige un proyecto o inventa uno."
            : "Pick a project or invent your own."
          : es
            ? "Instala una mejora o diseña la tuya."
            : "Install an upgrade or design your own."}
      </Sky>
      <div className="ca-body">
        <div className="play-modules">
          {cards.map(([Icon], i) => (
            <button
              disabled={disabled}
              key={i}
              aria-pressed={active === i}
              onClick={() => install(i)}
            >
              {active === i ? <FiCheck /> : <Icon />}
              {label(i)}
            </button>
          ))}
        </div>
        <label className="play-message">
          {es ? "Tu diseño editable" : "Your editable blueprint"}
          <textarea
            rows={3}
            value={idea}
            disabled={disabled}
            placeholder={
              es
                ? "Nombre y función de tu app"
                : "Name your app and describe what it does"
            }
            onChange={(e) => setIdea(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                idea.trim() &&
                !disabled &&
                !built
              ) {
                e.preventDefault();
                onBuild();
              }
            }}
          />
        </label>
        <p>
          {built
            ? es
              ? "Tu app está lista. Pruébala abajo."
              : "Your app is ready. Try it below."
            : es
              ? "El botón de abajo construye la app con este diseño."
              : "Use the build button below to turn this blueprint into your app."}
        </p>
      </div>
    </section>
  );
}

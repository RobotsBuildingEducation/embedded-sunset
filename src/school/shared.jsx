import React, { useEffect, useRef, useState } from "react";
import {
  Button,
  Input,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Portal,
} from "@chakra-ui/react";
import { FiChevronDown } from "react-icons/fi";
import { soundManager } from "../utility/soundManager.js";
import { Boil, oval, penCurve } from "./Ink.jsx";
import { SproutVisor } from "./Robots.jsx";
import { UI, lang } from "./story.js";

// Pieces both school stages share: the 2D sketch and the 3D school.

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export const play = (name) => {
  try {
    soundManager?.play?.(name);
  } catch {
    /* sound is optional */
  }
};

export function useViewport() {
  const read = () => ({
    w: typeof window === "undefined" ? 1024 : window.innerWidth,
    h: typeof window === "undefined" ? 768 : window.innerHeight,
  });
  const [view, setView] = useState(read);
  useEffect(() => {
    const onResize = () => setView(read());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return view;
}

// The app's action bar floats over the school. This reports how much of
// the bottom of the screen it covers, once its height settles, so the
// board, the story and the camera can keep clear of it. `resting` is the
// cover of the bar alone, without an open answer report. Both start at the
// bar's real size, so nothing moves once it has been measured.
const BAR_AT_REST = (width) => (width < 480 ? 84 : width < 768 ? 92 : 96);

export function useBarCover() {
  const [cover, setCover] = useState(() => BAR_AT_REST(window.innerWidth));
  const [resting, setResting] = useState(cover);
  useEffect(() => {
    let observed = null;
    let timer = 0;
    const measure = () => {
      const bar = observed?.isConnected ? observed : null;
      const top = bar ? bar.getBoundingClientRect().top : window.innerHeight;
      const next = bar ? Math.max(0, Math.round((window.innerHeight - top) / 4) * 4) : 0;
      setCover((current) => (Math.abs(current - next) < 6 ? current : next));
      // A report that is still closing says nothing about the bar at rest.
      const closed = bar?.dataset.state === "idle" && !bar.querySelector('[role="status"]');
      if (closed) setResting((current) => (Math.abs(current - next) < 6 ? current : next));
    };
    const settle = () => {
      clearTimeout(timer);
      timer = setTimeout(measure, 160);
    };
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(settle);
    const attach = () => {
      const bar = document.querySelector("[data-action-bar]");
      if (bar === observed) return;
      if (observed) resize?.unobserve(observed);
      observed = bar;
      if (bar) resize?.observe(bar);
      settle();
    };
    attach();
    const poll = setInterval(attach, 400);
    window.addEventListener("resize", settle);
    return () => {
      clearInterval(poll);
      clearTimeout(timer);
      resize?.disconnect();
      window.removeEventListener("resize", settle);
    };
  }, []);
  return { cover, resting };
}

// While the school is on screen the app's own controls wear its skin.
export function useSchoolSkin() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("sk-lock", "sk-school");
    return () => root.classList.remove("sk-lock", "sk-school");
  }, []);
}

// The school's typeface: Rubik, a sturdy sans with slightly rounded corners
// that suits the toon-shaded site and stays easy to read at small sizes.
export function useSchoolFont() {
  useEffect(() => {
    if (typeof document === "undefined" || document.getElementById("sk-school-font")) return;
    const link = document.createElement("link");
    link.id = "sk-school-font";
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Rubik:wght@400..900&display=swap";
    document.head.appendChild(link);
  }, []);
}

export function Typewriter({ text, speed = 18 }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!text) return undefined;
    if (reducedMotion()) {
      setCount(text.length);
      return undefined;
    }
    setCount(0);
    let frame;
    const started = performance.now();
    const tick = (now) => {
      const next = Math.min(text.length, Math.floor((now - started) / speed));
      setCount(next);
      if (next < text.length) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, speed]);
  return (
    <>
      <span aria-hidden="true">
        {text.slice(0, count)}
        <span className="sk-type-rest">{text.slice(count)}</span>
      </span>
      <span className="sk-sr">{text}</span>
    </>
  );
}

// Sprout's eyes and flower, at the top of its screen while you work on it.
export function ScreenFace({ mood }) {
  return (
    <svg className={"sk-screenface is-" + mood} viewBox="0 0 120 44" width="124" height="45" aria-hidden="true">
      <Boil
        seed={3}
        depKey={mood}
        art={(rnd) => {
          const sad = mood === "sad";
          const out = [];
          out.push(penCurve(rnd, sad ? [[60, 44], [56, 30], [44, 24], [36, 28]] : [[60, 44], [58, 28], [63, 16], [68, 9]], "sk-stem"));
          const flower = sad ? [34, 30] : [68, 8];
          for (let i = 0; i < 5; i += 1) {
            const a = (i / 5) * Math.PI * 2 - 0.3;
            out.push(...oval(rnd, flower[0] + Math.cos(a) * 6, flower[1] + Math.sin(a) * 6 + (sad ? 2 : 0), 4.2, 3.4, "pink"));
          }
          out.push(...oval(rnd, flower[0], flower[1] + (sad ? 1 : 0), 3.4, 3.4, "yellow"));
          out.push(
            <SproutVisor key="visor" x={60} y={29} w={98} mood={mood} />,
          );
          return out;
        }}
      />
    </svg>
  );
}

export function Bubble({ text, who, side = "left", tone = "", children }) {
  if (!text && !children) return null;
  return (
    <div className={`sk-bubble is-${side}` + (tone ? " is-" + tone : "")}>
      {who && <span className="sk-bubble-who">{who}</span>}
      {text && (
        <p aria-live="polite">
          <Typewriter key={text} text={text} />
        </p>
      )}
      {children}
    </div>
  );
}

// The title chip's progress through the wing: finished jobs fill the bar and
// the job at hand glows ahead of them until its part is built.
export function JobProgress({ job, built = false, language = "en" }) {
  if (!job) return null;
  const total = Math.max(1, job.total || 1);
  const here = Math.min(total, job.position + 1);
  const done = Math.min(total, job.position + (built ? 1 : 0));
  const label = language === "es" ? `Pregunta ${here} de ${total}` : `Question ${here} of ${total}`;
  return (
    <span
      className={"sk-hud-progress" + (done === total ? " is-full" : "")}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      aria-valuetext={label}
      title={label}
      style={{ "--done": done / total, "--here": here / total }}
    >
      <span className="sk-hud-progress-here" />
      <span className="sk-hud-progress-fill" />
    </span>
  );
}

// Room for the Back button, below the school being looked at.
export const LOOK_INSET = 84;

// Looking around the school: each building one can walk up to is a button
// laid over the picture, and one more button steps back out.
export function LookAround({ place, spots, language = "en", onPick, onBack }) {
  const ui = UI[lang(language)];
  const back = useRef(null);
  useEffect(() => {
    back.current?.focus({ preventScroll: true });
  }, [place]);
  const step = useRef(onBack);
  step.current = onBack;
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") step.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <section className="sk-look" aria-label={ui.look}>
      {spots.map(({ id, to, ...box }) => (
        <button key={id} type="button" className="sk-look-spot" style={box} aria-label={ui.places[to]} onClick={() => onPick(to)} />
      ))}
      <button ref={back} type="button" className="sk-primary sk-look-back" onClick={onBack}>
        ← {ui.lookBack}
      </button>
    </section>
  );
}

export const MapIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" />
  </svg>
);
export const ClassicIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 5h14M5 10h14M5 15h9M5 20h6" />
  </svg>
);

// Labels used inside the tools.
export function QuestionJumpMenu({ steps = [], stepIndex = 0, language = "en", onJump, canJump }) {
  const [search, setSearch] = useState("");
  if (!onJump || !steps.length) return null;
  const es = language === "es";
  const current = steps[stepIndex];
  const currentLabel = `${stepIndex > 0 ? `${stepIndex}. ` : ""}${current?.title || (es ? `Pregunta ${stepIndex}` : `Question ${stepIndex}`)}`;
  const term = search.trim().toLowerCase();
  const filtered = steps
    .map((s, idx) => ({ s, idx }))
    .filter(({ s, idx }) => {
      if (!term) return true;
      return String(idx).includes(term) || String(s?.title || "").toLowerCase().includes(term);
    });

  return (
    <div className="sk-jump-wrap">
      <Menu isLazy autoSelect={false} placement="bottom-start" onClose={() => setSearch("")}>
        <MenuButton
          as={Button}
          size="sm"
          variant="outline"
          rightIcon={<FiChevronDown aria-hidden="true" />}
          className="sk-jump-btn"
          maxW="100%"
          textAlign="left"
          fontWeight="600"
          borderWidth="2px"
          borderColor="var(--sk-line)"
          bg="var(--sk-paper-2)"
          color="var(--sk-ink)"
          boxShadow="2px 2px 0 var(--sk-shadow-ink)"
          _hover={{ bg: "var(--sk-highlight)" }}
          _active={{ bg: "var(--sk-highlight)" }}
        >
          <span className="sk-jump-label">{currentLabel}</span>
        </MenuButton>
        <Portal>
          <MenuList
            zIndex={1500}
            maxH="320px"
            w="min(340px, calc(100vw - 32px))"
            overflowY="auto"
            p={2}
            borderWidth="2px"
            borderRadius="14px"
          >
            <Input
              size="sm"
              mb={2}
              placeholder={es ? "Buscar preguntas…" : "Search questions…"}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => event.stopPropagation()}
            />
            {filtered.map(({ s, idx }) => {
              const allowed = !canJump || canJump(idx) || idx === stepIndex;
              const isCurrent = idx === stepIndex;
              const label = `${idx > 0 ? `${idx}. ` : ""}${s?.title || (es ? `Pregunta ${idx}` : `Question ${idx}`)}`;
              return (
                <MenuItem
                  key={idx}
                  isDisabled={!allowed}
                  fontWeight={isCurrent ? "700" : "500"}
                  bg={isCurrent ? "blackAlpha.100" : undefined}
                  borderRadius="8px"
                  px={3.5}
                  py={2.5}
                  whiteSpace="normal"
                  onClick={() => {
                    play("click");
                    setSearch("");
                    onJump(idx);
                  }}
                >
                  {label}
                </MenuItem>
              );
            })}
          </MenuList>
        </Portal>
      </Menu>
    </div>
  );
}

export const DEVICE_UI = {
  en: {
    pickOne: "Choose one",
    lightAll: "Choose every true block",
    plugsLeft: "Wires",
    socketsRight: "Terminals",
    disconnect: "Tap to unplug",
    pickPlug: "Tap a wire, then its terminal. Or drag the wire across.",
    train: "Start",
    pool: "Blocks",
    remove: "Tap to take it off the chain",
    trainHint: "Tap the blocks in order. Tap a chained block to take it off.",
    stackHint: "Drag a brick by its handle, or use the arrows.",
    moveUp: "Move up",
    moveDown: "Move down",
    output: "Sprout will print",
    typeHere: "Type here",
  },
  es: {
    pickOne: "Elige una",
    lightAll: "Elige cada bloque verdadero",
    plugsLeft: "Cables",
    socketsRight: "Terminales",
    disconnect: "Toca para desconectar",
    pickPlug: "Toca un cable y luego su terminal. O arrastra el cable.",
    train: "Inicio",
    pool: "Bloques",
    remove: "Toca para quitarlo de la cadena",
    trainHint: "Toca los bloques en orden. Toca uno encadenado para quitarlo.",
    stackHint: "Arrastra un ladrillo por su asa o usa las flechas.",
    moveUp: "Subir",
    moveDown: "Bajar",
    output: "Sprout mostrará",
    typeHere: "Escribe aquí",
  },
};

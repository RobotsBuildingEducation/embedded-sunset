import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useColorMode } from "@chakra-ui/react";
import { WingBadge } from "./Storyboard.jsx";
import SproutNote from "./SproutNote.jsx";
import CheckIn, { DEFAULT_SHIFT, checkInAction } from "./CheckIn.jsx";
import { BitBlock, CrewBot } from "./Robots.jsx";
import CodeSlab from "./Code.jsx";
import { AssemblyRack, LanternRack, PatchBay, PowerCells, RailYard, Scanner, SocketBoard } from "./Devices.jsx";
import { SchoolWorld } from "./three/scene.js";
import { STATIONS, buildPlan, exhibitFor } from "./plan.js";
import { CREW, PROLOGUE, STORYBOARDS, UI, WINGS, crewLine, lang, toolFor } from "./story.js";
import { directionFor } from "./jobs.js";
import { buildCampus } from "./campus.js";
import { deviceFor, initialValue } from "./devices.js";
import { markMiss, markRepaired, readFurthest, readPatches, writeFurthest } from "./progress.js";
import { getQuestionType } from "../utility/questionTypes.js";
import {
  ClassicIcon,
  DEVICE_UI,
  JobProgress,
  MapIcon,
  ScreenFace,
  Typewriter,
  play,
  useBarCover,
  useSchoolFont,
  useSchoolSkin,
  useViewport,
} from "./shared.jsx";
import "./school.css";
import "./stage3d.css";

// Lessons are built on the outdoor campus. The map looks down
// on that same site and indexes the individual answers. The app still owns
// grading, editors and the action bar; the bar stays on screen in every
// scene, and during a story its button is the story's next step.
const IN_BOARD = new Set(["scanner", "sockets", "assembly"]);

function answerLines(spec) {
  switch (spec.form) {
    case "crates":
    case "chain":
    case "bricks":
      return spec.items;
    case "wires":
      return spec.pairs.map((pair) => `${pair.left} → ${pair.right}`);
    default:
      return spec.lines || [];
  }
}

export default function Stage3D({
  step,
  steps = [],
  stepsEn,
  stepIndex = 0,
  language = "en",
  value,
  onChange,
  isCorrect = null,
  isSending = false,
  onToggleClassic,
  example = null,
  cloud = { state: "off", notes: null, onAsk: null },
  intro = null,
  checkIn = null,
  onStoryAction,
  answer,
  onShotChange,
  onJump,
  canJump,
  onPractice,
  onFallback,
  demo = false,
  autoStart = demo,
  children,
}) {
  useSchoolFont();
  const { colorMode } = useColorMode();
  const dark = colorMode === "dark";
  const l = lang(language);
  const ui = UI[l];
  const view = useViewport();
  const narrow = view.w < 720;
  const wide = view.w >= 900;
  const type = getQuestionType(step);
  const device = deviceFor(step);
  const plan = useMemo(() => buildPlan(steps, stepsEn || steps), [steps, stepsEn]);
  const job = plan.jobs[stepIndex] || null;
  const campus = useMemo(() => buildCampus(steps), [steps]);
  const chapter = job?.chapter || "tutorial";
  const wing = WINGS[chapter] || WINGS.tutorial;
  const crew = wing.crew;
  const isIntro = chapter === "introduction" || Boolean(step?.isStudyGuide);
  const opening = Boolean(intro?.show || checkIn) && !isIntro;
  const question = step?.question || {};
  const seed = `${l}-${stepIndex}-${step?.title}`;
  const tool = toolFor(type, language);
  const stationName = STATIONS[job?.station]?.name[l] || "";
  const direction = directionFor(job);
  const part = campus.jobs[stepIndex]?.parts[0];
  const partLabel = part?.label[l] || stationName;
  const title = partLabel.charAt(0).toUpperCase() + partLabel.slice(1);

  /* ---------------------------------------------------------- scenes */

  const firstShot = () => (isIntro || opening ? "story" : isCorrect === true ? "done" : "arrive");
  const [shot, setShot] = useState(firstShot);
  const [beat, setBeat] = useState(0);
  const [boardReady, setBoardReady] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [mapRoom, setMapRoom] = useState(job?.room ?? 0);
  const [mapStation, setMapStation] = useState(null);
  const [installing, setInstalling] = useState(false);
  const [wingDone, setWingDone] = useState(false);
  const [cue, setCue] = useState("");
  const [jam, setJam] = useState(false);
  const [patches, setPatches] = useState(() => demo ? new Set() : readPatches(language));
  const [repaired, setRepaired] = useState(false);
  const [choice, setChoice] = useState(DEFAULT_SHIFT);
  const missed = useRef(false);
  const jobKey = `${l}:${stepIndex}`;
  const lastJob = useRef(jobKey);
  const changingJob = lastJob.current !== jobKey;

  useEffect(() => {
    if (lastJob.current === jobKey) return;
    lastJob.current = jobKey;
    // Hosts clear the previous grade one render after changing steps.
    // Only an initial mount may resume directly in the completed view.
    setShot(isIntro || opening ? "story" : "arrive");
    setBeat(0);
    setBoardReady(false);
    setMapOpen(false);
    setInstalling(false);
    setWingDone(false);
    setCue("");
    setJam(false);
    setRepaired(false);
    setPatches(demo ? new Set() : readPatches(language));
    setChoice(DEFAULT_SHIFT);
    missed.current = false;
    installRef.current += 1;
  }, [jobKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // A check-in can arrive a moment after the job opens (setup progress is
  // read from the account); it still comes before the work starts.
  useEffect(() => {
    if (checkIn && !isIntro && shot !== "story" && isCorrect !== true && !installing) setShot("story");
  }, [checkIn?.kind]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isIntro && !opening && shot === "story") setShot("arrive");
  }, [opening, isIntro, shot]);

  useEffect(() => {
    onShotChange?.(mapOpen ? "map" : shot);
  }, [shot, mapOpen, onShotChange]);

  useEffect(() => {
    if (!device || value !== null) return;
    const start = initialValue(step);
    if (start !== null) onChange?.(start);
  }, [device, value, step, onChange]);

  /* ----------------------------------------------------------- world */

  const hostRef = useRef(null);
  const worldRef = useRef(null);
  const runRef = useRef(0);
  const installRef = useRef(0);
  const [world, setWorld] = useState(null);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let created;
    try {
      created = new SchoolWorld(host, { plan, steps, language: l, dark, narrow });
    } catch (error) {
      console.warn("The 3D school could not start; using the sketch.", error);
      onFallback?.();
      return undefined;
    }
    worldRef.current = created;
    setWorld(created);
    if (import.meta.env.DEV) window.__school = created;
    const onLost = (event) => {
      event.preventDefault();
      onFallback?.();
    };
    created.engine.renderer.domElement.addEventListener("webglcontextlost", onLost);
    return () => {
      runRef.current += 1;
      installRef.current += 1;
      created.engine.renderer.domElement.removeEventListener("webglcontextlost", onLost);
      created.dispose();
      worldRef.current = null;
    };
  }, [plan, l]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    world?.setDark(dark);
  }, [world, dark]);

  useEffect(() => {
    if (world) world.narrow = narrow;
  }, [world, narrow]);

  // Inspect saved progress in the map. Revisit a lesson at the moment
  // before its build, even on a device that has finished the whole course.
  useLayoutEffect(() => {
    if (!world || !job || worldRef.current !== world) return;
    world.progress(stepIndex, !changingJob && isCorrect === true && !installing);
  }, [world, stepIndex, job]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!mapOpen) setMapRoom(job?.room ?? 0);
  }, [mapOpen, job]);

  /* --------------------------------------------------------- the board */

  // The app's action bar is on screen in every scene but the map.
  const { cover, resting } = useBarCover(narrow ? 92 : 100);
  const dock = mapOpen ? 0 : cover;
  // The classic answer report is tall; the build is framed above it.
  const doneCover = Math.max(cover, narrow ? 300 : 320);
  // A build takes seconds and the report grows meanwhile (its progress
  // record), so the shots after it read the cover as it is by then.
  const doneCoverRef = useRef(doneCover);
  doneCoverRef.current = doneCover;
  // The board keeps its size while the bar's feedback opens and closes;
  // a miss report overlaps its bottom edge instead of moving the camera.
  const boardBottom = resting + (narrow ? 10 : 18);
  const rect = useMemo(() => {
    const top = narrow ? 62 : 74;
    const h = Math.max(240, view.h - top - boardBottom);
    if (wide) return { x: 28, y: top, w: Math.min(800, Math.round(view.w * 0.58)), h };
    return { x: 10, y: top, w: view.w - 20, h };
  }, [view.w, view.h, narrow, wide, boardBottom]);
  const writeQuestion = useCallback(
    (progress = 1) => {
      world?.write({ title: `${tool.name} · ${title}`, text: question.questionText || step?.title, answer: null, progress });
    },
    [world, tool.name, title, question.questionText, step],
  );

  /* -------------------------------------------------------- directing */

  useLayoutEffect(() => {
    if (!world || !job || worldRef.current !== world) return undefined;
    const run = ++runRef.current;
    const alive = () => runRef.current === run && worldRef.current === world;
    if (installing && shot === "done") return undefined;
    setBoardReady(false);
    (async () => {
      if (mapOpen) {
        world.hideBoard();
        await world.fly(world.survey.mapShot(mapRoom), 1190, 3);
        return;
      }
      // Ignore the outgoing shot for the single render when a host is
      // changing jobs. Direct jumps between equal shots still need a move.
      const scene = changingJob ? (isIntro || opening ? "story" : "arrive") : shot;
      if (isIntro) {
        if (scene === "story") {
          world.hideBoard();
          await world.survey.opening(changingJob ? 0 : beat);
        } else {
          world.write({ title: "", text: "", progress: 1 });
          await world.siteBoard(plan.jobs[1], rect, view, wide);
          if (alive()) setBoardReady(true);
        }
        return;
      }
      if (world.sprout.visible) world.survey.handoff();
      const task = world.prepareTask(job);
      if (!task) return;
      if (scene === "story" || scene === "arrive") {
        world.hideBoard();
        world.engine.inset = cover;
        await world.fly(task.shot("arrive"), job.isFirst ? 1500 : 1100, 1.65);
        return;
      }
      if (shot === "work") {
        writeQuestion(1);
        await world.siteBoard(job, rect, view, wide);
        if (alive()) setBoardReady(true);
        return;
      }
      if (shot === "done" && !installing && !changingJob) {
        world.hideBoard();
        world.engine.inset = doneCover;
        task.showComplete();
        await world.fly(task.shot("complete"), 650, 0.3);
      }
    })();
    return undefined;
  }, [world, jobKey, shot, beat, mapOpen, mapRoom, rect.x, rect.y, rect.w, rect.h, view.w, view.h]); // eslint-disable-line react-hooks/exhaustive-deps

  // Arriving: the briefing stays until the learner presses Start the job
  // (the bar's main button) or Enter. Only the preview's demo moves on alone.
  const briefLine = direction?.[l] || tool.hint;
  const startWork = useCallback(() => {
    play("click");
    setShot((current) => (current === "arrive" ? "work" : current));
  }, []);
  useEffect(() => {
    if (shot !== "arrive" || mapOpen) return undefined;
    play("next");
    const timer = autoStart ? setTimeout(() => setShot((current) => (current === "arrive" ? "work" : current)), 1800) : 0;
    const onKey = (event) => {
      if (event.repeat || event.target?.closest?.("button, a, input, textarea, select, [contenteditable]")) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        startWork();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [shot, mapOpen, briefLine, startWork, autoStart]);

  const runBuild = async () => {
    const w = worldRef.current;
    if (!w || !job || isIntro) return;
    const task = w.prepareTask(job);
    if (!task) return;
    runRef.current += 1;
    const run = ++installRef.current;
    const alive = () => installRef.current === run && worldRef.current === w;
    setShot("done");
    setBoardReady(false);
    setWingDone(false);
    setInstalling(true);
    setCue("");
    const submission = device ? (value ?? answer) : (answer ?? value);
    if (!demo) {
      if (!missed.current && markRepaired(language, stepIndex)) setRepaired(true);
      setPatches(readPatches(language));
      writeFurthest(language, stepIndex);
    }
    const spec = exhibitFor(step, submission);
    w.write({ answer: answerLines(spec), progress: 1 });
    w.hideBoard();
    w.engine.inset = doneCover;
    await w.fly(task.shot("action"), 820, 0.58);
    if (!alive()) return;
    play("paint");
    const onCue = (text) => {
      if (alive()) setCue(text);
    };
    await w.perform(job, submission, onCue);
    if (!alive()) return;
    play("sparkle");
    w.engine.inset = doneCoverRef.current;
    await Promise.all([w.fly(task.shot("complete"), job.isLast ? 1650 : 1100, 0.56), task.leave()]);
    if (!alive()) return;
    if (job.isLast) {
      setWingDone(true);
      play("success");
      await w.parade(job.room, stepIndex === steps.length - 1 ? 12 : 7);
    }
    if (alive()) setInstalling(false);
  };

  // If the report grows or shrinks while the finished build is on screen,
  // the camera moves to keep the build clear of it.
  useEffect(() => {
    const w = worldRef.current;
    if (!w || shot !== "done" || installing || mapOpen || isIntro) return;
    if (!w.task || w.task.job.index !== job?.index || Math.abs((w.engine.inset || 0) - doneCover) < 24) return;
    w.engine.inset = doneCover;
    w.fly(w.task.shot("complete"), 600, 0.2);
  }, [doneCover, shot, installing, mapOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const previous = useRef(isCorrect);
  useEffect(() => {
    if (isCorrect === previous.current) return undefined;
    previous.current = isCorrect;
    const w = worldRef.current;
    if (isCorrect === true && w && job && !changingJob) {
      runBuild();
      return undefined;
    }
    if (isCorrect === false) {
      missed.current = true;
      if (!demo) setPatches(markMiss(language, stepIndex));
      setJam(true);
      // The pilots back off before trying again.
      if (wide) w?.fumble();

      const timer = setTimeout(() => {
        setJam(false);
      }, 1400);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isCorrect]); // eslint-disable-line react-hooks/exhaustive-deps

  // The pilots lean in as the learner connects the controls.
  useEffect(() => {
    if (world && shot === "work" && isCorrect !== true) world.preview(value);
  }, [world, value, shot, isCorrect]);

  useEffect(() => {
    if (!mapOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") {
        setMapOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mapOpen]);

  useSchoolSkin();

  /* ------------------------------------------------------- the tools */

  const locked = isSending || isCorrect === true;
  const result = isSending ? null : isCorrect;
  const toolProps = {
    value,
    onChange: (next) => onChange?.(next),
    locked,
    result,
    seedKey: seed,
    ui: DEVICE_UI[l],
    question,
  };
  let boardTool = null;
  let tray = null;
  switch (device) {
    case "cells":
    case "cartridges":
    case "blueprints":
      tray = <PowerCells {...toolProps} options={question.options} variant={device} />;
      break;
    case "oracle":
      tray = question.options?.length ? (
        <PowerCells {...toolProps} options={question.options} variant="oracle" />
      ) : (
        <label className="sk-predict">
          <span>{DEVICE_UI[l].output}</span>
          <input
            value={value || ""}
            onChange={(event) => onChange?.(event.target.value)}
            disabled={locked}
            placeholder={DEVICE_UI[l].typeHere}
            autoCapitalize="off"
            spellCheck={false}
          />
        </label>
      );
      break;
    case "lanterns":
      tray = <LanternRack {...toolProps} options={question.options} />;
      break;
    case "patchbay":
      tray = <PatchBay {...toolProps} />;
      break;
    case "rail":
      tray = <RailYard {...toolProps} options={question.options} />;
      break;
    case "assembly":
      boardTool = <AssemblyRack {...toolProps} />;
      break;
    case "scanner":
      boardTool = <Scanner {...toolProps} />;
      break;
    case "sockets":
      boardTool = <SocketBoard {...toolProps} />;
      break;
    default:
      boardTool = <div className={"sk-frame sk-frame-" + type}>{children}</div>;
  }
  const showCode = Boolean(question.code) && device && !IN_BOARD.has(device);
  const workLine = isSending
    ? crewLine("testing", crew, language, seed + Date.now())
    : isCorrect === false
      ? crewLine("miss", crew, language, seed + Math.random(), { part: partLabel })
      : direction?.[l] || tool.hint;

  /* -------------------------------------------------------- the map */

  const mapPlan = plan.rooms[mapRoom] || plan.rooms[0];
  const furthest = demo ? stepIndex - (isCorrect ? 0 : 1) : Math.max(readFurthest(language), stepIndex - 1);
  const mapJobs = mapStation ? plan.jobs.filter((j) => j.room === mapRoom && j.station === mapStation) : [];
  const patchedList = [...patches].filter((i) => i < steps.length).sort((a, b) => a - b);
  const placed = Math.max(0, stepIndex - (shot === "done" ? 0 : 1));

  /* ---------------------------------------------------- Sprout's note */

  // Adaptive learning: the tutor's note for this question, on the board.
  const noteState = cloud.state === "ready" && !cloud.text && !cloud.notes ? "off" : cloud.state;

  /* ------------------------------------------------------------ render */

  const boardStyle = { left: rect.x, top: rect.y, width: rect.w, height: rect.h };
  const showBoard = !changingJob && boardReady && !mapOpen && shot === "work";
  const prologue = PROLOGUE[Math.min(beat, PROLOGUE.length - 1)];
  const nextBeat = () => {
    if (beat < PROLOGUE.length - 1) {
      play(beat === 1 ? "intro" : "click");
      setBeat(beat + 1);
    } else {
      play("paint");
      setBoardReady(false);
      setShot("work");
    }
  };

  // In a story the bar's primary button is the story's next step, the way
  // the classic chapter review puts its Start button in the bar.
  // A job's briefing uses it too, as Start the job.
  const arriving = !mapOpen && shot === "arrive" && isCorrect !== true && !isIntro;
  const storyKey = arriving
    ? `arrive-${jobKey}`
    : mapOpen || shot !== "story"
      ? ""
      : isIntro
        ? `beat-${beat}`
        : checkIn
          ? `check-${checkIn.kind}`
          : opening
            ? "opening"
            : "";
  const storyLabel = !storyKey
    ? null
    : arriving
      ? `${ui.startJob} →`
      : isIntro
        ? `${beat === PROLOGUE.length - 1 ? ui.begin : beat === 0 ? (l === "es" ? "Conoce a Sprout" : "Meet Sprout") : ui.next} →`
        : checkIn
          ? checkInAction(checkIn.kind, l)
          : `${intro?.cta || ui.startWing} →`;
  const storyRun = useRef(null);
  storyRun.current = arriving
    ? startWork
    : isIntro
      ? nextBeat
      : checkIn
        ? () => {
            play("click");
            checkIn.onDone?.(choice);
          }
        : () => {
            play("intro");
            intro?.onStart?.();
          };
  useEffect(() => {
    onStoryAction?.(storyLabel ? { label: storyLabel, onClick: () => storyRun.current?.() } : null);
  }, [storyLabel, storyKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onStoryAction?.(null), []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      className={
        "sk-stage sk3" +
        (dark ? " is-dark" : " is-light") +
        ` shot-${shot}` +
        (mapOpen ? " is-map" : "") +
        (jam ? " is-jam" : "") +
        (wide ? " is-wide" : "")
      }
      style={{ "--dock": `${dock}px` }}
    >
      <div className="sk3-host" ref={hostRef} aria-hidden="true" />

      <header className="sk-hud">
        <div className="sk-hud-wing" hidden={isIntro && shot === "story"}>
          {wing.numeral && <span className="sk-numeral">{wing.numeral}</span>}
          <span className="sk-hud-text">
            <span className="sk-hud-name">{wing.name[l]}</span>
            {!isIntro && job && <JobProgress job={job} built={shot === "done" && !installing} language={l} />}
          </span>
        </div>
        <div className="sk-hud-actions">
          <button
            type="button"
            className="sk-chip"
            disabled={installing}
            aria-label={ui.map}
            onClick={() =>
              mapOpen ? setMapOpen(false) : (play("modeSwitch"), setMapStation(job?.station || null), setMapOpen(true))
            }
            aria-pressed={mapOpen}
          >
            <MapIcon />
            {!narrow && <span>{ui.map}</span>}
          </button>
          {onToggleClassic && (
            <button type="button" className="sk-chip" onClick={onToggleClassic} aria-label={ui.classic}>
              <ClassicIcon />
              {!narrow && <span>{ui.classic}</span>}
            </button>
          )}
        </div>
      </header>

      {shot === "story" && !mapOpen && (
        <section className={"sk3-story" + (isIntro && beat === 0 ? " is-title" : "")} aria-label={wing.name[l]}>
          {isIntro ? (
            <>
              {beat === 0 ? (
                <WingBadge chapter="introduction" language={language} />
              ) : (
                <div className="sk3-dialogue">
                  <strong>Sprout</strong>
                  <p aria-live="polite">
                    <Typewriter key={beat} text={prologue[l]} />
                  </p>
                </div>
              )}
              <span className="sk-pips" aria-hidden="true">
                {PROLOGUE.map((_, i) => (
                  <i key={i} className={i <= beat ? "on" : ""} />
                ))}
              </span>
            </>
          ) : checkIn ? (
            <CheckIn
              kind={checkIn.kind}
              language={language}
              choice={choice}
              onChoice={setChoice}
              total={steps.length}
              radio={checkIn.radio}
              onRadio={checkIn.onRadio}
              onFund={checkIn.onFund}
            />
          ) : (
            <>
              <div className="sk3-dialogue">
                <strong>
                  {wing.name[l]} · {wing.subject[l]}
                </strong>
                <p>
                  {STORYBOARDS[chapter]
                    .slice(0, 2)
                    .map((line) => line[l])
                    .join(" ")}
                </p>
              </div>
              <div className="sk-bubble-actions">
                <details className="sk3-checklist">
                  <summary>
                    {job.total} {l === "es" ? "trabajos" : "jobs"}
                  </summary>
                  <ol>
                    {plan.jobs
                      .filter((j) => j.room === job.room)
                      .map((j) => (
                        <li key={j.index}>{campus.jobs[j.index]?.parts[0].label[l]}</li>
                      ))}
                  </ol>
                </details>
              </div>
            </>
          )}
        </section>
      )}

      {shot === "arrive" && !mapOpen && (
        <aside className="sk3-brief" aria-live="polite">
          <strong>
            {CREW[crew]?.name} · {title}
          </strong>
          <p>
            <Typewriter key={briefLine} text={briefLine} />
          </p>
        </aside>
      )}


      {shot === "done" && !mapOpen && !isIntro && (
        <>
          <div className="sk3-caption" role="status">
            <strong>{wingDone ? (stepIndex === steps.length - 1 ? ui.schoolOpen : ui.wingDone) : title}</strong>
            {installing && cue && !wingDone && <code>{cue}</code>}
            {!installing && (
              <span>
                {repaired ? ui.repaired : wingDone ? wing.name[l] : l === "es" ? "Construcción lista" : "Build complete"} ✓
              </span>
            )}
          </div>
        </>
      )}

      {/* The whiteboard: the writing lines up with the 3D board. */}
      {showBoard && (
        <section
          className="sk3-board"
          style={boardStyle}
          aria-label={step?.title}
        >
          {isIntro && (
            <div className="sk3-drawing">
              <strong>{l === "es" ? "Plano del taller" : "Workshop plan"}</strong>
              <svg
                role="img"
                viewBox="0 0 480 147"
                aria-label={l === "es" ? "Piso, paredes y techo" : "Floor, walls and roof"}
              >
                <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round">
                  {[0, 1, 2].map((i) => (
                    <g key={i} transform={`translate(${i * 164 + 14} 0)`}>
                      <path fill="currentColor" fillOpacity=".09" d="M2 105L75 127L126 99L53 78Z" />
                      {i > 0 && <path d="M2 105V61L75 82V127M75 82L126 55V99M53 78V34L126 55M53 34L2 61" />}
                      {i === 2 && (
                        <path
                          fill="currentColor"
                          fillOpacity=".14"
                          d="M-4 63L38 38L81 85L132 55L89 11L38 38M81 85L-4 63M19 110V82L38 87V116"
                        />
                      )}
                      {i < 2 && <path d="M132 77h18l-6-5m6 5l-6 5" />}
                    </g>
                  ))}
                </g>
              </svg>
              <span>
                {l === "es" ? "Primero el piso. Luego, las paredes y el techo." : "Floor first. Then the walls and roof."}
              </span>
            </div>
          )}
          {!isIntro && (
            <div className="sk-order">
              <CrewBot
                crew={crew}
                mood={isCorrect === false || jam ? "sad" : isCorrect === true ? "happy" : "idle"}
                size={narrow ? 36 : 44}
                className="sk-order-bot"
              />
              <div className="sk-order-text">
                <span className="sk-order-tool">{tool.name}</span>
                <span className={"sk-order-line" + (isCorrect === false ? " is-bad" : isCorrect === true ? " is-good" : "")}>
                  {workLine}
                </span>
              </div>
              {stationName && (
                <span className="sk-partchip">
                  <BitBlock
                    shape="square"
                    tone="green"
                    size={20}
                    mood={isCorrect === true ? "happy" : isCorrect === false ? "sad" : "idle"}
                  />
                  {title}
                </span>
              )}
            </div>
          )}
          <div className={"sk3-board-body" + (tray ? " has-tray" : "")}>
            <div className="sk3-board-main">
              {question.questionText && !isIntro && <h2 className="sk-question">{question.questionText}</h2>}
              {showCode && (
                <CodeSlab
                  code={question.code}
                  title={type === "codeTracing" ? "trace.js" : "job.js"}
                  running={isCorrect === true && type === "codeTracing"}
                />
              )}
              {boardTool}
            </div>
            {tray && <div className={"sk-tray sk-tray-" + device}>{tray}</div>}
          </div>
          {example && !isIntro && <div className="sk-notes">{example}</div>}
          {!isIntro && (
            <SproutNote
              state={noteState}
              notes={cloud.notes}
              text={cloud.text}
              language={language}
              nudge={isCorrect === false}
            />
          )}
        </section>
      )}

      {showBoard && (
        <div className="sk3-board-sprout" style={{ left: rect.x + rect.w - 140, top: rect.y - 44 }} aria-hidden="true">
          <ScreenFace
            mood={
              isSending || noteState === "thinking"
                ? "think"
                : isCorrect === true
                  ? "happy"
                  : jam || isCorrect === false
                    ? "sad"
                    : "idle"
            }
          />
        </div>
      )}


      {/* The same construction site, indexed by topic. */}
      {mapOpen && (
        <aside className="sk-mappanel" aria-label={ui.map}>
          <div className="sk-map-head">
            <strong>{ui.map}</strong>
            <span>
              {placed} {ui.parts}
            </span>
            <button type="button" className="sk-chip" onClick={() => setMapOpen(false)}>
              {ui.close}
            </button>
          </div>
          <div className="sk3-rooms">
            <button
              type="button"
              className="sk-chip"
              disabled={mapRoom <= 0}
              onClick={() => (setMapStation(null), setMapRoom(mapRoom - 1))}
              aria-label="Previous room"
            >
              ◀
            </button>
            <strong>{WINGS[mapPlan.chapter].name[l]}</strong>
            <button
              type="button"
              className="sk-chip"
              disabled={mapRoom >= plan.rooms.length - 1}
              onClick={() => (setMapStation(null), setMapRoom(mapRoom + 1))}
              aria-label="Next room"
            >
              ▶
            </button>
          </div>
          {furthest > placed && (
            <p className="sk3-map-note">
              {l === "es"
                ? `La obra se muestra en el trabajo ${stepIndex}. Tu progreso está guardado hasta el ${furthest}.`
                : `Viewing the site at job ${stepIndex}. Your progress is saved through job ${furthest}.`}
            </p>
          )}
          {mapRoom > (job?.room ?? 0) && (
            <p className="sk3-map-note">
              {l === "es" ? "El equipo llegará a esta zona más adelante." : "The crew will work here later."}
            </p>
          )}
          <div className="sk3-topics">
            {mapPlan.stations
              .filter((id) => mapPlan.stationSlots[id])
              .map((id) => (
                <button
                  key={id}
                  type="button"
                  className="sk-chip"
                  aria-pressed={mapStation === id}
                  onClick={() => {
                    play("select");
                    setMapStation(id);
                  }}
                >
                  {STATIONS[id].name[l]} ·{" "}
                  {plan.jobs.filter((j) => j.room === mapRoom && j.station === id && j.index <= furthest).length}/
                  {mapPlan.stationSlots[id]}
                </button>
              ))}
          </div>
          {mapStation && (
            <div className="sk-map-pick">
              <span className="sk-map-state">{STATIONS[mapStation].name[l]}</span>
              <p className="sk3-map-does">{STATIONS[mapStation].does[l]}</p>
              <ul className="sk3-joblist">
                {mapJobs.map((j) => (
                  <li key={j.index} className={j.index === stepIndex ? "is-here" : j.index <= furthest ? "is-built" : ""}>
                    <span>
                      {j.index}. {campus.jobs[j.index]?.parts[0].label[l]} · {steps[j.index]?.title}
                      {world?.exhibits.has(j.index) && (
                        <code className="sk3-record">{answerLines(world.exhibits.get(j.index)).join(" · ")}</code>
                      )}
                      {patches.has(j.index) ? ` · ${ui.inspect}` : ""}
                    </span>
                    {j.index !== stepIndex && canJump?.(j.index) && (
                      <button type="button" className="sk-chip" onClick={() => (setMapOpen(false), onJump?.(j.index))}>
                        {ui.go}
                      </button>
                    )}
                    {j.index === stepIndex && <em>{ui.youAreHere}</em>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="sk-map-inspect">
            <strong>
              {ui.inspect} ({patchedList.length})
            </strong>
            {patchedList.length === 0 ? (
              <p>{ui.none}</p>
            ) : (
              <ul>
                {patchedList.map((index) => (
                  <li key={index}>
                    <button
                      type="button"
                      onClick={() => (
                        setMapRoom(plan.jobs[index]?.room ?? 0),
                        setMapStation(plan.jobs[index]?.station || null)
                      )}
                    >
                      {index}. {steps[index]?.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {onPractice && (
            <button type="button" className="sk-chip" onClick={() => (setMapOpen(false), onPractice())}>
              {ui.practice}
            </button>
          )}
        </aside>
      )}
    </div>
  );
}

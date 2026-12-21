import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useColorMode } from "@chakra-ui/react";
import Campus from "./Campus.jsx";
import IdeaCloud from "./IdeaCloud.jsx";
import Storyboard, { WingBadge } from "./Storyboard.jsx";
import { BitBlock, CrewBot, Sprout, StudentBot, blockFor } from "./Robots.jsx";
import CodeSlab, { slabTitle } from "./Code.jsx";
import QuestionText from "../components/QuestionText/QuestionText.jsx";
import { AssemblyRack, LanternRack, PatchBay, PowerCells, RailYard, Scanner, SocketBoard } from "./Devices.jsx";
import { buildCampus, cameraFor, overviewCamera, screenPoint, wingBox, WORLD } from "./campus.js";
import { CREW, PROLOGUE, UI, WINGS, crewLine, lang } from "./story.js";
import { directionFor } from "./jobs.js";
import { drawLesson, lessonDuration, lessonFrame, SCREEN } from "./lessonDisplay.js";
import { deviceFor, initialValue } from "./devices.js";
import { markMiss, markRepaired, readPatches } from "./progress.js";
import { getQuestionType } from "../utility/questionTypes.js";
import "./school.css";
import "./skin.css";
import "./stage3d.css";
import CheckIn, { DEFAULT_SHIFT, checkInAction } from "./CheckIn.jsx";
import SproutNote from "./SproutNote.jsx";
import { Bubble, DEVICE_UI, JobProgress, QuestionJumpMenu, play, reducedMotion, useBarCover, useSchoolFont, useViewport } from "./shared.jsx";

// The lesson as a construction job. Each question is a scene sequence:
// arrive at the part of the school being built, work on Sprout's screen,
// then watch the block fly out of the idea cloud and become the school.

// Remembered between questions so the camera travels from the last job.
let lastCamera = null;

const IN_SCREEN = new Set(["scanner", "sockets", "assembly"]);

function SketchDisplay({ lesson, stepIndex, language, solved, installing }) {
  const canvas = useRef(null);
  const [cue, setCue] = useState("");
  useLayoutEffect(() => {
    const ctx = canvas.current.getContext("2d");
    const start = performance.now();
    let frameId;
    const draw = (time) => {
      const progress = !solved ? 0 : installing && !reducedMotion()
        ? Math.min(1, (time - start) / lessonDuration(lesson))
        : 1;
      const frame = lessonFrame(lesson, language, progress);
      drawLesson(ctx, lesson, frame, stepIndex);
      setCue(frame.cue);
      if (solved && progress < 1) frameId = requestAnimationFrame(draw);
    };
    draw(start);
    return () => cancelAnimationFrame(frameId);
  }, [lesson, language, stepIndex, solved, installing]);
  return (
    <div className="sk-desk">
      <canvas ref={canvas} {...SCREEN} aria-label={lesson.title[language]} />
      <strong role="status">{cue}</strong>
    </div>
  );
}

// The 2D sketch of the school, used when the device cannot draw 3D.
export function SketchStage({
  enabled = true,
  demo = false,
  step,
  steps = [],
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
  onShotChange,
  onJump,
  canJump,
  onPractice,
  children,
}) {
  useSchoolFont();
  const { colorMode } = useColorMode();
  const dark = colorMode === "dark";
  const l = lang(language);
  const ui = UI[l];
  const view = useViewport();
  const narrow = view.w < 720;
  const type = getQuestionType(step);
  const device = enabled ? deviceFor(step) : null;
  const campus = useMemo(() => buildCampus(steps), [steps]);
  const job = campus.jobs[stepIndex] || null;
  const chapter = job?.chapter || "tutorial";
  const wing = WINGS[chapter] || WINGS.tutorial;
  const crew = wing.crew;
  const isIntro = chapter === "introduction" || Boolean(step?.isStudyGuide);
  const opening = Boolean(intro?.show || checkIn) && !isIntro;
  const question = step?.question || {};
  const seed = `${l}-${stepIndex}-${step?.title}`;
  const lesson = directionFor(job)?.lesson;
  const partLabel = lesson?.title[l] || job?.parts?.[0]?.label?.[l] || "";
  const [choice, setChoice] = useState(DEFAULT_SHIFT);

  /* ---------------------------------------------------------- scenes */

  const firstShot = () => (isIntro || opening ? "story" : isCorrect === true ? "done" : "arrive");
  const [shot, setShot] = useState(firstShot);
  const [beat, setBeat] = useState(0);
  const [mapOpen, setMapOpen] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [jam, setJam] = useState(false);
  const [picked, setPicked] = useState(null);
  const [patches, setPatches] = useState(() => demo ? new Set() : readPatches(language));
  const [repaired, setRepaired] = useState(false);
  const missed = useRef(false);
  const jobKey = `${l}:${stepIndex}`;
  const lastJob = useRef(jobKey);

  useEffect(() => {
    if (lastJob.current === jobKey) return;
    lastJob.current = jobKey;
    setShot(isIntro || opening ? "story" : "arrive");
    setBeat(0);
    setMapOpen(false);
    setInstalling(false);
    setRepaired(false);
    setPicked(null);
    setChoice(DEFAULT_SHIFT);
    setPatches(demo ? new Set() : readPatches(language));
    missed.current = false;
  }, [jobKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // The chapter opening closes from the app (Start), then we arrive.
  useEffect(() => {
    if (!isIntro && !opening && shot === "story") setShot("arrive");
  }, [opening, isIntro, shot]);

  useEffect(() => {
    onShotChange?.(mapOpen ? "map" : shot);
  }, [shot, mapOpen, onShotChange]);

  // Each tool starts from a fresh, shuffled state for its question.
  useEffect(() => {
    if (!enabled || !device || value !== null) return;
    const start = initialValue(step);
    if (start !== null) onChange?.(start);
  }, [enabled, device, value, step, onChange]);

  // Results: a correct answer installs the part; a miss jams the tool.
  const previous = useRef(isCorrect);
  useEffect(() => {
    if (isCorrect === previous.current) return undefined;
    previous.current = isCorrect;
    if (isCorrect === true) {
      setShot("done");
      setInstalling(true);
      if (!demo) {
        if (!missed.current && markRepaired(language, stepIndex)) setRepaired(true);
        setPatches(readPatches(language));
      }
      const sparkle = setTimeout(() => play("sparkle"), reducedMotion() ? 0 : 1300);
      const done = setTimeout(() => setInstalling(false), reducedMotion() ? 300 : lesson ? lessonDuration(lesson) : 2900);
      if (job?.isLast) setTimeout(() => play("success"), 2200);
      return () => {
        clearTimeout(sparkle);
        clearTimeout(done);
      };
    }
    if (isCorrect === false) {
      missed.current = true;
      if (!demo) setPatches(markMiss(language, stepIndex));
      setJam(true);
      const timer = setTimeout(() => setJam(false), 900);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isCorrect]); // eslint-disable-line react-hooks/exhaustive-deps

  /* --------------------------------------------------------- arriving */

  const briefLine = useMemo(
    () => directionFor(job)?.[l] || crewLine("brief", crew, language, seed, { part: partLabel }, job?.position ?? 3),
    [crew, language, seed, partLabel, job, l],
  );

  const startWork = useCallback(() => {
    play("click");
    setShot("work");
  }, []);

  // The briefing stays until the learner taps Start (or presses Enter).
  useEffect(() => {
    if (shot === "arrive") play("next");
  }, [shot]);

  useEffect(() => {
    if (shot !== "arrive" || mapOpen) return undefined;
    const onKey = (event) => {
      if (event.repeat || event.target?.closest?.("button, a, input, textarea, select, [contenteditable]")) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        startWork();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shot, mapOpen, startWork]);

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

  // The page behind the stage should not scroll.
  useEffect(() => {
    if (!enabled) return undefined;
    document.documentElement.classList.add("sk-lock", "sk-school");
    return () => document.documentElement.classList.remove("sk-lock", "sk-school");
  }, [enabled]);

  /* ----------------------------------------------------------- camera */

  const dockVisible = !mapOpen && (shot === "work" || shot === "done" || (isIntro && shot !== "story"));
  // Room for the app's action bar, measured as it opens and closes.
  const { cover } = useBarCover(narrow ? 92 : 100);
  const dock = !dockVisible ? 0 : cover;
  const hud = 56;

  const target = useMemo(() => {
    if (mapOpen) return overviewCamera(view, narrow ? 64 : 76, narrow ? Math.round(view.h * 0.42) : 40);
    if (isIntro) {
      if (shot === "story" && beat >= 2 && beat < 4) return overviewCamera(view, 80, narrow ? 260 : 210);
      return cameraFor({ x: 330, y: 640, w: 220, h: 180 }, view, { anchor: shot === "story" ? 0.5 : 0.22, span: narrow ? 640 : 1200 });
    }
    if (!job) return overviewCamera(view);
    if (shot === "story") {
      const area = wingBox(campus, chapter);
      return cameraFor(area, view, { span: Math.max(area.w * 1.2, narrow ? 600 : 1000), anchor: 0.45, maxSpan: 2400 });
    }
    if (shot === "work") {
      return cameraFor(job.box, view, { anchor: narrow ? 0.2 : 0.24, minSpan: narrow ? 420 : 700, maxSpan: narrow ? 760 : 1300, loose: true });
    }
    if (shot === "done" && job.isLast) {
      const area = wingBox(campus, chapter);
      return cameraFor(area, view, { span: Math.max(area.w * 1.25, narrow ? 600 : 1000), anchor: 0.42, maxSpan: 2400 });
    }
    return cameraFor(job.box, view, { anchor: narrow ? 0.4 : 0.44 });
  }, [mapOpen, view, narrow, isIntro, shot, beat, job, campus, chapter]);

  const [camera, setCamera] = useState(() => lastCamera || target);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setCamera(target));
    lastCamera = target;
    return () => cancelAnimationFrame(frame);
  }, [target]);

  /* ---------------------------------------------------- moods and lines */

  const crewMood = isSending ? "think" : isCorrect === true ? "happy" : jam || isCorrect === false ? "sad" : shot === "arrive" ? "talk" : "idle";
  const sproutMood = crewMood === "talk" && crew !== "sprout" ? "idle" : crewMood;
  const doneLine = useMemo(() => crewLine("success", crew, language, seed, { part: partLabel }), [crew, language, seed, partLabel]);
  const lastOfCourse = stepIndex === steps.length - 1;

  /* ----------------------------------------------------------- flight */

  const cloudSize = narrow ? 80 : 112;
  const cloudCenter = { x: view.w - 10 - cloudSize / 2, y: hud + 6 + cloudSize * 0.42 };
  const hero = isIntro && shot === "story";
  const sproutSize = hero ? (narrow ? 120 : 176) : narrow ? 84 : 112;
  // Robots stand on the site's ground when it is on screen.
  const groundAt = screenPoint([0, WORLD.ground], target).y;
  const standing = Math.round(Math.min(view.h * 0.5, Math.max(dock + (narrow ? 4 : 10), view.h - groundAt - 4)));
  const sproutBox = { x: narrow ? 6 : 24, bottom: standing };
  const flight = useMemo(() => {
    if (!installing || !job || lesson) return null;
    const center = [job.box.x + job.box.w / 2, job.box.y + job.box.h / 2];
    const part = screenPoint(center, target);
    const hand = { x: sproutBox.x + sproutSize * 0.88, y: view.h - sproutBox.bottom - sproutSize * 1.21 * 0.38 };
    const c = cloudCenter;
    return {
      arm: `M${hand.x} ${hand.y}C${hand.x + 60} ${hand.y - 140} ${c.x - 140} ${c.y + 90} ${c.x - 12} ${c.y + 10}`,
      path: `M${c.x} ${c.y}C${c.x - 40} ${c.y - 80} ${(c.x + part.x) / 2} ${Math.min(c.y, part.y) - 140} ${part.x} ${part.y}`,
      part,
    };
  }, [installing, job, target, view.w, view.h]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------------------------------------------------- tool UI */

  const locked = isSending || isCorrect === true;
  const result = isSending ? null : isCorrect;
  const toolProps = { value, onChange: (next) => onChange?.(next), locked, result, seedKey: seed, ui: DEVICE_UI[l], question };
  const hasCode = Boolean(question.code);
  let screenTool = null;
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
      screenTool = <AssemblyRack {...toolProps} />;
      break;
    case "scanner":
      screenTool = <Scanner {...toolProps} />;
      break;
    case "sockets":
      screenTool = <SocketBoard {...toolProps} />;
      break;
    default:
      screenTool = <div className={"sk-frame sk-frame-" + type}>{children}</div>;
  }
  // Typed-answer modes have no device, but may still show code to read.
  const showCode = hasCode && !IN_SCREEN.has(device);
  const [blockShape, blockTone] = blockFor(type);

  /* --------------------------------------------------------- the map */

  const patchedList = useMemo(() => [...patches].filter((i) => i < steps.length).sort((a, b) => a - b), [patches, steps.length]);
  const pickedStep = picked !== null ? steps[picked] : null;
  const pickedState = picked === null ? "" : picked < stepIndex ? ui.built : picked === stepIndex ? ui.current : ui.upcoming;
  const openMap = () => {
    play("modeSwitch");
    setPicked(stepIndex);
    setMapOpen(true);
  };
  const jump = (index) => {
    if (index === stepIndex) {
      setMapOpen(false);
      return;
    }
    setMapOpen(false);
    onJump?.(index);
  };

  /* -------------------------------------------------------- the cloud */

  const cloudLabel =
    cloud.state === "ready" ? ui.cloudReady : cloud.state === "thinking" ? ui.cloudThinking : cloud.state === "off" ? ui.cloudOff : ui.cloudAsk;
  // The tutor's note sits on the job sheet, as in the 3D school; the cloud
  // points to it.
  const onCloud = () => {
    play("select");
    if (cloud.state === "ready") document.querySelector(".sk-sheet .sk-note")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    else cloud.onAsk?.();
  };

  if (!enabled) return <>{children}</>;

  /* ------------------------------------------------------------ render */

  const showSheet = !mapOpen && shot === "work";
  const showSprout = !mapOpen && !showSheet && (shot !== "story" || (isIntro && beat >= 1));
  const showCrew = !mapOpen && crew !== "sprout" && (shot === "arrive" || shot === "done");
  const ground = screenPoint([0, WORLD.ground], camera).y;
  const prologue = PROLOGUE[Math.min(beat, PROLOGUE.length - 1)];

  return (
    <div
      className={
        "sk-stage" +
        (dark ? " is-dark" : " is-light") +
        ` shot-${shot}` +
        (mapOpen ? " is-map" : "") +
        (jam ? " is-jam" : "") +
        (installing ? " is-installing" : "") +
        (isIntro ? ` beat-${beat}` : "")
      }
      style={{ "--dock": `${dock}px`, "--cloud": `${cloudSize}px`, "--lift": `${standing + Math.round(sproutSize * 1.3) + 18}px` }}
    >
      <div className="sk-paper" aria-hidden="true" />
      {lesson && !mapOpen && shot !== "story" ? (
        <SketchDisplay lesson={lesson} stepIndex={stepIndex} language={l} solved={shot === "done"} installing={installing} />
      ) : <Campus
        campus={campus}
        stepIndex={isIntro ? 0 : stepIndex}
        solved={isIntro ? beat >= 4 || shot !== "story" : isCorrect === true}
        installing={isIntro ? beat === 4 : installing}
        patched={patches}
        language={language}
        camera={camera}
        dark={dark}
        mode={mapOpen ? "map" : "job"}
        onPick={(index) => {
          play("select");
          setPicked(index);
        }}
        picked={picked}
      />}

      {/* -------- heads-up display -------- */}
      <header className="sk-hud">
        <div className="sk-hud-wing" hidden={isIntro && shot === "story"}>
          {wing.numeral && <span className="sk-numeral">{wing.numeral}</span>}
          <span className="sk-hud-text">
            <span className="sk-hud-name">{wing.name[l]}</span>
            {!isIntro && job && <JobProgress job={job} built={shot === "done" && !installing} language={l} />}
          </span>
        </div>
      </header>

      {!(isIntro && shot === "story" && beat < 3) && (
        <IdeaCloud
          state={isIntro && shot === "story" ? "ready" : cloud.state}
          onClick={onCloud}
          label={cloudLabel}
          size={cloudSize}
          className={(installing ? "is-giving" : "") + (isIntro && shot === "story" && beat === 3 ? " is-hero" : "")}
        />
      )}

      {/* -------- robots on the site -------- */}
      {showSprout && (
        <div className={"sk-sprout-spot" + (shot === "arrive" ? " is-rolling" : "")} style={{ left: sproutBox.x, bottom: sproutBox.bottom }}>
          <Sprout mood={isIntro ? (beat >= 4 ? "happy" : "talk") : sproutMood} size={sproutSize} reaching={Boolean(flight)} />
        </div>
      )}
      {showCrew && (
        <div className="sk-crew-spot" style={{ bottom: standing }}>
          <CrewBot crew={crew} mood={crewMood} size={narrow ? 78 : 104} />
        </div>
      )}

      {/* -------- what is said -------- */}
      {!mapOpen && shot === "arrive" && (
        <>
          <Bubble text={briefLine} who={CREW[crew].name} side={crew === "sprout" ? "left" : "right"}>
            <span className="sk-bubble-part">
              {ui.job} {(job?.position ?? 0) + 1} · {partLabel}
            </span>
          </Bubble>
          <button type="button" className="sk-tap" onClick={startWork}>
            <span>{ui.tapToStart}</span>
          </button>
        </>
      )}
      {!mapOpen && shot === "done" && !lesson && (
        <Bubble text={doneLine} who={CREW[crew].name} side={crew === "sprout" ? "left" : "right"} tone="good">
          {repaired && <span className="sk-stamp">{ui.repaired}</span>}
        </Bubble>
      )}
      {shot === "done" && job?.isLast && !mapOpen && (
        <div className="sk-wingdone" role="status">
          <span>{lastOfCourse ? ui.schoolOpen : ui.wingDone}</span>
          <strong>{wing.name[l]}</strong>
        </div>
      )}
      {shot === "done" && job?.isLast && !mapOpen && (
        <div className="sk-parade" style={{ top: ground - (narrow ? 40 : 48) }} aria-hidden="true">
          {Array.from({ length: lastOfCourse ? 12 : 7 }, (_, i) => (
            <StudentBot key={i} tone={i} size={narrow ? 26 : 34} style={{ "--i": i }} />
          ))}
        </div>
      )}

      {/* -------- the prologue -------- */}
      {isIntro && shot === "story" && (
        <div className="sk-prologue">
          {beat === 0 && <WingBadge chapter="introduction" language={language} />}
          <Bubble text={prologue[l]} who={beat >= 1 ? "Sprout" : null} side="left" tone="story">
            <div className="sk-bubble-actions">
              <span className="sk-pips" aria-hidden="true">
                {PROLOGUE.map((_, i) => (
                  <i key={i} className={i <= beat ? "on" : ""} />
                ))}
              </span>
              <button
                type="button"
                className="sk-primary is-small"
                onClick={() => {
                  if (beat < PROLOGUE.length - 1) {
                    play(beat === 1 ? "intro" : "click");
                    setBeat(beat + 1);
                  } else {
                    play("paint");
                    setShot("work");
                  }
                }}
              >
                {beat < PROLOGUE.length - 1 ? ui.next : ui.begin} →
              </button>
            </div>
          </Bubble>
          {beat === 3 && (
            <div className="sk-cloudchain" aria-hidden="true">
              {[
                ["circle", "yellow"],
                ["square", "green"],
                ["square", "blue"],
              ].map(([s, t], i) => (
                <BitBlock key={i} shape={s} tone={t} size={narrow ? 30 : 38} style={{ "--i": i }} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* -------- chapter opening -------- */}
      {checkIn && !isIntro && shot === "story" && (
        <div className="sk-prologue">
          <section
            className={
              "sk3-story" +
              (checkIn?.kind === "idea" && (checkIn.ideaGen?.loading || checkIn.ideaGen?.code) ? " has-idea-code" : "")
            }
          >
            <CheckIn
              kind={checkIn.kind}
              language={language}
              choice={choice}
              onChoice={setChoice}
              total={steps.length}
              radio={checkIn.radio}
              onRadio={checkIn.onRadio}
              onFund={checkIn.onFund}
              ideaGen={checkIn.ideaGen}
            />
            <div className="sk-bubble-actions">
              <span />
              <button
                type="button"
                className="sk-primary is-small"
                onClick={() => {
                  play("click");
                  checkIn.onDone?.(choice);
                }}
              >
                {checkInAction(checkIn.kind, l)}
              </button>
            </div>
          </section>
        </div>
      )}

      {opening && !checkIn && shot === "story" && (
        <Storyboard
          chapter={chapter}
          language={language}
          campus={campus}
          stepIndex={stepIndex}
          dark={dark}
          jobTitles={steps.filter((_, i) => campus.jobs[i]?.chapter === chapter).map((s) => s.title)}
          onStart={() => {
            play("click");
            intro?.onStart?.();
          }}
        />
      )}

      {/* -------- the install flight -------- */}
      {flight && (
        <div className="sk-flight" aria-hidden="true">
          <svg width={view.w} height={view.h}>
            <path d={flight.arm} className="sk-reach" pathLength="1" />
            <path d={flight.arm} className="sk-reach-core" pathLength="1" />
          </svg>
          <div className="sk-flyer" style={{ offsetPath: `path('${flight.path}')` }}>
            <BitBlock shape={blockShape} tone={blockTone} size={narrow ? 34 : 44} mood="happy" />
          </div>
          <div className="sk-burst" style={{ left: flight.part.x, top: flight.part.y }}>
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} style={{ "--a": `${i * 45}deg` }} />
            ))}
          </div>
        </div>
      )}

      {/* -------- the job sheet -------- */}
      {showSheet && (
        <section className="sk-sheet" aria-label={step?.title}>
          <div className="sk-sheet-inner">
            <QuestionJumpMenu
              steps={steps}
              stepIndex={stepIndex}
              language={l}
              onJump={onJump}
              canJump={canJump}
            />
            <div className={"sk-bench" + (tray ? " has-tray" : "") + (tray && !showCode ? " is-short" : "")}>
              <div className={"sk-screen" + (isCorrect === true ? " is-good" : "")}>
                <div className="sk-screen-body">
                  {question.questionText && !isIntro && (
                    <h2 className="sk-question">
                      <QuestionText text={question.questionText} />
                    </h2>
                  )}
                  {showCode && <CodeSlab code={question.code} title={slabTitle(question.code, type)} running={isCorrect === true && type === "codeTracing"} />}
                  {screenTool}
                </div>
              </div>
              {tray && <div className={"sk-tray sk-tray-" + device}>{tray}</div>}
            </div>
            {example && !isIntro && <div className="sk-notes">{example}</div>}
            {!isIntro && (
              <SproutNote
                state={cloud.state}
                notes={cloud.notes}
                text={cloud.text}
                language={language}
                nudge={isCorrect === false}
              />
            )}
          </div>
        </section>
      )}

      {/* -------- the site map -------- */}
      {mapOpen && (
        <aside className="sk-mappanel" aria-label={ui.map}>
          <div className="sk-map-head">
            <strong>{ui.map}</strong>
            <span>
              {Math.min(stepIndex, steps.length)} {ui.parts}
            </span>
            <button type="button" className="sk-chip" onClick={() => setMapOpen(false)}>
              {ui.close}
            </button>
          </div>
          {pickedStep && (
            <div className="sk-map-pick">
              <span className="sk-map-state">
                {picked === stepIndex ? ui.youAreHere : pickedState}
                {patches.has(picked) ? ` · ${ui.inspect}` : ""}
              </span>
              <strong>
                {picked}. {pickedStep.title}
              </strong>
              <span className="sk-map-part">{directionFor(campus.jobs[picked])?.lesson?.title[l] || campus.jobs[picked]?.parts?.[0]?.label?.[l]}</span>
              {picked !== stepIndex &&
                (canJump?.(picked) ? (
                  <button type="button" className="sk-primary is-small" onClick={() => jump(picked)}>
                    {ui.go} →
                  </button>
                ) : (
                  <span className="sk-map-locked">{ui.locked}</span>
                ))}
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
                    <button type="button" onClick={() => setPicked(index)}>
                      {index}. {steps[index]?.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {onPractice && (
            <button
              type="button"
              className="sk-chip"
              onClick={() => {
                setMapOpen(false);
                onPractice();
              }}
            >
              {ui.practice}
            </button>
          )}
        </aside>
      )}
    </div>
  );
}


/* ---------------------------------------------------------- the chooser */

// The 3D school is its own chunk. The app starts fetching it as soon as a
// signed-in learner opens it, so the first lesson rarely waits on it.
export const preloadStage3D = () => import("./Stage3D.jsx");
const Stage3D = lazy(preloadStage3D);

// Until the 3D school arrives, the page is already the school: its sky and
// ground, its skin on the app's controls, and no bar (the bar would show a
// classic label for a moment before the school gives it its own).
function StageLoading({ dark, onShotChange }) {
  useLayoutEffect(() => {
    onShotChange?.("scene");
  }, [onShotChange]);
  return <div className={"sk-stage sk3-loading" + (dark ? " is-dark" : "")} aria-busy="true" />;
}

function canDraw3D() {
  try {
    if (localStorage.getItem("rbe.school.stage") === "2d") return false;
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")));
  } catch {
    return false;
  }
}

// Lessons play in the 3D school; devices without WebGL get the 2D sketch.
export default function SchoolStage(props) {
  const [mode, setMode] = useState(() => (typeof window !== "undefined" && canDraw3D() ? "3d" : "2d"));
  const { onShotChange, enabled } = props;
  const { colorMode } = useColorMode();
  // The school's skin goes on before the first paint, not after the stage
  // loads, so the app never shows a frame of the classic look.
  useLayoutEffect(() => {
    if (enabled === false) return undefined;
    document.documentElement.classList.add("sk-lock", "sk-school");
    return () => document.documentElement.classList.remove("sk-lock", "sk-school");
  }, [enabled]);
  const sketchShot = useCallback(
    (shot) => onShotChange?.(shot === "story" || shot === "arrive" ? "scene" : shot),
    [onShotChange],
  );
  if (props.enabled === false) return <>{props.children}</>;
  if (mode === "3d") {
    return (
      <Suspense fallback={<StageLoading dark={colorMode === "dark"} onShotChange={onShotChange} />}>
        <Stage3D {...props} onFallback={() => setMode("2d")} />
      </Suspense>
    );
  }
  // The sketch draws its own buttons in stories, so the bar steps aside.
  return (
    <SketchStage {...props} onShotChange={sketchShot} />
  );
}

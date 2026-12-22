import React, { cloneElement, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useColorMode } from "@chakra-ui/react";
import Storyboard, { WingBadge } from "./Storyboard.jsx";
import SproutNote from "./SproutNote.jsx";
import CheckIn, { DEFAULT_SHIFT, checkInAction } from "./CheckIn.jsx";
import CodeSlab, { slabTitle } from "./Code.jsx";
import QuestionText from "../components/QuestionText/QuestionText.jsx";
import { codeWidth } from "../utility/shapeCode.js";
import { AssemblyRack, LanternRack, PatchBay, PowerCells, PredictLine, RailYard, Scanner, SocketBoard, TypedTool, trayWidth } from "./Devices.jsx";
import { SchoolWorld } from "./three/scene.js";
import { STATIONS, buildPlan } from "./plan.js";
import { PROLOGUE, UI, WINGS, lang, toolFor } from "./story.js";
import { directionFor } from "./jobs.js";
import { CAST, LINEUPS, speakerFor } from "./cast.js";
import { lineFor, reactionFor } from "./gestures.js";
import { WORK_SOUNDS, workNote } from "./workSounds.js";
import { soundManager } from "../utility/soundManager.js";
import { lessonFrame } from "./lessonDisplay.js";
import { buildCampus } from "./campus.js";
import { deviceFor, initialValue } from "./devices.js";
import { markMiss, markRepaired, readFurthest, writeFurthest } from "./progress.js";
import { getQuestionType } from "../utility/questionTypes.js";
import { useSceneVeilStore } from "../useSceneVeilStore.jsx";
import {
  DEVICE_UI,
  JobProgress,
  LOOK_INSET,
  LookAround,
  QuestionJumpMenu,
  Typewriter,
  play,
  reducedMotion,
  useBarCover,
  useSchoolFont,
  useSchoolSkin,
  useViewport,
} from "./shared.jsx";
import "./school.css";
import "./stage3d.css";

// Lessons move between the grounds and the school's workstations. The menu
// can also show the school as built so far, with nothing else on screen. The app owns
// grading, editors and the action bar; the bar stays on screen in every
// scene, and during a story its button is the story's next step.
const IN_BOARD = new Set(["scanner", "sockets", "assembly"]);
// The 3D easel stays blank; the question is the HTML board laid over it.
const BLANK_BOARD = { title: "", text: "", answer: null, notes: [], progress: 1 };
// How long the board's writing takes to fade off (sk3-board-out in
// stage3d.css). The easel waits this long before it slides away.
const BOARD_FADE_MS = 240;
// After an indoor lesson: how long its result stays up, how long the wipe
// takes to cover the screen, and the longest look at the work outside.
const RESULT_MS = 1300;
const WIPE_MS = 260;
const OUTSIDE_MS = 3400;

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
  onLookAction,
  onFallback,
  demo = false,
  autoStart = demo,
  renderTypedInput,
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
  const crew = speakerFor(job);
  const isIntro = chapter === "introduction" || Boolean(step?.isStudyGuide);
  const opening = Boolean(intro?.show || checkIn) && !isIntro;
  const question = step?.question || {};
  const seed = `${l}-${stepIndex}-${step?.title}`;
  const tool = toolFor(type, language);
  const stationName = STATIONS[job?.station]?.name[l] || "";
  const direction = directionFor(job);
  const part = campus.jobs[stepIndex]?.parts[0];
  const partLabel = direction?.lesson?.title[l] || part?.label[l] || stationName;
  const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  const title = capital(partLabel);
  const siteTitle = capital(part?.label[l] || stationName);

  /* ---------------------------------------------------------- scenes */

  const firstShot = () => (isIntro || opening ? "story" : isCorrect === true ? "done" : "arrive");
  const [shot, setShot] = useState(firstShot);
  const [beat, setBeat] = useState(0);
  const [boardReady, setBoardReady] = useState(false);
  // Looking around the school: the place on screen, and what can be tapped.
  const [look, setLook] = useState(null);
  const [spots, setSpots] = useState([]);
  const [installing, setInstalling] = useState(false);
  const [wingDone, setWingDone] = useState(false);
  const [cue, setCue] = useState("");
  // The outdoor half of an indoor job, and the wipe that takes us there.
  const [outside, setOutside] = useState(false);
  const [wipe, setWipe] = useState("");
  const [jam, setJam] = useState(false);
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
    setLook(null);
    setInstalling(false);
    setWingDone(false);
    setCue("");
    setOutside(false);
    setWipe("");
    setJam(false);
    setRepaired(false);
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
    onShotChange?.(look ? "look" : shot);
  }, [shot, look, onShotChange]);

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
      created = new SchoolWorld(host, { plan, language: l, dark, narrow });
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

  // A new account arrives behind a veil. Lift it once the scene is drawn,
  // so the lot is already there when it clears.
  useEffect(() => {
    if (!world) return undefined;
    const { engine } = world;
    engine.onFrame = () => {
      engine.onFrame = null;
      useSceneVeilStore.getState().reveal();
    };
    return () => {
      engine.onFrame = null;
    };
  }, [world]);

  useEffect(() => {
    world?.setDark(dark);
  }, [world, dark]);

  useEffect(() => {
    if (world) world.narrow = narrow;
  }, [world, narrow]);

  // Saved progress shows in a look around the school. Revisit a lesson at the moment
  // before its build, even on a device that has finished the whole course.
  useLayoutEffect(() => {
    if (!world || !job || worldRef.current !== world) return;
    world.progress(stepIndex, !changingJob && isCorrect === true && !installing);
  }, [world, stepIndex, job]); // eslint-disable-line react-hooks/exhaustive-deps

  /* --------------------------------------------------------- the board */

  // The app's action bar is on screen except in a look around the school.
  const { cover, resting } = useBarCover();
  // A story card or a briefing belongs above the bar at rest. The last
  // answer's report may still be closing when it appears, and following the
  // bar down would make the card drop into place.
  const dock = look ? 0 : shot === "story" || shot === "arrive" ? resting : cover;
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

  // The board leaves the way it arrived, in reverse: its writing fades off,
  // then the blank easel slides away. While it fades, the last board stays
  // mounted as it was, so a jump never flashes the next question.
  const showBoard = !changingJob && boardReady && !look && shot === "work";
  const [boardWas, setBoardWas] = useState(showBoard);
  const [leaving, setLeaving] = useState(false);
  // A look around the school interrupts an answer, so that board stays mounted
  // out of sight, with everything typed and arranged on it, until it is back.
  const [away, setAway] = useState(null);
  if (boardWas !== showBoard) {
    setBoardWas(showBoard);
    setLeaving(!showBoard);
    setAway(!showBoard && look ? jobKey : null);
  }
  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => setLeaving(false), BOARD_FADE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);
  const boardFade = showBoard || leaving ? BOARD_FADE_MS : 0;
  const lastBoard = useRef(null);
  const boardRef = useRef(null);
  const [fitTier, setFitTier] = useState(0);
  // Less space around things, then code answers side by side, then less space
  // still. A question that has to scroll even so gets its room back.
  const fitAttr = [undefined, "compact", "compact", "tight", undefined][fitTier];

  /* -------------------------------------------------------- directing */

  useLayoutEffect(() => {
    if (!world || !job || worldRef.current !== world) return undefined;
    const run = ++runRef.current;
    const alive = () => runRef.current === run && worldRef.current === world;
    if (installing && shot === "done") return undefined;
    setBoardReady(false);
    (async () => {
      if (look) {
        world.hideBoard(boardFade);
        setSpots([]);
        await world.look(look, furthest, LOOK_INSET);
        if (alive()) setSpots(world.survey.spots(look));
        return;
      }
      world.endLook();
      // Ignore the outgoing shot for the single render when a host is
      // changing jobs. Direct jumps between equal shots still need a move.
      const scene = changingJob ? (isIntro || opening ? "story" : "arrive") : shot;
      if (isIntro) {
        if (scene === "story") {
          world.hideBoard(boardFade);
          await world.survey.opening(changingJob ? 0 : beat);
        } else {
          world.write(BLANK_BOARD);
          await world.siteBoard(plan.jobs[1], rect, view, wide);
          if (alive()) setBoardReady(true);
        }
        return;
      }
      const task = world.prepareTask(job, scene === "done");
      if (!task) return;
      if (!world.host(job) && world.sprout.visible && !world.party.length) world.survey.handoff();
      if (scene === "story" || scene === "arrive") {
        world.hideBoard(boardFade);
        world.engine.inset = resting;
        await world.fly(task.shot("arrive"), job.isFirst ? 1500 : 1100, 1.65);
        return;
      }
      if (shot === "work") {
        // Keep the 3D canvas surface blank while flying into position; the
        // crisp HTML question board renders right on top once settled.
        world.write(BLANK_BOARD);
        await world.siteBoard(job, rect, view, wide);
        if (alive()) setBoardReady(true);
        return;
      }
      if (shot === "done" && !installing && !changingJob) {
        world.hideBoard(boardFade);
        world.engine.inset = doneCover;
        task.showComplete();
        await world.fly(task.shot("complete"), 650, 0.3);
      }
    })();
    return undefined;
  }, [world, jobKey, shot, beat, look, rect.x, rect.y, rect.w, rect.h, view.w, view.h]); // eslint-disable-line react-hooks/exhaustive-deps

  // Arriving: the briefing stays until the learner presses Start the job
  // (the bar's main button) or Enter. Only the preview's demo moves on alone.
  const briefLine = direction?.[l] || tool.hint;
  const startWork = useCallback(() => {
    play("click");
    setShot((current) => (current === "arrive" ? "work" : current));
  }, []);
  useEffect(() => {
    if (shot !== "arrive" || look) return undefined;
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
  }, [shot, look, briefLine, startWork, autoStart]);

  // The robot whose line is on screen nods along while it is written out.
  const briefing = shot === "arrive" && !look && !changingJob;
  const telling = isIntro && shot === "story" && !look && beat > 0;
  const speaker = briefing ? crew : telling ? "sprout" : null;
  const speech = briefing ? briefLine : telling ? PROLOGUE[Math.min(beat, PROLOGUE.length - 1)][l] : "";
  useEffect(() => {
    if (!speaker || !speech) return undefined;
    worldRef.current?.talk(lineFor(speaker, speech));
    return () => worldRef.current?.talk();
  }, [speaker, speech]);

  // The whole team is pleased, one after another.
  const cheer = (roles, gap = 130, delay = 0) => {
    const w = worldRef.current;
    w?.talk(...roles.map((role, i) => reactionFor(role, delay + i * gap)));
  };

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
    setOutside(false);
    setWipe("");
    const submission = device ? (value ?? answer) : (answer ?? value);
    if (!demo) {
      if (!missed.current && markRepaired(language, stepIndex)) setRepaired(true);
      writeFurthest(language, stepIndex);
    }
    w.hideBoard(boardFade);
    w.engine.inset = doneCover;
    await w.fly(task.shot("action"), 820, 0.58);
    if (!alive()) return;
    if (task.lesson && w.engine.inset !== doneCoverRef.current) {
      w.engine.inset = doneCoverRef.current;
      await w.fly(task.shot("action"), 260, 0);
      if (!alive()) return;
    }
    play("paint");
    let cues = 0;
    let sounded = 0;
    const onCue = (text) => {
      if (!alive()) return;
      setCue(text);
      // The tool of the robot in charge marks each step with a note.
      const now = performance.now();
      if (now - sounded > 160) soundManager.playNote(WORK_SOUNDS[crew], workNote(crew, cues));
      sounded = now;
      cues += 1;
    };
    await w.perform(job, submission, onCue);
    if (!alive()) return;
    play("sparkle");
    w.smile();
    cheer(w.roles());
    let scene = task;
    if (task.lesson && !reducedMotion()) {
      await w.engine.wait(RESULT_MS, "meanwhile");
      if (!alive()) return;
      setWipe("in");
      await w.engine.wait(WIPE_MS, "meanwhile");
      if (!alive()) return;
      const site = w.meanwhile(job);
      if (site) {
        scene = site;
        setOutside(true);
        setCue("");
        w.engine.inset = doneCoverRef.current;
        w.fly(site.shot("action"), 0);
        setWipe("out");
        play("paint");
        await site.perform(null, undefined, OUTSIDE_MS);
        if (!alive()) return;
        play("sparkle");
        w.smile();
        cheer(w.roles());
      } else setWipe("");
    }
    w.engine.inset = doneCoverRef.current;
    // The crew enjoys it for a moment, then clears the site.
    const clear = async () => {
      await w.engine.wait(620, "meanwhile");
      if (alive()) await scene.leave();
    };
    await Promise.all([w.fly(scene.shot("complete"), job.isLast ? 1650 : 1100, 0.56), clear()]);
    if (!alive()) return;
    if (job.isLast) {
      setWingDone(true);
      play("success");
      if (stepIndex === steps.length - 1) {
        w.talk(reactionFor("sprout", 500));
        await w.parade(job.room);
      } else {
        await w.celebrate(job);
        if (!alive()) return;
        cheer([...LINEUPS[job.chapter], "sprout"], 190);
      }
    }
    if (alive()) setInstalling(false);
  };

  // If the report grows or shrinks while the finished build is on screen,
  // the camera moves to keep the build clear of it.
  useEffect(() => {
    const w = worldRef.current;
    if (!w || shot !== "done" || installing || look || isIntro) return;
    if (!w.task || w.task.job.index !== job?.index || Math.abs((w.engine.inset || 0) - doneCover) < 24) return;
    w.engine.inset = doneCover;
    w.fly(w.task.shot("complete"), 600, 0.2);
  }, [doneCover, shot, installing, look]); // eslint-disable-line react-hooks/exhaustive-deps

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
      if (!demo) markMiss(language, stepIndex);
      setJam(true);
      w?.talk(reactionFor(crew, 320));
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
    if (world && !look && shot === "work" && isCorrect !== true) world.preview(value);
  }, [world, value, shot, isCorrect, look]);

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
        <TypedTool {...toolProps} tool={PredictLine} renderTypedInput={renderTypedInput} />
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
      boardTool = <TypedTool {...toolProps} tool={SocketBoard} renderTypedInput={renderTypedInput} />;
      break;
    default:
      boardTool = <div className={"sk-frame sk-frame-" + type}>{children}</div>;
  }
  // Typed-answer modes have no device, but may still show code to read.
  const showCode = Boolean(question.code) && !IN_BOARD.has(device);

  /* ------------------------------------------------- looking around */

  // The menu offers a look at the school when some of it is standing and the
  // learner is not in the middle of a story or a build.
  const furthest = demo ? stepIndex - (isCorrect ? 0 : 1) : Math.max(readFurthest(language), stepIndex - 1);
  const canLook = !look && furthest > 0 && !isIntro && shot !== "story" && !installing && !isSending;
  const walkTo = (place) => {
    play("select");
    setLook(place);
  };
  const stepBack = () => {
    play("click");
    setLook(look === "classrooms" ? "hall" : look === "campus" ? null : "campus");
  };
  useEffect(() => {
    onLookAction?.(canLook ? { onClick: () => walkTo("campus") } : null);
  }, [canLook]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onLookAction?.(null), []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------------------------------------------- Sprout's note */

  // Adaptive learning: the tutor's note for this question, on the board.
  const noteState = cloud.state === "ready" && !cloud.text && !cloud.notes ? "off" : cloud.state;

  // Step down density synchronously before paint when a dense question would
  // otherwise require scrolling inside the board.
  useLayoutEffect(() => {
    setFitTier(0);
  }, [jobKey, rect.w, rect.h, showBoard, noteState]);

  useLayoutEffect(() => {
    if (!showBoard || fitTier >= 4) return undefined;
    const el = boardRef.current;
    if (!el) return undefined;
    const body = el.querySelector(".sk3-board-body");
    if (!body) return undefined;
    let live = true;
    const measure = () => {
      if (!live) return;
      const boardBox = el.getBoundingClientRect();
      const bodyBox = body.getBoundingClientRect();
      const padBottom = parseFloat(getComputedStyle(el).paddingBottom) || 0;
      const coreBottom = bodyBox.bottom - boardBox.top + el.scrollTop + padBottom;
      if (coreBottom > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) {
        live = false;
        flushSync(() => setFitTier(fitTier + 1));
      }
    };
    // Code takes its shape for this size right after this effect, so the fit is
    // judged after that and still before the screen shows it.
    queueMicrotask(measure);
    // Fonts and images can still move things. After that the size holds, so
    // typing a long answer never shrinks the board.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(body);
    const settled = setTimeout(() => observer?.disconnect(), 400);
    return () => {
      live = false;
      clearTimeout(settled);
      observer?.disconnect();
    };
  }, [showBoard, fitTier, jobKey, rect.w, rect.h, noteState]);

  // Whether there is more of the board below (`data-more` in stage3d.css).
  const [more, setMore] = useState(false);
  useEffect(() => {
    const el = boardRef.current;
    if (!showBoard || !el) return undefined;
    const look = () => setMore(el.scrollTop + el.clientHeight < el.scrollHeight - 24);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(look);
    [el, ...el.children].forEach((child) => observer?.observe(child));
    el.addEventListener("scroll", look, { passive: true });
    look();
    return () => {
      observer?.disconnect();
      el.removeEventListener("scroll", look);
    };
  }, [showBoard, jobKey, noteState]);

  /* ------------------------------------------------------------ render */

  const boardStyle = { left: rect.x, top: rect.y, width: rect.w, height: rect.h };
  const prologue = PROLOGUE[Math.min(beat, PROLOGUE.length - 1)];
  const nextBeat = () => {
    if (beat < PROLOGUE.length - 1) {
      play("click");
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
  const arriving = !look && shot === "arrive" && isCorrect !== true && !isIntro;
  const storyKey = arriving
    ? `arrive-${jobKey}`
    : look || shot !== "story"
      ? ""
      : isIntro
        ? `beat-${beat}`
        : checkIn
          ? `check-${checkIn.kind}`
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
            play("click");
            intro?.onStart?.();
          };
  useEffect(() => {
    onStoryAction?.(storyLabel ? { label: storyLabel, onClick: () => storyRun.current?.() } : null);
  }, [storyLabel, storyKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onStoryAction?.(null), []); // eslint-disable-line react-hooks/exhaustive-deps

  const board = showBoard ? (
    <section key={jobKey} ref={boardRef} className="sk3-board" data-fit={fitAttr} data-more={more || undefined} data-split={fitTier > 1 || undefined} style={boardStyle} aria-label={step?.title}>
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
        <QuestionJumpMenu
          steps={steps}
          stepIndex={stepIndex}
          language={l}
          onJump={onJump}
          canJump={canJump}
        />
      )}
      <div
        className={"sk3-board-body" + (tray ? " has-tray" : "") + (showCode ? " has-code" : "")}
        style={showCode && tray ? { "--cols": codeWidth(question.code), "--tray": trayWidth(question.options) } : undefined}
      >
        <div className="sk3-board-main">
          {question.questionText && !isIntro && (
            <h2 className="sk-question">
              <QuestionText text={question.questionText} />
            </h2>
          )}
          {showCode && (
            <CodeSlab
              code={question.code}
              title={slabTitle(question.code, type)}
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
  ) : null;
  useLayoutEffect(() => {
    if (board) lastBoard.current = board;
  });

  return (
    <div
      className={
        "sk-stage sk3" +
        (dark ? " is-dark" : " is-light") +
        ` shot-${shot}` +
        (look ? " is-looking" : "") +
        (jam ? " is-jam" : "") +
        (wide ? " is-wide" : "")
      }
      style={{ "--dock": `${dock}px` }}
    >
      <div className="sk3-host" ref={hostRef} aria-hidden="true" />

      <header className="sk-hud" hidden={Boolean(look)}>
        <div className="sk-hud-wing" hidden={isIntro && shot === "story"}>
          {wing.numeral && <span className="sk-numeral">{wing.numeral}</span>}
          <span className="sk-hud-text">
            <span className="sk-hud-name">{wing.name[l]}</span>
            {!isIntro && job && <JobProgress job={job} built={shot === "done" && !installing} language={l} />}
          </span>
        </div>
      </header>

      {shot === "story" && !look && (isIntro || checkIn) && (
        <section
          className={
            "sk3-story" +
            (isIntro && beat === 0 ? " is-title" : "") +
            (checkIn?.kind === "idea" && (checkIn.ideaGen?.loading || checkIn.ideaGen?.code) ? " has-idea-code" : "")
          }
          aria-label={wing.name[l]}
        >
          {isIntro ? (
            <>
              {beat === 0 ? (
                <WingBadge chapter="introduction" language={language} />
              ) : (
                <div className="sk3-dialogue">
                  <strong>
                    <i className="sk3-speaker" style={{ "--tone": CAST.sprout.color }} aria-hidden="true" />
                    Sprout
                  </strong>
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
          ) : (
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
              renderTypedInput={renderTypedInput}
            />
          )}
        </section>
      )}

      {shot === "story" && !look && opening && !checkIn && (
        <Storyboard
          chapter={chapter}
          language={language}
          jobTitles={steps
            .filter((_, i) => campus.jobs[i]?.chapter === chapter)
            .map((s) => ({ title: s.title, capstone: Boolean(s.isConversationReview) }))}
        />
      )}

      {shot === "arrive" && !look && (
        <aside className="sk3-brief" aria-live="polite">
          <strong>
            <i className="sk3-speaker" style={{ "--tone": CAST[crew].color }} aria-hidden="true" />
            {CAST[crew].name} · {title}
          </strong>
          <p>
            <Typewriter key={briefLine} text={briefLine} />
          </p>
        </aside>
      )}


      {shot === "done" && !look && !isIntro && (
        <>
          <div className="sk3-caption" role="status">
            {outside ? (
              <>
                <strong>{siteTitle}</strong>
                <span>
                  {installing
                    ? l === "es" ? "Mientras tanto, afuera" : "Meanwhile, outside"
                    : `${repaired ? ui.repaired : l === "es" ? "Construcción lista" : "Build complete"} ✓`}
                </span>
              </>
            ) : direction?.lesson ? (
              <>
                <strong>{cue || (installing ? title : lessonFrame(direction.lesson, l, 1).cue)}</strong>
                {!installing && repaired && <span>{ui.repaired} ✓</span>}
              </>
            ) : (
              <>
                <strong>{wingDone ? (stepIndex === steps.length - 1 ? ui.schoolOpen : ui.wingDone) : title}</strong>
                {installing && cue && !wingDone && <code>{cue}</code>}
                {!installing && (
                  <span>
                    {repaired ? ui.repaired : wingDone ? wing.name[l] : l === "es" ? "Construcción lista" : "Build complete"} ✓
                  </span>
                )}
              </>
            )}
          </div>
        </>
      )}

      {wipe && <div className={"sk3-wipe is-" + wipe} aria-hidden="true" onAnimationEnd={() => wipe === "out" && setWipe("")} />}

      {/* The whiteboard: the writing lines up with the 3D board. */}
      {board ||
        ((leaving || (away === jobKey && shot === "work")) &&
          lastBoard.current &&
          cloneElement(lastBoard.current, { className: "sk3-board " + (leaving ? "is-leaving" : "is-away"), "aria-hidden": true }))}


      {look && <LookAround place={look} spots={spots} language={language} onPick={walkTo} onBack={stepBack} />}
    </div>
  );
}

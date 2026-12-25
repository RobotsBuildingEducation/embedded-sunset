import "regenerator-runtime/runtime";
import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from "react";
import { ChakraProvider, useColorMode } from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import Markdown from "react-markdown";
import ChakraUIRenderer from "chakra-ui-markdown-renderer";
import { MemoryRouter } from "react-router-dom";
import SchoolStage from "./SchoolStage.jsx";
import QuestionText from "../components/QuestionText/QuestionText.jsx";
import { CHECK_INS } from "./CheckIn.jsx";
import { checkAnswer, deviceFeedback, deviceFor, isReady, skillSummary } from "./devices.js";
import { buildCampus } from "./campus.js";
import { lang } from "./story.js";
import { buildSuperLoot, steps as courseSteps } from "../utility/content.jsx";
import { pickProgrammingLanguage, translation } from "../utility/translation.jsx";
import { buildProactiveLearningPrompt, relabelProactiveLearningHeading } from "../utility/proactiveLearning.js";
import { useAdaptiveLearningGeminiChat } from "../hooks/useGeminiChat.jsx";
import { soundManager } from "../utility/soundManager.js";
import { newTheme } from "../App.theme.jsx";
import { isNewQuestionType } from "../utility/questionTypes.js";
import { PlayExample } from "../components/QuestionModes/PlayExample.jsx";
import QuestionMode from "../components/QuestionModes/QuestionMode.jsx";
import { TerminalComponent, VoiceInput } from "../App.jsx";
import { appTheme } from "../theme.js";
import { BottomActionBar } from "../components/BottomActionBar/BottomActionBar.jsx";
import SurfaceModalHost from "../components/SurfaceModalHost.jsx";
import SettingsMenu from "../components/SettingsMenu/SettingsMenu.jsx";
import { useSurfaceModalStore } from "../useSurfaceModalStore.jsx";
import "./preview.css";

const ConversationReview = lazy(() => import("../components/ConversationReview/ConversationReview.jsx"));
const noop = () => {};

// Development-only page for playing every course question in the school
// without an account: /school?q=<index>. The action bar, its menu and every
// modal or drawer it opens are the app's own components, wired the way the
// course wires them, and so are the answer controls. Without an account they
// save nothing to it. Questions
// the tutor grades in the course accept any non-empty answer here. The
// preview's own test controls are behind the "Preview tools" tab (or `).

const readParam = (name) => new URLSearchParams(window.location.search).get(name);

const readIndex = () => {
  const fromUrl = Number(readParam("q"));
  return Number.isInteger(fromUrl) && fromUrl >= 0 ? fromUrl : 0;
};

// Sprout's note: "live" asks the tutor for every question, as the course
// does; "sample" and "writing" are fixed states for checking the layout.
const NOTE_MODES = ["live", "sample", "writing"];

const learnSparkleFloat = keyframes`
  0% { transform: translate3d(0, 5px, 0) scale(0.2) rotate(0deg); opacity: 0; }
  22% { opacity: 1; }
  58% { transform: translate3d(2px, -5px, 0) scale(1) rotate(24deg); opacity: 0.95; }
  100% { transform: translate3d(-2px, -12px, 0) scale(0.35) rotate(58deg); opacity: 0; }
`;

// The setup check-ins, by the job they open: the same jobs as the classic
// onboarding pages they replace. The app idea opens the first job, right
// after the prologue.
const CHECK_IN_AT = { 1: "idea", 2: "shift", 4: "radio", 5: "fund" };

const SAMPLE_NOTE = {
  en: `**Before you answer:** in the course, the adaptive tutor writes this note for this exact question.

A short explanation, an example and a tip:

\`\`\`js
const doorPlate = 25; // a value that will not be reassigned
\`\`\`

Read each line top to bottom and keep track of the value.`,
  es: `**Antes de responder:** en el curso, el tutor adaptativo escribe esta nota para esta pregunta.

Una explicación corta, un ejemplo y un consejo:

\`\`\`js
const doorPlate = 25; // un valor que no se reasigna
\`\`\`

Lee cada línea de arriba abajo y sigue el valor.`,
};

function Preview() {
  const { colorMode, toggleColorMode } = useColorMode();
  const [language, setLanguage] = useState(() => lang(localStorage.getItem("userLanguage")));
  const list = courseSteps[language];
  const demo = readParam("demo") === "1";
  const campus = useMemo(() => buildCampus(list), [list]);
  const [index, setIndex] = useState(() => Math.min(readIndex(), list.length - 1));
  const step = list[index];
  const [draft, setDraft] = useState(null);
  const starter = step.isCode && !step.isTerminal ? step.question?.starterCode : null;
  const value = draft?.key === `${language}-${index}` ? draft.value : (starter ?? null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [misses, setMisses] = useState(0);
  const [seen, setSeen] = useState({});
  const [shot, setShot] = useState("arrive");
  const [story, setStory] = useState(null);
  const [look, setLook] = useState(null);
  const [noteMode, setNoteMode] = useState(() => (NOTE_MODES.includes(readParam("note")) ? readParam("note") : "live"));
  const [checkIn, setCheckIn] = useState(() => (CHECK_INS.includes(readParam("checkin")) ? readParam("checkin") : null));
  const [setupDone, setSetupDone] = useState({});
  const [radio, setRadio] = useState("idle");
  const [toolsOpen, setToolsOpen] = useState(false);
  // What the app's Settings drawer controls.
  const [isAdaptiveLearning, setIsAdaptiveLearning] = useState(readParam("note") !== "off");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [allowPosts, setAllowPosts] = useState(true);
  const [view, setView] = useState("buttons");
  const setUserLanguage = (next) => setLanguage(lang(next));
  const es = language === "es";
  const device = deviceFor(step);
  const typed = !device && typeof value === "string" ? value : "";
  const job = campus.jobs[index];
  const opening = Boolean(!demo && job?.isFirst && job.chapter !== "introduction" && !seen[`${language}-${index}`]);

  // Adaptive learning, run the way the course runs it: a fresh note from the
  // tutor for every question while adaptive learning is on.
  const {
    resetMessages: resetNote,
    messages: noteMessages,
    submitPrompt: askForNote,
    loading: isNoteModelLoading,
  } = useAdaptiveLearningGeminiChat();
  const [note, setNote] = useState("");
  const [noteLoading, setNoteLoading] = useState(false);
  const [sparkles, setSparkles] = useState(false);
  const live = noteMode === "live";
  useEffect(() => {
    resetNote();
    setNote("");
    if (!live || !isAdaptiveLearning || step?.isTerminal) {
      setNoteLoading(false);
      return undefined;
    }
    let current = true;
    setNoteLoading(true);
    askForNote(buildProactiveLearningPrompt({ step, userLanguage: language, programmingLanguage: pickProgrammingLanguage(language) }))
      .catch((error) => current && console.error("Error generating proactive learning support:", error))
      .finally(() => current && setNoteLoading(false));
    return () => {
      current = false;
      resetNote();
    };
  }, [index, step, language, isAdaptiveLearning, live]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const last = noteMessages?.[noteMessages.length - 1];
    if (last?.meta?.chunks?.[last.meta.chunks.length - 1]?.final) {
      setNote(relabelProactiveLearningHeading(last.content, language, index));
    }
  }, [noteMessages, language, index]);
  // When a note arrives the course chimes and the Learn button sparkles.
  useEffect(() => {
    if (!note) return undefined;
    soundManager.resume();
    soundManager.play("pattern");
    setSparkles(true);
    const timer = setTimeout(() => setSparkles(false), 2800);
    return () => clearTimeout(timer);
  }, [note]);
  const noteText = noteMode === "sample" ? SAMPLE_NOTE[language] : note;
  const noteState =
    !isAdaptiveLearning || step?.isTerminal
      ? "off"
      : noteMode === "writing"
        ? "thinking"
        : noteText
          ? "ready"
          : live && (noteLoading || isNoteModelLoading || noteMessages.length > 0)
            ? "thinking"
            : "idle";

  // The record App builds for the answer report, with a made-up account:
  // the course's salary for this job, no sats, and a 5-a-day goal.
  const loot = useMemo(() => buildSuperLoot(), []);
  const record = useMemo(() => {
    const salary = loot[index]?.monetaryValue ?? loot.at(-1)?.monetaryValue ?? 0;
    const daily = (index % 5) + 1;
    return {
      salary,
      salaryProgress: (salary / 120000) * 100,
      stepProgress: ((index + 1) / list.length) * 100,
      balanceProgress: 0,
      dailyGoalProgress: (daily / 5) * 100,
      dailyProgress: daily,
      dailyGoals: 5,
      dailyGoalLabel: translation[language]?.dailyGoal,
    };
  }, [loot, index, list.length, language]);

  const goTo = useCallback(
    (target) => {
      // Arriving at a setup job for the first time opens its check-in.
      const kind = CHECK_IN_AT[target];
      if (kind && !demo && !setupDone[kind] && target === index + 1) {
        setCheckIn(kind);
        setRadio("idle");
      } else if (target !== index) setCheckIn(null);
      setIndex(target);
    },
    [demo, setupDone, index],
  );

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("q", index);
    window.history.replaceState(null, "", url);
    setIsCorrect(null);
    setFeedback("");
    setMisses(0);
  }, [index, language]);

  const onChange = useCallback((next) => setDraft({ key: `${language}-${index}`, value: next }), [language, index]);

  const pass = () => {
    soundManager.play("correct");
    setIsCorrect(true);
    setFeedback(skillSummary(step, es));
  };

  // For trying every station: window.__solve() answers the question right.
  useEffect(() => {
    let timer;
    window.__solve = () => {
      const authored = step.question?.answer;
      if (device) {
        setDraft({ key: `${language}-${index}`, value: device === "scanner" && !Array.isArray(authored) ? [authored] : authored });
      } else {
        setDraft({ key: `${language}-${index}`, value: typeof authored === "string" ? authored : "" });
      }
      clearTimeout(timer);
      timer = setTimeout(pass, 50);
    };
    return () => {
      clearTimeout(timer);
      delete window.__solve;
    };
  }, [step, device, language, index, es]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!demo || step.isStudyGuide || shot !== "work" || isCorrect) return;
    const timer = setTimeout(() => window.__solve?.(), 2050);
    return () => clearTimeout(timer);
  }, [demo, step, shot, isCorrect]);

  const ready = step.isStudyGuide || (device ? isReady(step, value) : typed.trim().length > 0);

  const check = () => {
    if (!ready || isSending || isCorrect === true) return;
    const grade = () => {
      const ok = device ? checkAnswer(step, value) : typed.trim().length > 0;
      soundManager.play(ok ? "correct" : "incorrect");
      setIsSending(false);
      setIsCorrect(ok);
      if (!ok) setMisses((count) => count + 1);
      setFeedback(
        ok || device
          ? deviceFeedback(step, value, es, ok)
          : es
            ? "Vista previa: en el curso, tu tutor califica esta respuesta."
            : "Preview: in the course, your tutor grades this answer.",
      );
    };
    // As in the course: the school grades its own puzzles at once, and only
    // the answers that go to the tutor take a moment.
    if (device) {
      grade();
      return;
    }
    setIsSending(true);
    setIsCorrect(null);
    setTimeout(grade, 700);
  };

  const next = () => goTo(Math.min(list.length - 1, index + 1));

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "`") setToolsOpen((open) => !open);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The same calls the course makes from its action bar.
  const openSurfaceModal = (kind, payload) => useSurfaceModalStore.getState().openActionModal(kind, payload);
  const openLearn = () => useSurfaceModalStore.getState().openLearnModal({ step, userLanguage: language });

  // The course's own answer controls, voice request included.
  const answerProps = {
    useVoice: true,
    resetVoiceState: false,
    stopListening: false,
    setFeedback,
    resetFeedbackMessages: noop,
    step,
    userLanguage: language,
    currentStep: index,
  };
  const renderTypedInput = ({ kind, height, input, voice, ...field }) => (
    <VoiceInput
      {...answerProps}
      {...field}
      isCodeEditor={kind === "code"}
      isSingleLineText={kind === "line"}
      editorHeight={height}
      customInput={input}
      voiceAdapter={voice}
    />
  );
  const answerKey = `${language}-${index}`;
  const answerControl = step.isStudyGuide ? (
    <QuestionText text={step.question?.questionText} />
  ) : step.isTerminal ? (
    <TerminalComponent {...answerProps} key={answerKey} inputValue={typed} setInputValue={onChange} isSending={isSending} isTerminal />
  ) : step.isConversationReview ? (
    <Suspense fallback={null}>
      <ConversationReview
        key={answerKey}
        steps={courseSteps}
        step={step}
        userLanguage={language}
        onSubmit={pass}
        renderTypedInput={renderTypedInput}
      />
    </Suspense>
  ) : isNewQuestionType(step) ? (
    <QuestionMode
      key={answerKey}
      step={step}
      value={value}
      onChange={onChange}
      userLanguage={language}
      renderTypedInput={renderTypedInput}
    />
  ) : (
    <VoiceInput
      {...answerProps}
      key={answerKey}
      value={typed}
      onChange={onChange}
      isCodeEditor={Boolean(step.isCode)}
      isSingleLineText={Boolean(step.isSingleLineText)}
      isTextInput={Boolean(step.isText)}
    />
  );

  return (
    <div className="lp-page">
      <SchoolStage
        demo={demo}
        step={step}
        steps={list}
        stepIndex={index}
        language={language}
        value={device ? value : null}
        onChange={onChange}
        renderTypedInput={renderTypedInput}
        isCorrect={isCorrect}
        isSending={isSending}
        onToggleClassic={() => window.alert(es ? "En el curso, esto abre la vista clásica." : "In the course, this opens the classic view.")}
        cloud={{
          state: noteState,
          notes: noteText ? <Markdown components={ChakraUIRenderer(newTheme)} children={noteText} /> : null,
          text: noteText,
        }}
        intro={{ show: opening, onStart: () => setSeen({ ...seen, [`${language}-${index}`]: true }) }}
        checkIn={
          checkIn
            ? {
                kind: checkIn,
                radio,
                onRadio: () => {
                  setRadio("asking");
                  setTimeout(() => setRadio("on"), 700);
                },
                onFund: () => openSurfaceModal("bitcoin", { userLanguage: language }),
                onDone: () => {
                  setSetupDone({ ...setupDone, [checkIn]: true });
                  setCheckIn(null);
                },
              }
            : null
        }
        onStoryAction={setStory}
        onShotChange={setShot}
        stepsEn={courseSteps.en}
        answer={device ? value : typed}
        onJump={(target) => goTo(target)}
        canJump={() => true}
        onLookAction={setLook}
        example={
          (step.showPreview || step.question?.showPreview) &&
          (device || !isNewQuestionType(step)) &&
          (step.question?.previewCode || step.question?.starterCode) ? (
            <PlayExample key={step.title} es={es} code={step.question.previewCode || step.question.starterCode} />
          ) : null
        }
      >
        {answerControl}
      </SchoolStage>

      {shot !== "look" && shot !== "scene" && (
        <BottomActionBar
          currentStep={index}
          step={step}
          steps={courseSteps}
          userLanguage={language}
          translation={translation}
          isCorrect={isCorrect}
          feedback={feedback}
          onDismissIncorrectFeedback={() => {
            setFeedback("");
            setIsCorrect(null);
          }}
          incorrectAttempts={misses}
          isSending={isSending}
          submitDisabled={!ready || shot === "arrive"}
          primaryAction={
            story ||
            (opening && !checkIn
              ? {
                  label: es ? "Comenzar capítulo" : "Start chapter",
                  onClick: () => setSeen({ ...seen, [`${language}-${index}`]: true }),
                }
              : null)
          }
          chapterMetricLabel={job?.chapter === "tutorial" ? "Tutorial" : job?.chapter ? `${es ? "Capítulo" : "Chapter"} ${job.chapter}` : ""}
          streak={3}
          goalCount={1}
          handleAnswerClick={check}
          handleNextQuestionButtonPress={(event, before) => {
            if (event?.type === "pointerdown" && event.pointerType === "mouse") return;
            before?.();
            next();
          }}
          handleLearnClick={openLearn}
          handleModalCheck={(run) => run?.()}
          openSurfaceModal={openSurfaceModal}
          interval={1440}
          showLearnSparkles={sparkles}
          learnSparkleFloat={learnSparkleFloat}
          handleSelfPacedSettingsSaved={() => {}}
          record={isCorrect === true ? record : null}
          onSeeSchool={look?.onClick}
        />
      )}
      <SurfaceModalHost />

      {/* The course's settings drawer, with Teams and the modals it opens. */}
      <SettingsMenu
        testIsMatch
        isSignedIn={false}
        setIsSignedIn={() => {}}
        steps={courseSteps}
        userLanguage={language}
        setUserLanguage={setUserLanguage}
        currentStep={index}
        view={view}
        setView={setView}
        step={step}
        isAdaptiveLearning={isAdaptiveLearning}
        setIsAdaptiveLearning={setIsAdaptiveLearning}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        onPatreonAuthorized={() => {}}
        allowPosts={allowPosts}
        setAllowPosts={setAllowPosts}
      />

      {/* Test controls for the preview only; not part of the course. */}
      <button type="button" className="lp-tools-tab" onClick={() => setToolsOpen(!toolsOpen)} aria-expanded={toolsOpen}>
        Preview tools
      </button>
      {toolsOpen && (
        <aside className="lp-tools" aria-label="Preview tools">
          <header>
            <strong>Preview tools</strong>
            <button type="button" onClick={() => setToolsOpen(false)} aria-label="Close preview tools">
              ✕
            </button>
          </header>
          <select value={index} onChange={(event) => goTo(Number(event.target.value))} aria-label="Question">
            {list.map((entry, i) => (
              <option key={i} value={i}>
                {i}. {entry.title}
              </option>
            ))}
          </select>
          <div className="lp-tools-row">
            <button type="button" onClick={() => goTo(Math.max(0, index - 1))}>
              ◀ Prev
            </button>
            <button type="button" onClick={next}>
              Next ▶
            </button>
          </div>
          <div className="lp-tools-row">
            <button type="button" onClick={toggleColorMode}>
              {colorMode === "dark" ? "☀ Light" : "☾ Dark"}
            </button>
            <button type="button" onClick={() => setLanguage(es ? "en" : "es")}>
              {es ? "English" : "Español"}
            </button>
          </div>
          <button
            type="button"
            disabled={!isAdaptiveLearning}
            onClick={() => setNoteMode(NOTE_MODES[(NOTE_MODES.indexOf(noteMode) + 1) % NOTE_MODES.length])}
            title="Adaptive learning is switched on and off in Settings"
          >
            Sprout&apos;s note: {isAdaptiveLearning ? noteMode : "off (Settings)"}
            {isAdaptiveLearning && live ? ` · ${noteState === "thinking" ? "writing" : noteState}` : ""}
          </button>
          <button
            type="button"
            disabled={shot !== "work" || step.isStudyGuide || isCorrect === true}
            onClick={() => {
              setToolsOpen(false);
              window.__solve?.();
            }}
          >
            ▶ Watch the build
          </button>
          <span>Setup check-ins</span>
          <div className="lp-tools-row">
            {CHECK_INS.map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => {
                  setToolsOpen(false);
                  setRadio("idle");
                  setCheckIn(kind);
                }}
              >
                {kind}
              </button>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}

export default function SchoolPreview() {
  return (
    <ChakraProvider theme={appTheme}>
      <MemoryRouter>
        <Preview />
      </MemoryRouter>
    </ChakraProvider>
  );
}

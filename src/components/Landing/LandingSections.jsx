import React, { useEffect, useMemo, useRef, useState } from "react";
import { shuffleChoices } from "../../utility/questionTypes.js";
import { useCodeLines } from "../QuestionModes/useCodeLines.jsx";
import { LinksPageLink, PrivacyPolicyLink } from "../PrivacyPolicy.jsx";
import MultipleChoiceQuestion from "../MultipleChoice/MultipleChoice.jsx";
import { PlayExample } from "../QuestionModes/PlayExample.jsx";
import { steps as courseSteps } from "../../utility/content.jsx";
import BottomActionBar from "../BottomActionBar/BottomActionBar.jsx";
import { checkAnswer } from "../../school/devices.js";
import { translation } from "../../utility/translation.jsx";
import { soundManager } from "../../utility/soundManager.js";
import { triggerHaptic } from "tactus";
import { useSurfaceModalStore } from "../../useSurfaceModalStore.jsx";
import {
  getInstantSurfacePressProps,
  runImmediateSurfaceUpdate,
} from "../../utility/instantSurface.js";
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
} from "@chakra-ui/react";
import {
  FiArrowRight,
  FiArrowUpRight,
  FiCheck,
  FiCode,
  FiBookOpen,
} from "react-icons/fi";
import { isNsecSecretKey } from "../../utils/nostrKeyInput.js";
import { WINGS, lang } from "../../school/story.js";
import { landingCopy } from "./landingCopy.js";
import LandingInviteCode from "./LandingInviteCode.jsx";
import BitcoinScholarshipGraphic from "./BitcoinScholarshipGraphic.jsx";
import WhyLearnSection from "./WhyLearnSection.jsx";
import { LandingArt, WING_CREW, WingRobot } from "./LandingArt.jsx";
import {
  doc,
  getDocFromServer,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { database } from "../../database/firebaseResources.jsx";
import {
  buildReadingListDemoData,
  getReadingListDemoId,
  getSavedReadingList,
} from "../../utility/readingListDemo.js";
import "./landing.css";

const DEMO_PREVIEW_NAMES = {
  trace: "LoopTracePreview",
  debug: "AgeBoundaryPreview",
};
const EMPTY_DEMO_GRADE = {
  isCorrect: null,
  feedback: "",
  grade: "",
};
const PROJECT_CODE = [
  '<section class="reading-list">\n  <h1>My reading list</h1>\n  <ul>\n    <li>A book to read</li>\n    <li>An article for later</li>\n  </ul>\n</section>',
  'function Book() {\n  const [read, setRead] =\n    React.useState(false);\n\n  return (\n    <label>\n      <input type="checkbox"\n        checked={read}\n        onChange={() => setRead(!read)}\n      />\n      A book to read\n    </label>\n  );\n}',
  'async function saveBook(book) {\n  await setDoc(\n    doc(database, "books", book.id),\n    {\n      title: book.title,\n      read: book.read\n    }\n  );\n}',
];

function CodeSample({ code, language = "javascript" }) {
  const lines = useCodeLines(code, language);
  return (
    <pre className="lp-code">
      <code>
        {lines.map((line, index) => (
          <span className="lp-code-line" key={index}>
            <span className="lp-line-number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>
              {line.length ? line : " "}
              {index < lines.length - 1 ? "\n" : ""}
            </span>
          </span>
        ))}
      </code>
    </pre>
  );
}

function ExerciseDemo({ copy, userLanguage }) {
  const [mode, setMode] = useState("trace");
  const [answer, setAnswer] = useState(null);
  const [result, setResult] = useState(EMPTY_DEMO_GRADE);
  const [incorrectAttempts, setIncorrectAttempts] = useState(0);
  const [lockoutExpiresAt, setLockoutExpiresAt] = useState(null);
  const [completed, setCompleted] = useState({ trace: false, debug: false });
  const [streak, setStreak] = useState(0);
  const nextPressRef = useRef({});
  const openLearnModal = useSurfaceModalStore((state) => state.openLearnModal);
  const isTrace = mode === "trace";
  const courseStep = useMemo(
    () =>
      courseSteps[userLanguage === "es" ? "es" : "en"].find((step) =>
        step.question?.previewCode?.startsWith(
          `function ${DEMO_PREVIEW_NAMES[mode]}()`,
        ),
      ),
    [mode, userLanguage],
  );
  const ageVariable = userLanguage === "es" ? "edad" : "age";
  const options = useMemo(
    () =>
      shuffleChoices(
        isTrace
          ? courseStep.question.options
          : [
              `${ageVariable} > 21`,
              `${ageVariable} >= 21`,
              `${ageVariable} === 21`,
            ],
      ),
    [ageVariable, courseStep, isTrace],
  );
  const demoStep = {
    group: "1",
    title: isTrace ? copy.trace : copy.debug,
    isCodeTracing: isTrace,
    isMultipleChoice: !isTrace,
    question: {
      questionText: isTrace ? copy.traceQuestion : copy.debugQuestion,
      code: courseStep.question.code || courseStep.question.starterCode,
      previewCode: courseStep.question.previewCode,
      options,
      answer: isTrace ? courseStep.question.answer : `${ageVariable} >= 21`,
    },
  };
  const changeMode = (next) => {
    setMode(next);
    setAnswer(null);
    setResult(EMPTY_DEMO_GRADE);
  };

  // Both samples have fixed choices. Check them with the same local rules as
  // the school, so a visitor can play before the tutor service is available.
  const handleSubmit = () => {
    if (answer === null || result.isCorrect || lockoutExpiresAt) return;
    const isCorrect = checkAnswer(demoStep, answer);
    const feedback = isTrace ? copy.traceFeedback : copy.debugFeedback;
    setResult({
      isCorrect,
      feedback: isCorrect ? feedback.success : feedback.hint,
      grade: isCorrect ? "100" : "0",
    });
    soundManager.play(isCorrect ? "correct" : "incorrect");
    if (isCorrect) {
      setCompleted((previous) => ({ ...previous, [mode]: true }));
      setIncorrectAttempts(0);
      setStreak((previous) => previous + 1);
    } else {
      setStreak(0);
      const attempts = incorrectAttempts + 1;
      setIncorrectAttempts(attempts);
      if (attempts >= 5) setLockoutExpiresAt(Date.now() + 15 * 60 * 1000);
    }
  };
  const nextPress = getInstantSurfacePressProps(
    nextPressRef,
    "demo-next",
    () => {
      triggerHaptic();
      soundManager.resume();
      soundManager.play("next");
      changeMode(isTrace ? "debug" : "trace");
    },
  );
  const completedCount = Object.values(completed).filter(Boolean).length;
  const demoTranslation = {
    ...translation,
    [userLanguage]: {
      ...translation[userLanguage],
      "app.button.answer": copy.submit,
    },
  };
  return (
    <div className="lp-exercise">
      <div className="lp-demo-tabs" role="group" aria-label={copy.demoLabel}>
        {["trace", "debug"].map((tab) => (
          <button
            type="button"
            key={tab}
            aria-pressed={mode === tab}
            disabled={Boolean(lockoutExpiresAt)}
            onClick={() => changeMode(tab)}
          >
            {copy[tab]}
          </button>
        ))}
      </div>
      <div className="lp-exercise-body">
        <p className="lp-question">{demoStep.question.questionText}</p>
        {result.isCorrect && (
          <div className="lp-demo-preview">
            <PlayExample
              key={`${mode}-${userLanguage}`}
              es={userLanguage === "es"}
              code={demoStep.question.previewCode}
            />
          </div>
        )}
        <CodeSample code={demoStep.question.code} />
        <div
          className="lp-answers"
          role="group"
          aria-label={demoStep.question.questionText}
        >
          <MultipleChoiceQuestion
            key={mode}
            question={demoStep.question}
            selectedOption={answer}
            setSelectedOption={setAnswer}
            isDisabled={result.isCorrect === true || Boolean(lockoutExpiresAt)}
          />
        </div>
      </div>
      <div className="lp-demo-dock">
        <BottomActionBar
          embedded
          showMenu={false}
          currentStep={1}
          step={demoStep}
          userLanguage={userLanguage}
          translation={demoTranslation}
          isCorrect={result.isCorrect}
          feedback={result.feedback}
          grade={result.grade}
          submitDisabled={answer === null}
          incorrectAttempts={incorrectAttempts}
          lockoutExpiresAt={lockoutExpiresAt}
          isTimerExpired={lockoutExpiresAt === null}
          handleTimerExpire={() => {
            setLockoutExpiresAt(null);
            setIncorrectAttempts(0);
            setResult(EMPTY_DEMO_GRADE);
          }}
          animatedProgress={completedCount * 50}
          chapterMetricLabel={copy.demoLabel}
          metricTooltips={copy.demoMetrics}
          streak={streak}
          goalCount={completedCount === 2 ? 1 : 0}
          handleAnswerClick={handleSubmit}
          handleNextQuestionButtonPress={(event) => {
            if (event.type === "pointerdown") nextPress.onPointerDown(event);
            else nextPress.onClick(event);
          }}
          handleLearnClick={() =>
            runImmediateSurfaceUpdate(() => {
              openLearnModal({ step: demoStep, userLanguage });
            })
          }
          handleModalCheck={(action) => action()}
          triggerHaptic={triggerHaptic}
          soundManager={soundManager}
          playActionBarSound={(id) => {
            soundManager.resume();
            soundManager.play(id === "learn" ? "next" : id);
          }}
        />
      </div>
    </div>
  );
}

function CourseOutline({ chapters, copy, language }) {
  const [expandedLists, setExpandedLists] = useState({});
  return (
    <Accordion allowToggle defaultIndex={1} className="lp-curriculum">
      {chapters.map((chapter) => {
        const group = chapter.normalizedGroup;
        const isTutorial = group === "tutorial" || group === "0";
        const wingKey = isTutorial ? "tutorial" : group;
        const wing = WINGS[wingKey];
        const crew = WING_CREW[wingKey];
        const expanded = expandedLists[chapter.id];
        const questions = expanded
          ? chapter.questions
          : chapter.questions.slice(0, 4);
        return (
          <AccordionItem key={chapter.id} className="lp-chapter">
            <h3>
              <AccordionButton
                className="lp-chapter-button"
                _hover={{ bg: "transparent" }}
              >
                <span className="lp-chapter-number" aria-hidden="true">
                  {crew ? <WingRobot wing={wingKey} /> : group}
                </span>
                <span className="lp-chapter-heading">
                  <span className="lp-chapter-label">
                    {isTutorial ? copy.tutorial : `${copy.chapter} ${group}`}
                    {wing && ` · ${wing.name[language]}`}
                  </span>
                  <span className="lp-chapter-title">
                    {copy.chapterNames[group] || chapter.chapterLabel}
                  </span>
                </span>
                <span
                  className="lp-chapter-count"
                  aria-label={`${chapter.questions.length} ${copy.questions}`}
                >
                  {chapter.questions.length}
                  <span> {copy.questions}</span>
                </span>
                <AccordionIcon />
              </AccordionButton>
            </h3>
            <AccordionPanel className="lp-chapter-content">
              <p>
                {crew && <strong>{crew.name} · </strong>}
                {copy.chapterDescriptions[group]}
              </p>
              <ul>
                {questions.map((question) => (
                  <li key={question.id}>
                    <FiCheck aria-hidden="true" />
                    <span>{question.title}</span>
                  </li>
                ))}
              </ul>
              {chapter.questions.length > 4 && (
                <button
                  type="button"
                  className="lp-text-button"
                  aria-expanded={Boolean(expanded)}
                  onClick={() =>
                    setExpandedLists((current) => ({
                      ...current,
                      [chapter.id]: !expanded,
                    }))
                  }
                >
                  {expanded
                    ? copy.fewerExercises
                    : `${copy.allExercises} (${chapter.questions.length})`}
                  <FiArrowRight aria-hidden="true" />
                </button>
              )}
            </AccordionPanel>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}

function ProjectPreview({ copy }) {
  const [stage, setStage] = useState(0);
  const [readBooks, setReadBooks] = useState([false, false, false]);
  const [saveStatus, setSaveStatus] = useState("idle");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const documentRef = useRef(null);
  const loadPromise = useRef(null);
  const hasLoaded = useRef(false);
  const pendingSave = useRef(null);
  const isSaving = useRef(false);
  const isDatabaseStage = stage === 2;

  useEffect(() => {
    if (!isDatabaseStage || hasLoaded.current) return;
    let active = true;
    setSaveStatus("loading");
    if (!loadPromise.current) {
      loadPromise.current = Promise.resolve().then(() => {
        documentRef.current = doc(
          database,
          "experiments",
          getReadingListDemoId(window.localStorage),
        );
        return getDocFromServer(documentRef.current);
      });
    }
    loadPromise.current.then(
      (snapshot) => {
        if (!active) return;
        const savedBooks = getSavedReadingList(snapshot.data());
        if (savedBooks) setReadBooks(savedBooks);
        hasLoaded.current = true;
        setSaveStatus(savedBooks ? "saved" : "ready");
      },
      () => {
        if (!active) return;
        loadPromise.current = null;
        setSaveStatus("load-error");
      },
    );
    return () => {
      active = false;
    };
  }, [isDatabaseStage, loadAttempt]);

  const saveBooks = async (books) => {
    if (isSaving.current) return;
    isSaving.current = true;
    pendingSave.current = books;
    setSaveStatus("saving");
    try {
      await setDoc(documentRef.current, {
        ...buildReadingListDemoData(copy.books, books),
        updatedAt: serverTimestamp(),
      });
      pendingSave.current = null;
      setSaveStatus("saved");
    } catch {
      setSaveStatus("save-error");
    } finally {
      isSaving.current = false;
    }
  };
  const toggleBook = (index) => {
    if (isSaving.current || (isDatabaseStage && !hasLoaded.current)) return;
    const next = readBooks.map((read, position) =>
      position === index ? !read : read,
    );
    setReadBooks(next);
    if (isDatabaseStage) void saveBooks(next);
    else setSaveStatus("ready");
  };
  const current = copy.stages[stage];
  const excerptLabel = `${current.tag} · ${copy.excerpt}`;
  const excerptComment =
    stage === 0 ? `<!-- ${excerptLabel} -->` : `// ${excerptLabel}`;
  return (
    <div className="lp-project-demo">
      <div
        className="lp-project-stages"
        role="group"
        aria-label={copy.projectStage}
      >
        {copy.stages.map((item, index) => (
          <button
            type="button"
            aria-pressed={stage === index}
            key={item.tag}
            onClick={() => setStage(index)}
          >
            <span>{String(index + 1).padStart(2, "0")}</span>
            {item.label}
          </button>
        ))}
      </div>
      <div className="lp-project-window">
        <div className="lp-project-source">
          <div className="lp-source-header">
            <FiCode aria-hidden="true" />
            <span>
              {stage === 0
                ? "index.html"
                : stage === 1
                  ? "ReadingList.jsx"
                  : "saveBook.js"}
            </span>
          </div>
          <CodeSample
            code={`${excerptComment}\n${PROJECT_CODE[stage]}`}
            language={
              stage === 0 ? "markup" : stage === 1 ? "jsx" : "javascript"
            }
          />
        </div>
        <div className="lp-project-result">
          <div className="lp-reading-list">
            <FiBookOpen className="lp-book-icon" aria-hidden="true" />
            <h3>{copy.readingList}</h3>
            <p>{copy.readingSubhead}</p>
            <ul>
              {copy.books.map((book, index) => (
                <li key={book}>
                  {stage === 0 ? (
                    <span className="lp-book-bullet" aria-hidden="true" />
                  ) : (
                    <input
                      type="checkbox"
                      aria-label={book}
                      checked={readBooks[index]}
                      disabled={
                        saveStatus === "saving" ||
                        (isDatabaseStage && !hasLoaded.current)
                      }
                      onChange={() => toggleBook(index)}
                    />
                  )}
                  <span
                    className={
                      stage > 0 && readBooks[index] ? "lp-book-read" : ""
                    }
                  >
                    {book}
                  </span>
                </li>
              ))}
            </ul>
            {stage > 0 && (
              <div className="lp-reading-progress">
                <span>
                  {readBooks.filter(Boolean).length} / 3 {copy.read}
                </span>
                <div>
                  <span
                    style={{
                      width: `${(readBooks.filter(Boolean).length / 3) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )}
            {isDatabaseStage && (
              <div
                className="lp-reading-save-status"
                role="status"
                aria-live="polite"
              >
                <span>{copy.readingSaveStatus[saveStatus]}</span>
                {(saveStatus === "load-error" ||
                  saveStatus === "save-error") && (
                  <button
                    type="button"
                    onClick={() => {
                      if (saveStatus === "load-error")
                        setLoadAttempt((attempt) => attempt + 1);
                      else if (pendingSave.current)
                        void saveBooks(pendingSave.current);
                    }}
                  >
                    {copy.retrySave}
                  </button>
                )}
              </div>
            )}
          </div>
          {stage < 2 && (
            <p className="lp-preview-note">
              {stage === 1 ? copy.localPreview : current.tag}
            </p>
          )}
        </div>
      </div>
      <div className="lp-stage-caption" aria-live="polite">
        <h3>{current.title}</h3>
        <p>{current.detail}</p>
      </div>
    </div>
  );
}

export default function LandingSections({
  userLanguage,
  chapters: allChapters,
  questionsAnswered,
  questionCountUnavailable,
  onStart,
  onSignIn,
  userName = "",
  setUserName,
  onCreateAccount,
  isCreatingAccount = false,
  loadingMessage = "",
  errorMessage = "",
  inviteCode,
}) {
  const copy = landingCopy(userLanguage);
  const secretKeyDetected = isNsecSecretKey(userName);
  const footerCreateDisabled =
    isCreatingAccount || userName.trim().length < 2 || secretKeyDetected;
  const chapters = allChapters.filter(
    (chapter) =>
      chapter.normalizedGroup === "tutorial" ||
      /^\d+$/.test(chapter.normalizedGroup),
  );
  const formatNumber = (value) =>
    new Intl.NumberFormat(userLanguage === "es" ? "es-MX" : "en-US").format(
      value,
    );
  const goal = 7500;
  const hasQuestionCount =
    Number.isSafeInteger(questionsAnswered) && questionsAnswered >= 0;
  const questionCountDisplay = hasQuestionCount
    ? formatNumber(questionsAnswered)
    : "—";
  return (
    <div className="landing-story">
      <section
        className="lp-how"
        id="how-to-play"
        aria-labelledby="landing-how-title"
      >
        <div className="lp-container">
          <h2 id="landing-how-title">{copy.howToPlay}</h2>
          <ol>
            {copy.playSteps.map(([title, detail], index) => (
              <li key={title}>
                <LandingArt set="play" index={index} />
                <div>
                  <h3>{title}</h3>
                  <p>{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="lp-container lp-practice lp-section"
        aria-labelledby="landing-practice-title"
      >
        <div className="lp-practice-copy">
          <div>
            <h2 id="landing-practice-title">{copy.practiceTitle}</h2>
            <p className="lp-intro">{copy.practiceIntro}</p>
          </div>
        </div>
        <div>
          <ExerciseDemo
            key={userLanguage}
            copy={copy}
            userLanguage={userLanguage}
          />
        </div>
      </section>

      <section
        className="lp-course-section"
        id="course-map"
        aria-labelledby="landing-course-title"
      >
        <div className="lp-container lp-course lp-section">
          <div>
            <h2 id="landing-course-title">{copy.courseTitle}</h2>
            <p className="lp-intro">{copy.courseIntro}</p>
          </div>
          <CourseOutline
            chapters={chapters}
            copy={copy}
            language={lang(userLanguage)}
          />
        </div>
      </section>

      <section
        className="lp-project-section"
        aria-labelledby="landing-project-title"
      >
        <div className="lp-container lp-section">
          <div className="lp-project-heading">
            <div>
              <h2 id="landing-project-title">{copy.projectTitle}</h2>
            </div>
            <div>
              <p className="lp-intro">{copy.projectIntro}</p>
              <p className="lp-project-note">{copy.projectNote}</p>
            </div>
          </div>
          <ProjectPreview copy={copy} />
        </div>
      </section>

      <WhyLearnSection copy={copy} />

      <section
        className="lp-container lp-community lp-section"
        aria-labelledby="landing-community-title"
      >
        <div>
          <h2 id="landing-community-title">{copy.communityTitle}</h2>
          <p className="lp-intro">{copy.communityIntro}</p>
          <p className="lp-community-team">{copy.walletNote}</p>
        </div>
        <div className="lp-community-stats">
          <BitcoinScholarshipGraphic label={copy.bitcoinGraphicLabel} />
          <div className="lp-stat">
            <strong>{questionCountDisplay}</strong>
            <span>{copy.answered}</span>
            <span className="lp-count-status" role="status">
              {!hasQuestionCount &&
                (questionCountUnavailable
                  ? copy.countUnavailable
                  : copy.countLoading)}
            </span>
          </div>
          <div className="lp-stat">
            <strong>$12,000</strong>
            <span>{copy.scholarships}</span>
          </div>
          <div className="lp-goal">
            <div>
              <span>{copy.communityGoal}</span>
              <span>
                {questionCountDisplay} / {formatNumber(goal)}
              </span>
            </div>
            <div
              className="lp-goal-track"
              role="progressbar"
              aria-label={copy.communityGoal}
              aria-valuenow={
                hasQuestionCount ? Math.min(questionsAnswered, goal) : undefined
              }
              aria-valuemin={0}
              aria-valuemax={goal}
            >
              <span
                style={{
                  width: `${hasQuestionCount ? Math.min((questionsAnswered / goal) * 100, 100) : 0}%`,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <section
        className="lp-container lp-faq lp-section"
        id="faq"
        aria-labelledby="landing-faq-title"
      >
        <div>
          <h2 id="landing-faq-title">{copy.faqTitle}</h2>
        </div>
        <Accordion allowMultiple className="lp-faq-list">
          {copy.faqs.map(([question, answer]) => (
            <AccordionItem key={question}>
              <h3>
                <AccordionButton _hover={{ bg: "transparent" }}>
                  <span>{question}</span>
                  <AccordionIcon />
                </AccordionButton>
              </h3>
              <AccordionPanel>
                <p>{answer}</p>
              </AccordionPanel>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section
        className="lp-start-section"
        aria-labelledby="landing-start-title"
      >
        <div className="lp-container lp-start">
          <div>
            <h2 id="landing-start-title">{copy.startTitle}</h2>
            <p className="lp-intro">{copy.startIntro}</p>
          </div>
          <div className="lp-start-form">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!footerCreateDisabled) {
                  onCreateAccount?.(userName.trim());
                }
              }}
            >
              <label htmlFor="landing-footer-username">{copy.username}</label>
              <div className="lp-form-fields">
                <input
                  id="landing-footer-username"
                  type="text"
                  autoComplete="nickname"
                  placeholder={copy.placeholder}
                  value={userName}
                  disabled={isCreatingAccount}
                  onChange={(event) => setUserName?.(event.target.value)}
                  aria-invalid={secretKeyDetected}
                  aria-describedby={
                    secretKeyDetected ? "landing-footer-key-warning" : undefined
                  }
                />
                <button
                  type="submit"
                  className="lp-button lp-primary"
                  disabled={footerCreateDisabled}
                >
                  {isCreatingAccount ? (
                    <span role="status">{loadingMessage || copy.create}</span>
                  ) : (
                    <>
                      {copy.create}
                      <FiArrowRight aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
              {secretKeyDetected && (
                <p
                  id="landing-footer-key-warning"
                  className="lp-form-error"
                  role="alert"
                >
                  {copy.secretWarning}
                </p>
              )}
              {errorMessage && (
                <p className="lp-form-error" role="alert">
                  {errorMessage}
                </p>
              )}
            </form>
            <p className="lp-returning">
              {copy.returning}{" "}
              <button
                type="button"
                onClick={onSignIn}
                disabled={isCreatingAccount}
              >
                {copy.signIn}
                <FiArrowUpRight aria-hidden="true" />
              </button>
            </p>
            <LandingInviteCode
              invite={inviteCode}
              userLanguage={userLanguage}
              busy={isCreatingAccount}
            />
          </div>
        </div>
      </section>
      <footer className="lp-container lp-footer">
        <PrivacyPolicyLink language={userLanguage} />
        <LinksPageLink />
      </footer>
    </div>
  );
}

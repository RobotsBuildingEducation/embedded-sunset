// CloudTransition.jsx
import React, { useEffect, useRef, useState, useMemo, useId } from "react";
import { Box, Button, Flex, Icon, Text, useColorMode } from "@chakra-ui/react";
import { StarIcon } from "@chakra-ui/icons";
// Icons for additional types
import { FiType, FiAlignLeft } from "react-icons/fi";
import {
  RiCodeSSlashLine,
  RiTerminalLine,
  RiBookOpenLine,
  RiChatQuoteLine,
  RiChat3Line,
  RiBugLine,
  RiCheckboxMultipleLine,
  RiCodeBoxLine,
  RiDragMove2Line,
  RiFlagLine,
  RiFocus3Line,
  RiGitBranchLine,
  RiInputField,
  RiLinkM,
  RiListOrdered2,
  RiMedalLine,
  RiRadioButtonLine,
  RiRouteLine,
} from "react-icons/ri";
import { motion, AnimatePresence } from "framer-motion";
import WaveBar from "../components/WaveBar";
import {
  BASE_QUESTION_COUNT,
  subscribeToQuestionsAnswered,
} from "../utility/nosql";
import { translation } from "../utility/translation";
import { stripInlineCode } from "../utility/inlineCode.js";
import { database } from "../database/firebaseResources";
import { doc, onSnapshot } from "firebase/firestore";
import { steps as defaultSteps } from "../utility/content";
import { soundManager } from "../utility/soundManager";
import { triggerHaptic } from "tactus";

const MotionBox = motion(Box);

const SKILL_NODE_STYLES = {
  previous: {
    accent: "#7c3aed",
    gradient: "linear(to-br, rgba(124,58,237,0.28), rgba(249,168,212,0.26))",
    shadow: "rgba(124,58,237,0.28)",
    highlight: "#c4b5fd",
  },
  current: {
    accent: "#0ea5e9",
    gradient: "linear(to-br, rgba(34,197,94,0.32), rgba(14,165,233,0.28))",
    shadow: "rgba(45,212,191,0.34)",
    highlight: "#99f6e4",
  },
  upcoming: {
    accent: "#6366f1",
    gradient: "linear(to-br, rgba(99,102,241,0.28), rgba(168,85,247,0.24))",
    shadow: "rgba(99,102,241,0.26)",
    highlight: "#a5b4fc",
  },
};

const QUESTION_TYPE_STYLES = {
  order: {
    icon: RiListOrdered2,
    label: "Ordering Challenge",
    accent: "#8b5cf6",
    gradient: "linear(to-br, rgba(139,92,246,0.22), rgba(59,130,246,0.18))",
    halo: "rgba(139,92,246,0.22)",
  },
  multiAnswer: {
    icon: RiCheckboxMultipleLine,
    label: "Multi-Select",
    accent: "#10b981",
    gradient: "linear(to-br, rgba(16,185,129,0.22), rgba(59,130,246,0.14))",
    halo: "rgba(16,185,129,0.18)",
  },
  multiChoice: {
    icon: RiRadioButtonLine,
    label: "Multiple Choice",
    accent: "#0ea5e9",
    gradient: "linear(to-br, rgba(14,165,233,0.22), rgba(99,102,241,0.16))",
    halo: "rgba(14,165,233,0.2)",
  },
  codeTracing: {
    icon: RiRouteLine,
    label: "Code Tracing",
    accent: "#38bdf8",
    gradient: "linear(to-br, rgba(56,189,248,0.22), rgba(99,102,241,0.16))",
    halo: "rgba(56,189,248,0.2)",
  },
  fillCodeBlanks: {
    icon: RiInputField,
    label: "Fill Code Blanks",
    accent: "#84cc16",
    gradient: "linear(to-br, rgba(132,204,22,0.22), rgba(16,185,129,0.16))",
    halo: "rgba(132,204,22,0.18)",
  },
  parsons: {
    icon: RiDragMove2Line,
    label: "Parsons Problem",
    accent: "#8b5cf6",
    gradient: "linear(to-br, rgba(139,92,246,0.22), rgba(59,130,246,0.18))",
    halo: "rgba(139,92,246,0.22)",
  },
  matchPairs: {
    icon: RiLinkM,
    label: "Match the Pairs",
    accent: "#0ea5e9",
    gradient: "linear(to-br, rgba(14,165,233,0.22), rgba(6,182,212,0.16))",
    halo: "rgba(14,165,233,0.2)",
  },
  relevantLine: {
    icon: RiFocus3Line,
    label: "Find the Relevant Line",
    accent: "#f59e0b",
    gradient: "linear(to-br, rgba(245,158,11,0.22), rgba(251,146,60,0.16))",
    halo: "rgba(245,158,11,0.2)",
  },
  bestImplementation: {
    icon: RiMedalLine,
    label: "Best Implementation",
    accent: "#eab308",
    gradient: "linear(to-br, rgba(234,179,8,0.22), rgba(249,115,22,0.16))",
    halo: "rgba(234,179,8,0.2)",
  },
  fixBug: {
    icon: RiBugLine,
    label: "Fix the Bug",
    accent: "#f43f5e",
    gradient: "linear(to-br, rgba(244,63,94,0.22), rgba(249,115,22,0.14))",
    halo: "rgba(244,63,94,0.2)",
  },
  refactoring: {
    icon: RiGitBranchLine,
    label: "Refactoring Challenge",
    accent: "#d946ef",
    gradient: "linear(to-br, rgba(217,70,239,0.22), rgba(99,102,241,0.16))",
    halo: "rgba(217,70,239,0.2)",
  },

  // Expanded types
  singleLine: {
    icon: FiType,
    label: "Single-line Answer",
    accent: "#fb923c",
    gradient: "linear(to-br, rgba(251,146,60,0.22), rgba(253,164,175,0.18))",
    halo: "rgba(251,146,60,0.18)",
  },
  text: {
    icon: FiAlignLeft,
    label: "Open Response",
    accent: "#64748b",
    gradient: "linear(to-br, rgba(100,116,139,0.20), rgba(99,102,241,0.12))",
    halo: "rgba(100,116,139,0.18)",
  },
  code: {
    icon: RiCodeSSlashLine,
    label: "Code (Editor)",
    accent: "#06b6d4",
    gradient: "linear(to-br, rgba(6,182,212,0.22), rgba(14,165,233,0.16))",
    halo: "rgba(6,182,212,0.18)",
  },
  codeCompletion: {
    icon: RiCodeBoxLine,
    label: "Code Completion",
    accent: "#84cc16",
    gradient: "linear(to-br, rgba(132,204,22,0.22), rgba(16,185,129,0.16))",
    halo: "rgba(132,204,22,0.18)",
  },
  terminal: {
    icon: RiTerminalLine,
    label: "Terminal Task",
    accent: "#f43f5e",
    gradient: "linear(to-br, rgba(244,63,94,0.22), rgba(59,130,246,0.12))",
    halo: "rgba(244,63,94,0.18)",
  },
  study: {
    icon: RiBookOpenLine,
    label: "Study Guide",
    accent: "#a78bfa",
    gradient: "linear(to-br, rgba(167,139,250,0.22), rgba(14,165,233,0.14))",
    halo: "rgba(167,139,250,0.20)",
  },
  prompt: {
    icon: RiChatQuoteLine,
    label: "Prompt",
    accent: "#e879f9",
    gradient: "linear(to-br, rgba(232,121,249,0.22), rgba(251,113,133,0.16))",
    halo: "rgba(232,121,249,0.20)",
  },
  conversation: {
    icon: RiChat3Line,
    label: "Conversation",
    accent: "#6366f1",
    gradient: "linear(to-br, rgba(99,102,241,0.22), rgba(14,165,233,0.14))",
    halo: "rgba(99,102,241,0.20)",
  },

  default: {
    icon: StarIcon,
    label: "Skill Quest",
    accent: "#f59e0b",
    gradient: "linear(to-br, rgba(245,158,11,0.22), rgba(249,168,212,0.18))",
    halo: "rgba(245,158,11,0.18)",
  },
};

const skillTreeContainerVariants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { when: "beforeChildren", staggerChildren: 0.08 },
  },
};

const skillNodeVariants = {
  hidden: { opacity: 0, scale: 0.96, y: 16 },
  show: (i = 0) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut",
      delay: i * 0.05,
    },
  }),
};

const extractTextFromNode = (node) => {
  if (node === null || node === undefined) return "";
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map((child) => extractTextFromNode(child)).join(" ");
  }
  if (React.isValidElement(node)) {
    return extractTextFromNode(node.props?.children);
  }
  if (typeof node === "object") {
    return Object.values(node)
      .map((value) => extractTextFromNode(value))
      .join(" ");
  }
  return "";
};
//great
const sanitizeText = (value) =>
  extractTextFromNode(value)
    .replace(/\s+/g, " ")
    .replace(/\u00a0/g, " ")
    .trim();

const truncateText = (value, limit = 140) => {
  if (!value) return "";
  if (value.length <= limit) return value;
  return `${value.slice(0, limit).trim()}…`;
};

const buildStepSummary = (step) => {
  if (!step) return "";
  const description = sanitizeText(step.description);
  const questionText = sanitizeText(stripInlineCode(step.question?.questionText));
  const summary = description || questionText;
  return truncateText(summary);
};

// Returns:
// 'study' | 'order' | 'multiAnswer' | 'multiChoice' |
// 'codeCompletion' | 'terminal' | 'code' | 'singleLine' | 'text' | 'default'
const detectQuestionKind = (step) => {
  if (!step || typeof step !== "object") return "default";
  const q = step.question ?? step;

  // 1) Exercise-specific flags must run before the broader legacy families.
  if (step.isCodeTracing || q?.isCodeTracing) return "codeTracing";
  if (step.isFillCodeBlanks || q?.isFillCodeBlanks) return "fillCodeBlanks";
  if (step.isParsonsProblem || q?.isParsonsProblem) return "parsons";
  if (step.isMatchPairs || q?.isMatchPairs) return "matchPairs";
  if (step.isRelevantLine || q?.isRelevantLine) return "relevantLine";
  if (step.isBestImplementation || q?.isBestImplementation)
    return "bestImplementation";
  if (step.isFixBug || q?.isFixBug) return "fixBug";
  if (step.isRefactoringChallenge || q?.isRefactoringChallenge)
    return "refactoring";

  // 2) Explicit legacy flags
  if (step.isStudyGuide || q?.isStudyGuide) return "study";
  if (step.isSelectOrder || q?.isSelectOrder) return "order";
  if (step.isMultipleAnswerChoice || q?.isMultipleAnswerChoice)
    return "multiAnswer";
  if (step.isMultipleChoice || q?.isMultipleChoice) return "multiChoice";
  if (step.isCodeCompletion || q?.isCodeCompletion) return "codeCompletion";

  // 3) Code family
  if (step.isCode || q?.isCode) {
    const isTerminal = Boolean(step.isTerminal ?? q?.isTerminal);
    return isTerminal ? "terminal" : "code";
  }

  // 4) Text inputs
  if (step.isSingleLineText || q?.isSingleLineText) return "singleLine";
  if (step.isText || q?.isText) return "text";

  // 5) Lightweight inference
  const answer = q?.answer ?? q?.answers ?? step.answer;
  if (Array.isArray(answer) && answer.length > 1) return "multiAnswer";

  const options = q?.options ?? q?.choices ?? q?.variants ?? q?.items;
  if (Array.isArray(options) && options.length > 0) return "multiChoice";

  return "default";
};

// ---- Level-based background ----
const LIGHT_TRANSITION_THEMES = {
  tutorial: {
    skyTop: "#e3f2fd",
    skyBottom: "#ffffff",
    clouds: [
      "rgba(255,255,255,0.75)",
      "rgba(224,240,255,0.65)",
      "rgba(245,224,255,0.65)",
      "rgba(255,240,245,0.65)",
      "rgba(255,255,224,0.65)",
    ],
  },
  1: {
    skyTop: "#e1f5fe",
    skyBottom: "#ffffff",
    clouds: [
      "rgba(224,240,255,0.7)",
      "rgba(210,235,255,0.55)",
      "rgba(255,255,255,0.65)",
    ],
  },
  2: {
    skyTop: "#f3e5f5",
    skyBottom: "#ffffff",
    clouds: [
      "rgba(245,224,255,0.7)",
      "rgba(233,215,251,0.55)",
      "rgba(255,255,255,0.65)",
    ],
  },
  3: {
    skyTop: "#fff8e1",
    skyBottom: "#ffffff",
    clouds: [
      "rgba(255,255,224,0.7)",
      "rgba(255,244,214,0.55)",
      "rgba(255,255,255,0.65)",
    ],
  },
  4: {
    skyTop: "#e0f7fa",
    skyBottom: "#ffffff",
    clouds: [
      "rgba(224,247,250,0.7)",
      "rgba(204,242,245,0.55)",
      "rgba(255,255,255,0.65)",
    ],
  },
  5: {
    skyTop: "#e8f5e9",
    skyBottom: "#ffffff",
    clouds: [
      "rgba(232,245,233,0.7)",
      "rgba(220,240,225,0.55)",
      "rgba(255,255,255,0.65)",
    ],
  },
  night: {
    skyTop: "#0b1023",
    skyBottom: "#1a2038",
    clouds: [
      "rgba(7,12,27,0.76)",
      "rgba(15,23,42,0.72)",
      "rgba(30,41,59,0.64)",
    ],
    cloudHighlight: "rgba(71,85,105,0.28)",
    cloudFade: "rgba(2,6,23,0)",
  },
};

const createDarkTransitionTheme = (glows = []) => ({
  skyTop: "#040816",
  skyBottom: "#101836",
  clouds: ["rgba(7,12,27,0.76)", "rgba(15,23,42,0.72)", "rgba(30,41,59,0.64)"],
  cloudHighlight: "rgba(71,85,105,0.28)",
  cloudFade: "rgba(2,6,23,0)",
  sparkleColor: "191,219,254",
  sparkleCrossColor: "255,255,255",
  glows,
});

const DARK_TRANSITION_THEMES = {
  tutorial: createDarkTransitionTheme([
    { x: 0.18, y: 0.18, radius: 0.34, color: "rgba(56,189,248,0.16)" },
    { x: 0.82, y: 0.16, radius: 0.3, color: "rgba(168,85,247,0.14)" },
    { x: 0.48, y: 0.72, radius: 0.42, color: "rgba(37,99,235,0.10)" },
  ]),
  1: createDarkTransitionTheme([
    { x: 0.2, y: 0.18, radius: 0.34, color: "rgba(34,211,238,0.18)" },
    { x: 0.78, y: 0.2, radius: 0.28, color: "rgba(59,130,246,0.12)" },
    { x: 0.42, y: 0.76, radius: 0.4, color: "rgba(14,165,233,0.10)" },
  ]),
  2: createDarkTransitionTheme([
    { x: 0.18, y: 0.18, radius: 0.36, color: "rgba(192,132,252,0.16)" },
    { x: 0.8, y: 0.24, radius: 0.28, color: "rgba(139,92,246,0.14)" },
    { x: 0.52, y: 0.74, radius: 0.38, color: "rgba(79,70,229,0.08)" },
  ]),
  3: createDarkTransitionTheme([
    { x: 0.22, y: 0.2, radius: 0.32, color: "rgba(250,204,21,0.12)" },
    { x: 0.76, y: 0.18, radius: 0.28, color: "rgba(245,158,11,0.10)" },
    { x: 0.54, y: 0.72, radius: 0.42, color: "rgba(59,130,246,0.08)" },
  ]),
  4: createDarkTransitionTheme([
    { x: 0.16, y: 0.22, radius: 0.34, color: "rgba(45,212,191,0.14)" },
    { x: 0.82, y: 0.16, radius: 0.26, color: "rgba(34,211,238,0.12)" },
    { x: 0.46, y: 0.74, radius: 0.42, color: "rgba(14,165,233,0.10)" },
  ]),
  5: createDarkTransitionTheme([
    { x: 0.18, y: 0.18, radius: 0.32, color: "rgba(74,222,128,0.14)" },
    { x: 0.8, y: 0.18, radius: 0.28, color: "rgba(45,212,191,0.12)" },
    { x: 0.52, y: 0.76, radius: 0.42, color: "rgba(59,130,246,0.08)" },
  ]),
  night: createDarkTransitionTheme([
    { x: 0.18, y: 0.16, radius: 0.32, color: "rgba(56,189,248,0.12)" },
    { x: 0.8, y: 0.18, radius: 0.26, color: "rgba(99,102,241,0.14)" },
    { x: 0.48, y: 0.74, radius: 0.42, color: "rgba(76,29,149,0.10)" },
  ]),
};

const CloudTransition = ({
  userLanguage,
  clonedStep,
  isActive,
  salary,
  salaryProgress,
  stepProgress,
  balanceProgress,
  dailyGoalProgress,
  dailyProgress,
  dailyGoals,
  dailyGoalLabel,
  message,
  detail,
  onContinue,
  showContinueButton = true,
  onContinueReadyChange,
  currentStepIndex,
  stepsMap,
  children,
}) => {
  const { colorMode } = useColorMode();
  const isDarkMode = colorMode === "dark";
  const canvasRef = useRef(null);
  const [canContinue, setCanContinue] = useState(false);
  const isNightTransition = String(clonedStep).toLowerCase() === "night";
  const [renderRichContent, setRenderRichContent] = useState(isActive);
  const [displaySalary, setDisplaySalary] = useState(salary);
  const prevSalary = useRef(salary);

  const [questionsAnswered, setQuestionsAnswered] =
    useState(BASE_QUESTION_COUNT);
  const QUESTION_GOAL = 7500;
  const questionProgress = Math.min(
    (questionsAnswered / QUESTION_GOAL) * 100,
    100,
  );

  const [userNpub, setUserNpub] = useState(() => {
    if (typeof window === "undefined") {
      return null;
    }
    return localStorage.getItem("local_npub");
  });

  const connectorBaseId = useId();

  useEffect(() => {
    if (!isActive || typeof document === "undefined") return undefined;

    const frameId = window.requestAnimationFrame(() => {
      document.getElementById("immediate-cloud-transition-shell")?.remove();
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [isActive]);

  useEffect(() => {
    setRenderRichContent(isActive);
  }, [isActive]);

  useEffect(() => {
    if (!renderRichContent) return undefined;

    const unsubscribe = subscribeToQuestionsAnswered(setQuestionsAnswered);
    return () => unsubscribe();
  }, [renderRichContent]);

  useEffect(() => {
    if (!renderRichContent) {
      return undefined;
    }

    if (typeof window === "undefined") {
      return undefined;
    }

    const handleStorage = (event) => {
      if (event.key === "local_npub" && event.newValue) {
        setUserNpub(event.newValue);
      }
    };

    window.addEventListener("storage", handleStorage);

    if (!userNpub) {
      const storedNpub = localStorage.getItem("local_npub");
      if (storedNpub) {
        setUserNpub(storedNpub);
      } else {
        const intervalId = window.setInterval(() => {
          const cachedNpub = localStorage.getItem("local_npub");
          if (cachedNpub) {
            setUserNpub(cachedNpub);
            window.clearInterval(intervalId);
          }
        }, 300);

        return () => {
          window.removeEventListener("storage", handleStorage);
          window.clearInterval(intervalId);
        };
      }
    }

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, [renderRichContent, userNpub]);

  // Chapter key
  const groupKey = useMemo(() => {
    const g = clonedStep?.group ?? clonedStep ?? "tutorial";
    const s = String(g).toLowerCase();
    return s === "0" ? "tutorial" : s;
  }, [clonedStep]);

  const transitionTheme = useMemo(() => {
    const paletteSet = isDarkMode
      ? DARK_TRANSITION_THEMES
      : LIGHT_TRANSITION_THEMES;
    return paletteSet[groupKey] ?? paletteSet.tutorial;
  }, [groupKey, isDarkMode]);

  const copyColor = isDarkMode ? "appText" : "purple.600";
  const labelColor = isDarkMode ? "appTextMuted" : "purple.500";
  const buttonBg = isDarkMode
    ? "rgba(12,21,40,0.78)"
    : "rgba(255,255,255,0.14)";
  const buttonBorder = isDarkMode
    ? "rgba(250,204,21,0.42)"
    : "rgba(250,204,21,0.58)";
  const buttonShadow = isDarkMode
    ? "0 20px 44px rgba(2,6,23,0.34)"
    : "0 14px 32px rgba(15,23,42,0.10)";

  const skillTreeNodes = useMemo(() => {
    if (!renderRichContent) {
      return [];
    }

    const mapSource = stepsMap ?? defaultSteps;
    const availableMap = mapSource ?? {};
    const mapKeys = Object.keys(availableMap);

    if (mapKeys.length === 0) {
      return [];
    }

    const localeKey = (() => {
      if (
        userLanguage &&
        Array.isArray(availableMap[userLanguage]) &&
        availableMap[userLanguage].length > 0
      ) {
        return userLanguage;
      }
      if (Array.isArray(availableMap.en) && availableMap.en.length > 0) {
        return "en";
      }
      if (userLanguage && availableMap[userLanguage]) {
        return userLanguage;
      }
      if (availableMap.en) {
        return "en";
      }
      return mapKeys[0];
    })();

    const localeSteps = (availableMap && availableMap[localeKey]) || [];
    if (!localeSteps?.length) {
      return [];
    }

    const normalizeIndex = (value) => {
      if (typeof value === "number" && Number.isFinite(value)) {
        return value;
      }
      if (typeof value === "string" && value.trim() !== "") {
        const parsed = Number(value);
        if (Number.isFinite(parsed)) {
          return parsed;
        }
      }
      return null;
    };

    let activeIndex = normalizeIndex(currentStepIndex);

    if (
      activeIndex === null ||
      activeIndex < 0 ||
      activeIndex >= localeSteps.length
    ) {
      activeIndex = localeSteps.findIndex((step) => {
        if (!step || typeof step !== "object") return false;
        if (step?.title && clonedStep?.title) {
          return step.title === clonedStep.title;
        }
        if (step?.group && clonedStep?.group) {
          return step.group === clonedStep.group;
        }
        const stepSummary = buildStepSummary(step);
        const clonedSummary = buildStepSummary(clonedStep);
        return stepSummary && clonedSummary
          ? stepSummary === clonedSummary
          : false;
      });
    }

    if (activeIndex === null || activeIndex < 0) {
      activeIndex = 0;
    }

    activeIndex = Math.min(Math.max(activeIndex, 0), localeSteps.length - 1);

    const nodes = [];

    const pushNode = (step, index, type) => {
      if (!step) return;
      const questionKind = detectQuestionKind(step);
      nodes.push({
        id: `${type}-${index}`,
        index,
        type,
        title: step?.title || `Question ${index + 1}`,
        questionKind,
      });
    };

    // Previous node is intentionally NOT added anymore
    pushNode(localeSteps[activeIndex], activeIndex, "current");

    if (activeIndex + 1 < localeSteps.length) {
      pushNode(localeSteps[activeIndex + 1], activeIndex + 1, "upcoming");
    }

    if (activeIndex + 2 < localeSteps.length) {
      pushNode(localeSteps[activeIndex + 2], activeIndex + 2, "upcoming");
    }

    return nodes;
  }, [clonedStep, currentStepIndex, renderRichContent, stepsMap, userLanguage]);

  const currentNode = useMemo(
    () => skillTreeNodes.find((node) => node.type === "current"),
    [skillTreeNodes],
  );
  const upcomingNodes = useMemo(
    () => skillTreeNodes.filter((node) => node.type === "upcoming"),
    [skillTreeNodes],
  );
  const hasSkillTree = skillTreeNodes.length > 0;
  const hasTransitionData = Boolean(
    message ||
      detail ||
      salaryProgress ||
      stepProgress ||
      (displaySalary && displaySalary > 0),
  );

  // Only show current + upcoming (no previous)
  const displayNodes = useMemo(() => {
    const list = [];
    if (currentNode) list.push(currentNode);
    if (upcomingNodes.length) list.push(...upcomingNodes);
    return list;
  }, [currentNode, upcomingNodes]);

  // Node renderer — no hover/tap; current node emphasized with border & glow
  const renderSkillNode = (node, index) => {
    if (!node) return null;
    const typeStyle =
      QUESTION_TYPE_STYLES[node.questionKind] ?? QUESTION_TYPE_STYLES.default;
    const IconComponent = typeStyle.icon ?? StarIcon;

    const statusStyle =
      SKILL_NODE_STYLES[node.type] ?? SKILL_NODE_STYLES.upcoming;

    const accent = typeStyle.accent ?? statusStyle.accent;
    const gradient = typeStyle.gradient ?? statusStyle.gradient;
    const isCurrent = node.type === "current";

    return (
      <MotionBox
        variants={skillNodeVariants}
        custom={index}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        borderRadius="full"
        px={{ base: 4, md: 5 }}
        py={{ base: 3, md: 4 }}
        bg="appSurfaceElevated"
        backdropFilter="blur(10px)"
        boxShadow={
          isCurrent
            ? `0 18px 36px ${accent}40, 0 0 0 2px ${accent}33 inset`
            : isDarkMode
              ? "0 14px 30px rgba(2,6,23,0.34)"
              : "0 8px 16px rgba(0,0,0,0.06)"
        }
        borderWidth={isCurrent ? "2px" : "1px"}
        borderColor={isCurrent ? accent : `${accent}33`}
        position="relative"
        overflow="hidden"
        width="100%"
        maxW="360px"
      >
        <Box
          position="absolute"
          inset={0}
          bgGradient={gradient}
          opacity={
            isCurrent ? (isDarkMode ? 0.34 : 0.26) : isDarkMode ? 0.18 : 0.14
          }
          pointerEvents="none"
        />
        <Flex align="center" gap={4} position="relative" zIndex={1}>
          <Box
            w={{ base: "46px", md: "52px" }}
            h={{ base: "46px", md: "52px" }}
            borderRadius="full"
            display="flex"
            alignItems="center"
            justifyContent="center"
            bgGradient={`radial-gradient(circle at 30% 30%, ${accent}33, transparent 70%)`}
            boxShadow={
              isCurrent ? `0 14px 28px ${accent}33` : `0 10px 20px ${accent}22`
            }
          >
            <Icon
              as={IconComponent}
              boxSize={{ base: "24px", md: "30px" }}
              color={accent}
            />
          </Box>
          <Text
            fontSize="lg"
            fontWeight={isCurrent ? "bold" : "semibold"}
            color={isCurrent ? "appText" : "appTextMuted"}
          >
            {node.title}
          </Text>
        </Flex>
      </MotionBox>
    );
  };

  const renderConnector = (fromNode, toNode, index) => {
    const fromStyle =
      QUESTION_TYPE_STYLES[fromNode?.questionKind] ??
      QUESTION_TYPE_STYLES.default;
    const toStyle =
      QUESTION_TYPE_STYLES[toNode?.questionKind] ??
      QUESTION_TYPE_STYLES.default;
    const gradientId = `${connectorBaseId}-connector-${index}`;

    return (
      <Box
        as="svg"
        key={`connector-${index}`}
        width="160px"
        height="120px"
        viewBox="0 0 160 120"
        preserveAspectRatio="none"
        opacity={isDarkMode ? 0.92 : 0.8}
        mx="auto"
      >
        <defs>
          <linearGradient id={gradientId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor={fromStyle.accent} stopOpacity="0.72" />
            <stop offset="100%" stopColor={toStyle.accent} stopOpacity="0.72" />
          </linearGradient>
        </defs>
        <path
          d="M80 0 C 132 28, 36 72, 80 120"
          stroke={`url(#${gradientId})`}
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M80 0 C 108 32, 52 68, 80 120"
          stroke={`url(#${gradientId})`}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          opacity="0.4"
        />
      </Box>
    );
  };

  useEffect(() => {
    if (!isActive) {
      setCanContinue(false);
      onContinueReadyChange?.(false);
      return;
    }
    setCanContinue(false);
    onContinueReadyChange?.(false);
    const id = setTimeout(() => { setCanContinue(true); onContinueReadyChange?.(true); }, 200);

    if (!isNightTransition) {
      soundManager.play("sparkle");
    } else {
      soundManager.play("success");
    }

    return () => clearTimeout(id);
  }, [isActive, isNightTransition, onContinueReadyChange]);

  // salary count-up
  useEffect(() => {
    const start = prevSalary.current || 0;
    const end = salary || 0;
    if (start === end) {
      setDisplaySalary(end);
      return;
    }
    let startTime;
    let frameId;
    const step = (t) => {
      if (!startTime) startTime = t;
      const p = Math.min((t - startTime) / 800, 1);
      setDisplaySalary(Math.floor(start + (end - start) * p));
      if (p < 1) frameId = requestAnimationFrame(step);
      else prevSalary.current = end;
    };
    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [salary]);

  // level-based canvas sky
  useEffect(() => {
    if (!isActive || !renderRichContent) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const setSize = () => {
      const isCompactViewport = window.innerWidth < 768;
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        isCompactViewport ? 1.5 : 2,
      );
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(window.innerWidth * ratio);
      canvas.height = Math.floor(window.innerHeight * ratio);
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    setSize();

    const isCompactViewport = width < 768 || height < 720;
    const cloudCount = isCompactViewport
      ? isDarkMode
        ? 7
        : 8
      : isDarkMode
        ? 14
        : 16;
    const sparkleCount = isCompactViewport
      ? isDarkMode
        ? 42
        : 52
      : isDarkMode
        ? 110
        : 130;
    const cloudBaseRadius = isCompactViewport ? 64 : 90;
    const cloudRadiusVariance = isCompactViewport ? 92 : 150;
    let lastFrameTime = 0;

    // Bigger, multi-lobe clouds for visibility
    const clouds = Array.from({ length: cloudCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: cloudBaseRadius + Math.random() * cloudRadiusVariance,
      speedY: 0.24 + Math.random() * 0.32,
      speedX: (Math.random() - 0.5) * 0.16,
      wobble: Math.random() * Math.PI * 2,
      color:
        transitionTheme.clouds[
          Math.floor(Math.random() * transitionTheme.clouds.length)
        ],
    }));

    const sparkles = Array.from({ length: sparkleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.9,
      baseA: 0.3 + Math.random() * 0.55,
      flicker: Math.random() * Math.PI * 2,
      vy: 0.12 + Math.random() * 0.22,
      vx: (Math.random() - 0.5) * 0.05,
    }));

    const drawCloudLobe = (cx, cy, r, color) => {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, color);
      grad.addColorStop(1, transitionTheme.cloudFade || "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = (timestamp = 0) => {
      if (isCompactViewport && timestamp - lastFrameTime < 33) {
        animationId = requestAnimationFrame(draw);
        return;
      }
      lastFrameTime = timestamp;

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, transitionTheme.skyTop);
      sky.addColorStop(1, transitionTheme.skyBottom);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      transitionTheme.glows?.forEach((glow) => {
        const glowGradient = ctx.createRadialGradient(
          width * glow.x,
          height * glow.y,
          0,
          width * glow.x,
          height * glow.y,
          Math.max(width, height) * glow.radius,
        );
        glowGradient.addColorStop(0, glow.color);
        glowGradient.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glowGradient;
        ctx.fillRect(0, 0, width, height);
      });

      // Clouds
      clouds.forEach((c) => {
        c.wobble += 0.01;
        const wobbleY = Math.sin(c.wobble) * 0.18;

        drawCloudLobe(c.x, c.y, c.radius, c.color);
        drawCloudLobe(
          c.x - c.radius * 0.42,
          c.y - c.radius * 0.08,
          c.radius * 0.85,
          c.color,
        );
        drawCloudLobe(
          c.x + c.radius * 0.46,
          c.y - c.radius * 0.1,
          c.radius * 0.88,
          c.color,
        );

        // glossy highlight
        ctx.save();
        ctx.globalAlpha = isDarkMode ? 0.12 : 0.16;
        drawCloudLobe(
          c.x - c.radius * 0.18,
          c.y - c.radius * 0.28,
          c.radius * 0.9,
          transitionTheme.cloudHighlight || "rgba(255,255,255,0.9)",
        );
        ctx.restore();

        // motion
        c.y -= c.speedY + wobbleY;
        c.x += c.speedX;

        if (c.y + c.radius < 0) {
          c.y = height + c.radius;
          c.x = Math.random() * width;
        }
        if (c.x - c.radius > width) c.x = -c.radius;
        if (c.x + c.radius < 0) c.x = width + c.radius;
      });

      // Sparkles (additive)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      sparkles.forEach((s, i) => {
        s.flicker += 0.12 + (i % 5) * 0.005;
        const a = s.baseA * (0.5 + 0.5 * Math.sin(s.flicker));
        const r = s.r * (0.85 + 0.3 * Math.sin(s.flicker * 1.7));

        ctx.fillStyle = `rgba(${transitionTheme.sparkleColor || "255,215,0"},${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();

        if ((i + (s.flicker | 0)) % 7 === 0) {
          ctx.globalAlpha = a * 0.9;
          ctx.beginPath();
          ctx.moveTo(s.x - r * 1.8, s.y);
          ctx.lineTo(s.x + r * 1.8, s.y);
          ctx.moveTo(s.x, s.y - r * 1.8);
          ctx.lineTo(s.x, s.y + r * 1.8);
          ctx.lineWidth = 0.8;
          ctx.strokeStyle = `rgba(${transitionTheme.sparkleCrossColor || "255,215,0"},0.9)`;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        s.y -= s.vy;
        s.x += s.vx;
        if (s.y < -4) {
          s.y = height + 4;
          s.x = Math.random() * width;
        }
        if (s.x < -4) s.x = width + 4;
        if (s.x > width + 4) s.x = -4;
      });
      ctx.restore();

      animationId = requestAnimationFrame(draw);
    };

    animationId = requestAnimationFrame(draw);

    const onResize = () => {
      setSize();
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", onResize);
    };
  }, [isActive, renderRichContent, transitionTheme, isDarkMode]);

  return (
    <AnimatePresence>
      {isActive && (
        <Box
          as={motion.div}
          position="fixed"
          top={0}
          left={0}
          w="100vw"
          h="100vh"
          zIndex={2000}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          bg={`linear-gradient(180deg, ${transitionTheme.skyTop} 0%, ${transitionTheme.skyBottom} 100%)`}
          overflowY="auto"
          pb={showContinueButton ? 0 : "260px"}
          display="flex"
          flexDirection="column"
          alignItems="center"
        >
          {renderRichContent && (
            <Box
              as="canvas"
              ref={canvasRef}
              position="fixed"
              top={0}
              left={0}
              w="100%"
              h="100%"
              zIndex={0}
              pointerEvents="none"
            />
          )}

          {renderRichContent && children ? (
            <Box w="100%" maxW="600px" zIndex={1}>
              {children}
            </Box>
          ) : renderRichContent ? (
            <MotionBox
              initial={{ opacity: 0, y: 18, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              textAlign="center"
              color={copyColor}
              w="90%"
              maxW="420px"
              px={isDarkMode ? 5 : 0}
              py={isDarkMode ? 4 : 0}
              borderRadius="28px"
              bg={isDarkMode ? "rgba(5,8,21,0.28)" : "transparent"}
              borderWidth={isDarkMode ? "1px" : "0px"}
              borderColor={
                isDarkMode ? "rgba(148,163,184,0.18)" : "transparent"
              }
              boxShadow={isDarkMode ? "0 30px 80px rgba(2,6,23,0.32)" : "none"}
              backdropFilter={isDarkMode ? "blur(14px)" : "none"}
            >
              {hasTransitionData && (
                <Text
                  as={motion.p}
                  fontSize="md"
                  mt={6}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 0.92, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.15 }}
                >
                  <Text
                    as={motion.p}
                    fontSize="3xl"
                    fontWeight="bold"
                    mb={4}
                    initial={{ scale: 0.94, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.55 }}
                    color="#05f569"
                    style={{
                      textShadow: isDarkMode
                        ? "0 0 18px rgba(74,222,128,0.22)"
                        : "0 0 12px rgba(5,245,105,0.25)",
                    }}
                  >
                    +${(displaySalary ?? 0).toLocaleString()}/yr
                  </Text>

                  {detail && (
                    <Text
                      as={motion.p}
                      fontSize="sm"
                      mt={2}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 0.85, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.25 }}
                    >
                      {detail}
                    </Text>
                  )}

                  {/* Salary bar */}
                  <Box w="100%" mx="auto" mb={6} mt={6}>
                    <Text fontSize="sm" mb={1} color={labelColor}>
                      Salary
                    </Text>
                    <WaveBar
                      value={salaryProgress}
                      start="#43e97b"
                      end="#38f9d7"
                      delay={0.2}
                      bg="appSurfaceGlass"
                      border="var(--chakra-colors-appBorder)"
                    />
                  </Box>
                  {/* Balance bar */}
                  <Box w="100%" mx="auto" mb={6}>
                    <Text fontSize="sm" mb={1} color={labelColor}>
                      {balanceProgress === 0 ? "0" : balanceProgress - 1}{" "}
                      ₿
                    </Text>
                    <WaveBar
                      value={balanceProgress === 0 ? "0" : balanceProgress - 1}
                      start="#fce09d"
                      end="#fef37b"
                      delay={0}
                      bg="appSurfaceGlass"
                      border="var(--chakra-colors-appBorder)"
                    />
                  </Box>

                  {/* Step progress bar */}
                  <Box w="100%" mx="auto" mb={6}>
                    <Text fontSize="sm" mb={1} color={labelColor}>
                      Progress
                    </Text>
                    <WaveBar
                      value={stepProgress}
                      start="#0345fc"
                      end="#03f4fc"
                      delay={0.1}
                      bg="appSurfaceGlass"
                      border="var(--chakra-colors-appBorder)"
                    />
                  </Box>

                  {/* Daily goal bar */}
                  <Box w="100%" mx="auto" mb={6}>
                    <Text fontSize="sm" mb={1} color={labelColor}>
                      {dailyGoalLabel} {dailyProgress}/{dailyGoals}
                    </Text>
                    <WaveBar
                      value={dailyGoalProgress}
                      start="#03f4fc"
                      end="#fef37b"
                      delay={0}
                      bg="appSurfaceGlass"
                      border="var(--chakra-colors-appBorder)"
                    />
                  </Box>

                  <Box w="100%" mx="auto" mb={6}>
                    <Text fontSize="sm" mb={1} color={labelColor}>
                      {translation[userLanguage]["communityGoal"]}
                      {questionsAnswered}/7500{" "}
                      {translation[userLanguage]["questions"]}
                    </Text>
                    <WaveBar
                      value={questionProgress}
                      start="#bf66ff"
                      end="#7300ff"
                      delay={0}
                      bg="appSurfaceGlass"
                      border="var(--chakra-colors-appBorder)"
                    />
                  </Box>

                  {message ? message : null}
                </Text>
              )}

              {showContinueButton && <Button
                as={motion.button}
                mt={8}
                bg={buttonBg}
                color="appText"
                variant="outline"
                borderColor={buttonBorder}
                borderWidth="1px"
                boxShadow={buttonShadow}
                borderRadius="12px"
                py={8}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.2, delay: 0.35 }}
                data-sound-ignore-select="true"
                onClick={() => {
                  if (!canContinue) return;
                  setCanContinue(false);
                  triggerHaptic();
                  soundManager.resume();
                  soundManager.play("next");
                  onContinue();
                }}
                disabled={!canContinue}
                width="100%"
                _hover={{
                  bg: isDarkMode ? "appSurfaceMuted" : "rgba(255,255,255,0.34)",
                  borderColor: isDarkMode
                    ? "rgba(250,204,21,0.62)"
                    : "rgba(250,204,21,0.78)",
                }}
                _active={{
                  bg: isDarkMode ? "appSurfaceInset" : "rgba(255,255,255,0.44)",
                }}
                _disabled={{
                  opacity: 0.58,
                  cursor: "not-allowed",
                }}
              >
                Continue
              </Button>}

              {hasSkillTree && (
                <MotionBox
                  variants={skillTreeContainerVariants}
                  initial="hidden"
                  animate="show"
                  mt={10}
                  display="flex"
                  flexDirection="column"
                  alignItems="center"
                  gap={{ base: 6, md: 7 }}
                  mb={12}
                >
                  {displayNodes.map((node, index) => (
                    <React.Fragment key={node.id}>
                      {renderSkillNode(node, index)}
                      {index < displayNodes.length - 1 &&
                        renderConnector(node, displayNodes[index + 1], index)}
                    </React.Fragment>
                  ))}
                </MotionBox>
              )}
            </MotionBox>
          ) : null}
        </Box>
      )}
    </AnimatePresence>
  );
};

export default CloudTransition;

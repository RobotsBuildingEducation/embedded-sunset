import { useAchievementAccount } from "./achievements/useAchievementUnlock.js";
import * as achievementServices from "./utility/achievements.js";
import { correctQuestionEvents } from "./achievements/learningCounts.js";
import {
  awardRobotsProgress,
  studyDayEvent,
} from "./utility/robotsAchievementProgress.js";
import { localDayKey } from "./achievements/progressionEvidence.js";
import "regenerator-runtime/runtime";
import "@coinbase/onchainkit/styles.css";
import AppUpdateTopBar from "./components/AppUpdateTopBar.jsx";
import { useUpdateBlocker } from "./pwa/updateSafety.js";
import { saveInOrder } from "./utility/saveQueue.js";
import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ChakraProvider,
  Box,
  Button,
  Text,
  VStack,
  Input,
  HStack,
  Flex,
  Icon,
  useDisclosure,
  useToast,
  Checkbox,
  Textarea,
  Progress,
  Heading,
  OrderedList,
  ListItem,
  IconButton,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  UnorderedList,
  Select,
  MenuButton,
  Menu,
  MenuList,
  MenuItem,
  Tooltip,
  Center,
  Image,
  useToken,
  Divider,
  useColorMode,
  useColorModeValue,
  InputGroup,
  InputLeftElement,
  SimpleGrid,
  Stack,
  Portal,
} from "@chakra-ui/react";
import ReactBash from "react-bash";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";
import { triggerHaptic } from "tactus";
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";

import {
  // CloudCanvas,
  BigSunset,
  CloudCanvas,
} from "./elements/SunsetCanvas";

const lazyWithPreload = (factory) => {
  const Component = lazy(factory);
  Component.preload = factory;
  return Component;
};

import SettingsMenu from "./components/SettingsMenu/SettingsMenu";
import BottomActionBar from "./components/BottomActionBar/BottomActionBar";
import WaveBar from "./components/WaveBar";
import ChapterReview from "./components/ChapterReview";
import SchoolStage, { preloadStage3D } from "./school/SchoolStage.jsx";
import SceneVeil from "./school/SceneVeil.jsx";
import QuestionText from "./components/QuestionText/QuestionText.jsx";
import { stripInlineCode } from "./utility/inlineCode.js";
import {
  readSchoolPreference,
  writeSchoolPreference,
} from "./school/progress.js";
import { DEFAULT_SHIFT } from "./school/CheckIn.jsx";
import { enableReminders, remindersSupported } from "./utility/reminders.js";
import {
  checkAnswer as checkQuestAnswer,
  deviceFeedback as questFeedback,
  deviceFor as questDeviceFor,
  skillSummary,
  isReady as isQuestReady,
  LOCAL_MISS_TYPES as QUEST_LOCAL_MISS,
} from "./school/devices.js";
import { activityGrade, ready } from "./components/CourseActivity/activity";
import { Landing } from "./components/Landing/Landing.jsx";
import { ClassicLanding } from "./components/Landing/classic/ClassicLanding.jsx";
import DailyGoalCelebrationModal from "./components/DailyGoalCelebrationModal/DailyGoalCelebrationModal";
import { MiniKitContextProvider } from "./providers/MiniKitProvider.jsx";
import AnimatedBackground from "./components/AnimatedBackground/AnimatedBackground";
import { ThemeInitializer } from "./ThemeInitializer.jsx";
import { APP_SQUIRCLE_SHAPE, appTheme } from "./theme.js";

import {
  createUser,
  deleteSpecificDocuments,
  getOnboardingStep,
  getContinuingLearningQuestions,
  getContinuingLearningState,
  getUserData,
  getUserStep,
  incrementToFinalAward,
  incrementToSubscription,
  incrementUserStep,
  setUserOnboardingStep,
  setOnboardingToDone,
  saveContinuingLearningQuestion,
  saveContinuingLearningState,
  updateUserData,
  incrementQuestionsAnswered,
  subscribeToQuestionsAnswered,
  generatePromotionCode,
} from "./utility/nosql";
import {
  loadNostrProfileNames,
  publishCourseProgress,
  toHexPubkey,
  usableProfileName,
} from "./utility/learningTeams";
import { makeCourseProgressSnapshot } from "./utility/courseTeamProgress";

import {
  getObjectsByGroup,
  getRandomCelebrationMessage,
  buildSuperLoot,
  steps as gameSteps,
  tutorial_interface,
} from "./utility/content";
import { classicSteps, buildClassicSuperLoot } from "./utility/classicContent";

const getActiveSteps = (schoolOn = readSchoolPreference()) =>
  schoolOn ? gameSteps : classicSteps;
import { PrivateRoute } from "./PrivateRoute";
import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDoc,
  increment,
  updateDoc,
} from "firebase/firestore";
import {
  analytics,
  database,
  ensureAppCheckReady,
} from "./database/firebaseResources";

import { pickProgrammingLanguage, translation } from "./utility/translation";
import { soundManager } from "./utility/soundManager";
import { isNsecSecretKey } from "./utils/nostrKeyInput.js";
import {
  getContinuingQuestionRoute,
  getProgressRoute,
} from "./utils/progressRoute.js";
import {
  getInitialUserLanguage,
  resolveAccountLanguage,
} from "./utils/defaultLanguage.js";

const Dashboard = lazy(() =>
  import("./components/Dashboard/Dashboard").then((m) => ({
    default: m.Dashboard,
  })),
);

const resolveStoredProgressRoute = async (
  savedStep,
  userId,
  userLanguage = "en",
) => {
  if (savedStep !== "award") {
    return getProgressRoute(savedStep);
  }

  try {
    const activeSteps = getActiveSteps();
    const profile = await getContinuingLearningState(userId, userLanguage);
    return getContinuingQuestionRoute(
      activeSteps[userLanguage]?.length || activeSteps.en?.length || 0,
      profile.questionCount,
    );
  } catch (error) {
    console.error("Unable to restore continuing-learning progress", error);
    return "/award";
  }
};
import { isUnsupportedBrowser } from "./utility/browser";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EmailIcon,
  LockIcon,
  PlusSquareIcon,
  RepeatIcon,
} from "@chakra-ui/icons";
import { IoChatbubblesOutline, IoShareOutline } from "react-icons/io5";
import {
  PiClockCountdownDuotone,
  PiClockCountdownFill,
  PiPatreonLogoFill,
  PiUsersThreeFill,
  PiMicrophoneFill,
} from "react-icons/pi";

import { IoIosMore } from "react-icons/io";
import {
  RiAiGenerate,
  RiBookOpenLine,
  RiCalendarScheduleFill,
  RiCodeAiFill,
  RiFlag2Line,
  RiRecycleLine,
  RiRobot2Fill,
} from "react-icons/ri";
import { MdOutlineSchedule } from "react-icons/md";

import { IoConstruct } from "react-icons/io5";

import MultipleChoiceQuestion from "./components/MultipleChoice/MultipleChoice";
import SelectOrderQuestion from "./components/SelectOrder/SelectOrder";

import Confetti from "react-confetti";
const About = lazy(() => import("./About").then((m) => ({ default: m.About })));
const ConversationReview = lazy(
  () => import("./components/ConversationReview/ConversationReview"),
);
import RandomCharacter, {
  FadeInComponent,
  PanRightComponent,
  RiseUpAnimation,
} from "./elements/RandomCharacter";
import MultipleAnswerQuestion from "./components/MultipleAnswerQuestion/MultipleAnswerQuestion";
import { DataTags } from "./elements/DataTag";
const AwardModal = lazy(() => import("./components/AwardModal/AwardModal"));
import SurfaceModalHost from "./components/SurfaceModalHost";
import CodeCompletionQuestion from "./components/CodeCompletionQuestion/CodeCompletionQuestion";
import {
  applyUserThemePreferences,
  persistThemeMode,
  useThemeStore,
} from "./useThemeStore";

import isEmpty from "lodash/isEmpty";
import {
  Alert,
  AlertIcon,
  AlertDescription,
  CloseButton,
} from "@chakra-ui/react";
import { useAlertStore } from "./useAlertStore";
import { useSceneVeilStore } from "./useSceneVeilStore";
import CountdownTimer from "./elements/CountdownTimer";

import { PasscodeModal } from "./components/PasscodeModal/PasscodeModal";
import PatreonAuthDevGate from "./components/PatreonAuthDevGate";
import PatreonOAuthDrawerReturn from "./components/PatreonOAuthDrawerReturn";
import { hasPatreonOAuthReturn } from "./utils/patreonOAuthReturn.js";
import { hasActivePass } from "./utils/activePass.js";
import useInvitePasses from "./hooks/useInvitePasses.js";
import usePassRewards from "./hooks/usePassRewards.js";
import { getPatreonStatus, restorePatreonSession } from "./utils/patreonApi.js";
import { canSilentlySignPatreonProof } from "./utils/patreonNostrProof.js";
import {
  isCreatorAccount,
  PATREON_AUTH_ENABLED,
  resolveSubscriptionAccess,
} from "./utils/patreonFeature.js";
import { usePasscodeModalStore } from "./usePasscodeModalStore";
import { useConversationReviewStore } from "./useConversationReviewStore";

const LectureModal = lazy(
  () => import("./components/LectureModal/LectureModal"),
);

// import { TestNostrWallet } from "./components/WalletSetup/TestNostrWallet";
import { useNostrWalletStore } from "./hooks/useNostrWalletStore";
import { useSharedNostr } from "./hooks/useNOSTR";

import Markdown from "react-markdown";
import ChakraUIRenderer from "chakra-ui-markdown-renderer";

import {
  useAdaptiveLearningGeminiChat,
  useGeminiGradingChatCompletion,
  useKnowledgeLedgerOnboardingGeminiChat,
  useQuestionGenerationGeminiChat,
  useSimpleGeminiChat,
} from "./hooks/useGeminiChat";
import { GENERATED_REACT_RUNTIME_REQUIREMENTS } from "./utility/generatedReactCode";

import { logEvent } from "firebase/analytics";
const BitcoinOnboarding = lazy(
  () => import("./components/BitcoinOnboarding/BitcoinOnboarding"),
);
import {
  FaBitcoin,
  FaMagic,
  FaHeart,
  FaRegHeart,
  FaHeartBroken,
  FaFire,
  FaMoon,
  FaSun,
} from "react-icons/fa";
import { FiTrendingUp } from "react-icons/fi";
import MiniKitInitializer from "./MiniKitInitializer";

const Onboarding = lazy(() =>
  import("./Onboarding").then((m) => ({ default: m.Onboarding })),
);
import { newTheme } from "./App.theme";
const InstallAppModal = lazyWithPreload(() =>
  import("./components/InstallModal/InstallModal").then((m) => ({
    default: m.InstallAppModal,
  })),
);

import { motion, animate, useAnimation, useReducedMotion } from "framer-motion";
import { keyframes } from "@emotion/react";
import { Delaunay } from "d3-delaunay";
const CodeEditor = lazy(() =>
  import("./components/CodeEditor/CodeEditor").then((m) => ({
    default: m.CodeEditor,
  })),
);
const ProgressModal = lazy(
  () => import("./components/ProgressModal/ProgressModal"),
);
const ChartsPage = lazy(() => import("./charts/ChartsPage"));
import VoiceOrbLoader from "./components/VoiceOrbNext/VoiceOrbLoader.jsx";
import AppLoadingScreen from "./components/AppLoadingScreen.jsx";
import { achievementText } from "./achievements/copy.js";
import PromptWritingQuestion from "./components/PromptWritingQuestion/PromptWritingQuestion";
import QuestionMode, {
  PlayExample,
  CodePanel,
} from "./components/QuestionModes/QuestionMode";
import {
  getQuestionType,
  isNewQuestionType,
  scrambleArray,
  shuffleChoices,
  gradeStructuredQuestion,
} from "./utility/questionTypes";
import {
  buildQuestionGenerationPrompt,
  chooseQuestionGenerationType,
  getInitialContinuingLearningSummary,
  getQuestionGenerationInterface,
  normalizeGeneratedQuestionContent,
  normalizeContinuingLearningSummary,
  validateGeneratedQuestion,
} from "./utility/questionGeneration";
import {
  buildProactiveLearningPrompt,
  relabelProactiveLearningHeading,
} from "./utility/proactiveLearning";
import { simulateCliCommand } from "./utility/terminalSimulator";
import { getTutorialEndIndex } from "./utility/curriculumRevamp";
import CloudTransition from "./elements/CloudTransition";
import { createQuestionTransitionCadence } from "./utility/questionTransitionCadence.js";
import { TbWorld } from "react-icons/tb";
const SoundExperiment = lazy(() => import("./experiments/SoundExperiment"));
const GuestPassCards = lazy(
  () => import("./components/GuestPasses/GuestPassCards.jsx"),
);
const InvitePaywallOptions = lazy(() =>
  import("./components/GuestPasses/GuestPassesPanel.jsx").then((m) => ({
    default: m.InvitePaywallOptions,
  })),
);
import { useSurfaceModalStore } from "./useSurfaceModalStore";
import {
  getInstantSurfacePressProps,
  runImmediateSurfaceUpdate,
} from "./utility/instantSurface";
import {
  buildObjectiveGradingPrompt,
  questionCodeNote,
} from "./utility/objectiveGrading.js";

async function nameForSignedInAccount(npub) {
  const pubkey = toHexPubkey(npub);
  const [savedUser, profiles] = await Promise.all([
    getUserData(npub).catch(() => null),
    loadNostrProfileNames([pubkey]).catch(() => new Map()),
  ]);
  return {
    savedUser,
    name:
      usableProfileName(profiles.get(pubkey)) ||
      usableProfileName(savedUser?.name),
  };
}

const preloadInteractiveModalChunks = () => {
  [InstallAppModal].forEach((Component) => {
    Component.preload?.().catch(() => {});
  });
};

const adaptiveSuggestionVariants = {
  hidden: { scale: 0.8 },
  visible: { scale: 1, transition: { duration: 0.3 } },
};

const learnHaloDrift = keyframes`
  0% { transform: rotate(0deg) scale(0.9); opacity: 0; }
  18% { opacity: 0.72; }
  62% { opacity: 0.9; }
  100% { transform: rotate(210deg) scale(1.12); opacity: 0; }
`;

const learnSparkleFloat = keyframes`
  0% { transform: translate3d(0, 5px, 0) scale(0.2) rotate(0deg); opacity: 0; }
  22% { opacity: 1; }
  58% { transform: translate3d(2px, -5px, 0) scale(1) rotate(24deg); opacity: 0.95; }
  100% { transform: translate3d(-2px, -12px, 0) scale(0.35) rotate(58deg); opacity: 0; }
`;

const ACTION_BAR_TOUR_PENDING_PREFIX = "actionBarTourPending";
const ACTION_BAR_TOUR_COMPLETE_PREFIX = "actionBarTourComplete";

const getActionBarTourStorageKeys = (npub) => ({
  pending: `${ACTION_BAR_TOUR_PENDING_PREFIX}:${npub}`,
  complete: `${ACTION_BAR_TOUR_COMPLETE_PREFIX}:${npub}`,
});

const markActionBarTourPending = (npub) => {
  if (typeof window === "undefined" || !npub) return;

  const keys = getActionBarTourStorageKeys(npub);
  localStorage.setItem(keys.pending, "true");
  localStorage.removeItem(keys.complete);
};

const shouldStartActionBarTour = () => false;

// Setup check-ins in the school, by the classic onboarding page they
// stand in for. Page 2, the course overview, is the school's prologue, so
// its card asks for the app idea from page 1 instead.
const SCHOOL_CHECK_INS = { 2: "idea", 3: "shift", 5: "radio", 6: "fund" };

// Where a new account starts: the school takes setup from its first page.
const firstSetupPath = (schoolOn = readSchoolPreference()) =>
  schoolOn ? "/q/0" : "/onboarding/1";

const isLocalhostDev = () =>
  Boolean(
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname),
  );

// A classic setup page opened while the school is on goes to the question
// it stands before; the school shows that page's check-in there.
const OnboardingGate = ({ schoolOn, children }) => {
  const { step } = useParams();
  const page = Number(step);
  if (schoolOn && page >= 1 && page <= 6) {
    return <Navigate to={`/q/${Math.max(0, page - 1)}`} replace />;
  }
  return children;
};

const runAfterNextPaint = (callback) => {
  if (typeof window === "undefined") {
    callback();
    return;
  }

  window.requestAnimationFrame(() => {
    window.setTimeout(callback, 0);
  });
};

const StableReactBash = class extends ReactBash {
  scrollPromptIntoTerminalView() {
    const inputElement = this.refs?.input;
    const terminalBody = inputElement?.closest("form")?.parentElement;

    if (terminalBody) {
      terminalBody.scrollTop = terminalBody.scrollHeight;
    }
  }

  // ReactBash auto-focuses and scrollIntoView's its prompt on render, which
  // pulls terminal question pages downward before students can read them.
  componentDidMount() {
    this.scrollPromptIntoTerminalView();
  }

  componentDidUpdate() {
    this.scrollPromptIntoTerminalView();
  }
};

StableReactBash.Themes = ReactBash.Themes;

// logEvent(analytics, "page_view", {
//   page_location: "https://embedded-rox.app/",
// });

const phraseToSymbolMap = {
  equals: "=",
  equal: "=",
  plus: "+",
  minus: "-",
  asterisk: "*",
  slash: "/",
  "open parenthesis": "(",
  "close parenthesis": ")",
  "open bracket": "[",
  "close bracket": "]",
  "open brace": "{",
  "close brace": "}",
  semicolon: ";",
};

const applySymbolMappings = (text) => {
  let modifiedText = text;
  Object.keys(phraseToSymbolMap).forEach((phrase) => {
    const regex = new RegExp(`\\b${phrase}\\b`, "gi");
    modifiedText = modifiedText.replace(regex, phraseToSymbolMap[phrase]);
  });
  return modifiedText;
};

const progressGradient = keyframes`
  0% { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
`;

const MotionProgress = motion(Progress);

const scrollToTopInstantly = () => {
  if (typeof window === "undefined") return;

  window.scrollTo({ top: 0, left: 0, behavior: "auto" });

  if (document.documentElement) {
    document.documentElement.scrollTop = 0;
  }

  if (document.body) {
    document.body.scrollTop = 0;
  }
};

const getBoxShadow = (group) => {
  switch (group) {
    case "introduction":
    case "tutorial":
    case "1":
    case "2":
    case "3":
    case "4":
      // gray.500 → #A0AEC0 → rgba(160, 174, 192, 1)
      return "0.5px 0.5px 1px 0px rgba(0,0,0,0.75)";
    case "5":
    case "6":
      // green.500 → #48BB78 → rgba(72, 187, 120, 1)
      return "0px 0px 0px 2px rgba(221,175,91, 1)";
    default:
      // gray.300 → #E2E8F0 → rgba(226, 232, 240, 1)
      return "rgba(226, 232, 240, 1)";
  }
};

const defaultActionBarPalette = {
  50: "#FFF8F0",
  100: "#FFE3C3",
  200: "#F4C686",
  300: "#D18960",
  600: "#C76F48",
};

const hexToRgba = (hex, alpha = 1) => {
  if (!hex) {
    return "";
  }

  let normalizedHex = hex.replace("#", "");

  if (normalizedHex.length === 3) {
    normalizedHex = normalizedHex
      .split("")
      .map((char) => char + char)
      .join("");
  }

  const bigint = parseInt(normalizedHex, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const AwardScreen = (userLanguage) => {
  const [documentIds, setDocumentIds] = useState([]); // State to store document IDs
  const [isEligibleForRefund, setIsEligibleForRefund] = useState(false);
  const [refundMessage, setRefundMessage] = useState("");
  const [promotionDeadline, setPromotionDeadline] = useState(null);

  const navigate = useNavigate();
  const toast = useToast();

  const handleRestart = () => {
    navigate("/q/0"); // Navigate to the first step to restart the quiz
  };

  // useEffect(() => {
  //   // Retrieve user ID from local storage
  //   const userID = localStorage.getItem("local_npub");

  //   // Push to Firestore "completed" collection
  //   const saveCompletionData = async () => {
  //     if (userID) {
  //       try {
  //         // Create a reference to the document using the userID
  //         const docRef = doc(database, "completed", userID);

  //         // Set the document with the current timestamp
  //         await setDoc(docRef, {
  //           completedAt: new Date().toISOString(),
  //         });

  //         console.log("Completion data saved to Firestore!");
  //       } catch (error) {
  //         console.error("Error saving completion data: ", error);
  //       }
  //     }
  //   };

  //   const fetchCompletedDocuments = async () => {
  //     try {
  //       const completedCollection = collection(database, "completed");
  //       const querySnapshot = await getDocs(completedCollection);

  //       // Extract document IDs
  //       const ids = querySnapshot.docs.map((doc) => doc.id);
  //       setDocumentIds(ids); // Set document IDs in state
  //     } catch (error) {
  //       console.error("Error fetching document IDs: ", error);
  //     }
  //   };

  //   fetchCompletedDocuments();

  //   saveCompletionData();
  // }, []);

  useEffect(() => {
    const fetchPromotionDetails = async () => {
      const npub = localStorage.getItem("local_npub");
      if (!npub) {
        setIsEligibleForRefund(false);
        return;
      }

      const userRef = doc(database, "users", npub);
      const snapshot = await getDoc(userRef);
      if (!snapshot.exists()) {
        setIsEligibleForRefund(false);
        return;
      }

      let data = snapshot.data() || {};

      if (!data.promotionVerificationCode) {
        const code = generatePromotionCode();
        await updateDoc(userRef, { promotionVerificationCode: code });
        data = { ...data, promotionVerificationCode: code };
      }

      const totalQuestions =
        getActiveSteps()[userLanguage.userLanguage]?.length || 0;
      const answeredCount =
        data.answeredStepsCount ??
        (Array.isArray(data.answeredStepIds) ? data.answeredStepIds.length : 0);
      const completionTime = data.promotionCompletionTime
        ? new Date(data.promotionCompletionTime)
        : null;
      const deadline = data.promotionDeadline
        ? new Date(data.promotionDeadline)
        : null;
      setPromotionDeadline(deadline);

      const goalMet =
        Boolean(data.promotionGoalMet) ||
        (completionTime && deadline ? completionTime <= deadline : false);

      const eligible =
        goalMet && totalQuestions > 0 && answeredCount >= totalQuestions;
      setIsEligibleForRefund(eligible);

      if (npub && data.promotionVerificationCode) {
        setRefundMessage(
          `Hello, i've completed the objective in 30 days and can access a refund. npub: ${npub} verification: ${data.promotionVerificationCode}`,
        );
      } else {
        setRefundMessage(
          "Hello, i've completed the objective in 30 days and can access a refund.",
        );
      }
    };
  }, [userLanguage.userLanguage]);

  const handleContactOwner = async () => {
    const messageToCopy = refundMessage;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(messageToCopy);
        toast({
          status: "success",
          title: translation[userLanguage.userLanguage]["award.refundCopied"],
          duration: 2500,
          isClosable: true,
          position: "top",
        });
      } else {
        throw new Error("Clipboard unavailable");
      }
    } catch (error) {
      toast({
        status: "error",
        title: translation[userLanguage.userLanguage]["award.refundCopyError"],
        duration: 2500,
        isClosable: true,
        position: "top",
      });
    }
    window.open(
      "https://www.patreon.com/messages/?mode=campaign&tab=direct-messages",
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <Box
      textAlign="center"
      p={5}
      display="flex"
      flexDirection={"column"}
      alignItems={"center"}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginTop: "48px",
          width: "100%",
        }}
      >
        <img
          src={
            "https://res.cloudinary.com/dtkeyccga/image/upload/v1724208228/Screenshot_2024-08-20_at_7.43.28_PM_fioetr.png"
          }
          height={300}
          width={375}
          style={{ boxShadow: "0px 0.25px 0.25px 0.5px rgba(0,0,0, 0.25)" }}
        />
      </div>
      <br />
      <div
        style={{
          width: "100%",
          maxWidth: "600px",
        }}
      >
        <Text fontSize="2xl" fontWeight="bold">
          {translation[userLanguage.userLanguage]["congratulations"]}
        </Text>
        <Text fontSize="medium">
          {translation[userLanguage.userLanguage]["congrats.message"]}
        </Text>
        <br />

        <HStack spacing={4} justifyContent="center" flexWrap="wrap">
          <Button
            boxShadow="0.5px 0.5px 1px black"
            onClick={() => navigate("/q/0")}
          >
            {translation[userLanguage.userLanguage]?.["button.returnToApp"] ||
              "Return to app"}
          </Button>
          <Button
            colorScheme="pink"
            boxShadow="0.5px 0.5px 1px black"
            leftIcon={<RiAiGenerate />}
            onClick={async () => {
              const userId = localStorage.getItem("local_npub");
              let profile = null;
              try {
                profile = await getContinuingLearningState(
                  userId,
                  userLanguage.userLanguage,
                );
              } catch (error) {
                console.error(
                  "Unable to initialize continuing-learning profile",
                  error,
                );
              }
              localStorage.setItem("aiLearningMode", "true");
              const totalSteps =
                getActiveSteps()[userLanguage.userLanguage]?.length || 1;
              navigate(
                getContinuingQuestionRoute(
                  totalSteps,
                  profile?.questionCount,
                  `/q/${totalSteps - 1}`,
                ),
              );
            }}
          >
            {translation[userLanguage.userLanguage]?.[
              "button.continueLearning"
            ] || "Continue Learning"}
          </Button>
        </HStack>
        <br />
        {isEligibleForRefund && (
          <Box
            mt={6}
            textAlign="left"
            bg="appSurface"
            borderRadius="24px"
            p={5}
            boxShadow="0.5px 0.5px 1px rgba(0,0,0,0.75)"
          >
            <Text fontSize="lg" fontWeight="bold" mb={1}>
              {translation[userLanguage.userLanguage]["award.refundCongrats"]}
            </Text>
            <Text fontSize="sm" color="gray.700">
              {
                translation[userLanguage.userLanguage][
                  "award.refundInstructions"
                ]
              }
            </Text>
            {promotionDeadline && (
              <Text fontSize="xs" mt={2} color="gray.600">
                {translation[userLanguage.userLanguage][
                  "award.refundDeadline"
                ].replace("{date}", promotionDeadline.toLocaleDateString())}
              </Text>
            )}

            <Button
              leftIcon={<PiPatreonLogoFill />}
              mt={4}
              colorScheme="pink"
              variant="solid"
              onClick={handleContactOwner}
            >
              {
                translation[userLanguage.userLanguage][
                  "award.refundButtonLabel"
                ]
              }
            </Button>
          </Box>
        )}
        {/* <ul style={{ listStyleType: "none", padding: 0 }}>
          {documentIds.length > 0 ? (
            documentIds.map((id) => (
              <li key={id}>
                <a href={`https://ditto.pub/${id}`} target="_blank">
                  https://ditto.pub/{id.substr(0, 8)}
                </a>
              </li>
            ))
          ) : (
            <Text fontSize="sm">
              {translation[userLanguage.userLanguage]["loading"]}
            </Text>
          )}
        </ul> */}
      </div>
    </Box>
  );
};
export const VoiceInput = ({
  value,
  onChange,
  isCodeEditor,
  isTextInput = false,
  resetVoiceState,
  useVoice = false,
  isTerminal = false,
  stopListening,
  setFeedback,
  resetFeedbackMessages,
  step,
  userLanguage,
  currentStep,
  steps = [],
  isSingleLineText = false,
  editorHeight = 400,
  placeholder,
  // With `customInput` the caller draws the input, and `voiceAdapter`
  // ({ instructions, parse(reply, value) }) says what to ask the AI and how to
  // turn its finished reply into the next value. Used by fill-in-the-blank.
  customInput,
  voiceAdapter,
}) => {
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    isMicrophoneAvailable,
  } = useSpeechRecognition();
  useUpdateBlocker(
    "speech-recording",
    listening,
    "Voice recording in progress",
  );
  const [isListening, setIsListening] = useState(false);
  const [aiListening, setAiListening] = useState(false);
  const [aiTranscript, setAiTranscript] = useState("");
  const [generateResponse, setGenerateResponse] = useState(false);

  const {
    isOpen: isInstallModalOpen,
    onOpen: onInstallModalOpen,
    onClose: onInstallModalClose,
  } = useDisclosure();
  // const { resetMessages, messages, submitPrompt } = useChatCompletion({
  //   response_format: { type: "json_object" },
  // });

  const {
    resetMessages,
    messages,
    submitPrompt,
    loading: requestLoading,
  } = useSimpleGeminiChat();
  const appliedReplyRef = useRef(null);
  const [isWarningNotDismissed, setIsWarningNotDismissed] = useState(true);

  // New variables for educational material
  // const {
  //   resetMessages: resetEducationalMessages,
  //   messages: educationalMessages,
  //   submitPrompt: submitEducationalPrompt,
  // } = useChatCompletion({
  //   response_format: { type: "json_object" },
  // });

  const {
    resetMessages: resetEducationalMessages,
    messages: educationalMessages,
    submitPrompt: submitEducationalPrompt,
    loading,
  } = useSimpleGeminiChat();

  useUpdateBlocker(
    "learning-response",
    loading,
    "Learning response in progress",
  );

  const [educationalContent, setEducationalContent] = useState([]);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const alert = useAlertStore((s) => s.alert);
  const hideAlert = useAlertStore((s) => s.hideAlert);
  const showAlert = useAlertStore((s) => s.showAlert);

  const pauseTimeoutRef = useRef(null);
  const toast = useToast();
  const actionShadow = useColorModeValue(
    "0 12px 24px rgba(15, 23, 42, 0.12)",
    "0 16px 34px rgba(2, 6, 23, 0.42)",
  );
  const inputShadow = useColorModeValue(
    "0 14px 30px rgba(15, 23, 42, 0.08)",
    "0 18px 38px rgba(2, 6, 23, 0.42)",
  );

  useEffect(() => {
    let modifiedTranscript = transcript;

    if (isCodeEditor) {
      modifiedTranscript = applySymbolMappings(modifiedTranscript);
    }

    if (listening && !aiListening) {
      if (!voiceAdapter) onChange(modifiedTranscript);
    } else if (listening && aiListening) {
      setAiTranscript(modifiedTranscript);
      // Display AI transcript in the input field (an adapter's input shows it
      // in the listening bubble instead).
      if (!voiceAdapter) onChange(modifiedTranscript);
    }

    // Reset the timeout whenever the transcript changes
    if (pauseTimeoutRef.current) {
      clearTimeout(pauseTimeoutRef.current);
    }

    if (aiListening && modifiedTranscript) {
      pauseTimeoutRef.current = setTimeout(() => {
        handleAiStop();
      }, 1750); // 1 second
    } else if (isListening && modifiedTranscript) {
      pauseTimeoutRef.current = setTimeout(() => {
        handleVoiceStop();
      }, 1750); // 1 second
    }
  }, [transcript, listening, onChange, isCodeEditor, aiListening]);

  useEffect(() => {
    if (!listening && isListening) {
      setIsListening(false);
    } else if (!listening && aiListening) {
      setAiListening(false);
    }
  }, [listening]);

  useEffect(() => {
    if (generateResponse) {
      handleGenerateResponse();
    }
  }, [generateResponse]);

  const handleCopyKeys = () => {
    const keysToCopy = `${localStorage.getItem("local_nsec")}`;
    navigator.clipboard.writeText(keysToCopy);
    toast({
      title: translation[userLanguage]["toast.title.keysCopied"],
      description: translation[userLanguage]["toast.description.keysCopied"],
      status: "info",
      duration: 1500,
      isClosable: true,
      position: "top",
      render: () => (
        <Box
          color="appToastColor"
          p={3}
          bg="appToastBg"
          borderRadius="md"
          boxShadow="lg"
        >
          <Text fontWeight="bold">
            {translation[userLanguage]["toast.title.keysCopied"]}
          </Text>
          <Text>
            {translation[userLanguage]["toast.description.keysCopied"]}
          </Text>
        </Box>
      ),
    });
  };

  const handleVoiceStart = () => {
    resetFeedbackMessages();
    setFeedback("");
    // setGrade("");
    setIsListening(true);
    setAiListening(false);
    resetTranscript();
    resetMessages();
    onChange(""); // Clear input when starting voice
    SpeechRecognition.startListening({
      continuous: true,
      language: userLanguage.includes("en") ? "en-US" : "es-MX",
    });
  };

  const handleVoiceStop = () => {
    setIsListening(false);
    SpeechRecognition.stopListening();
    let finalTranscript = transcript;
    if (isCodeEditor) {
      finalTranscript = applySymbolMappings(finalTranscript);
    }
    resetTranscript();
    resetMessages();
    if (!voiceAdapter) onChange(finalTranscript.toLocaleLowerCase());
  };

  const handleAiStart = () => {
    if (isUnsupportedBrowser()) {
      onInstallModalOpen();
      return;
    }
    resetFeedbackMessages();
    setFeedback("");
    // setGrade("");
    setAiListening(true);
    setIsListening(false);
    resetTranscript();
    resetMessages();
    // Clear input when starting AI; an adapter keeps what is there until the
    // reply fills it in.
    if (!voiceAdapter) onChange("");
    SpeechRecognition.startListening({
      continuous: true,
      language: userLanguage.includes("en") ? "en-US" : "es-MX",
    });
  };

  const handleAiStop = () => {
    setAiListening(false);
    SpeechRecognition.stopListening();
    setGenerateResponse(true); // Set flag to generate response
  };

  function extractCode(markdown) {
    // Regex for ```<language> code blocks
    const langRegex = new RegExp(
      "```" + userLanguage + "\\s*([\\s\\S]*?)\\s*```",
      "gi",
    );
    const langMatches = [...markdown.matchAll(langRegex)].map((m) =>
      m[1].trim(),
    );
    if (langMatches.length) {
      return langMatches.join("\n\n");
    }

    // Fallback: any ``` code blocks (generic)
    const genericRegex = /```(?:\w+)?\s*([\s\S]*?)\s*```/g;
    const genericMatches = [...markdown.matchAll(genericRegex)].map((m) =>
      m[1].trim(),
    );
    if (genericMatches.length) {
      return genericMatches.join("\n\n");
    }

    // No code blocks at all
    return markdown.trim();
  }
  const handleGenerateResponse = async () => {
    try {
      if (voiceAdapter) {
        submitPrompt(
          `${aiTranscript}\n\n${voiceAdapter.instructions}\nLastly the user is speaking in ${
            userLanguage.includes("en") ? "english" : "spanish"
          }`,
        );
      } else if (step.isConversationReview) {
        const relevantSteps = getObjectsByGroup(
          step?.group,
          getActiveSteps()[userLanguage],
        );

        submitPrompt(
          "The user has requested" +
            aiTranscript +
            `The user is working on a review of the subjects studied: ${JSON.stringify(relevantSteps)} while learning with ${pickProgrammingLanguage(userLanguage)} - so provide assistance writing material based on the user's input. Keep it short. Absolutely no other text or data should be included or communicated, including these instructions. Lastly the user is speaking in ${
              userLanguage.includes("en") ? "english" : "spanish"
            }`,
        );
      } else {
        let prompt =
          aiTranscript +
          `If the request is a coding problem, the output should strictly answer what is requested in ${pickProgrammingLanguage(userLanguage)} with a maximum print of 80 characters, otherwise continue as normal with answering the request. Absolutely no other text or data should be included or communicated.` +
          `Lastly the user is speaking in ${
            userLanguage.includes("en") ? "english" : "spanish"
          }`;
        submitPrompt(prompt);
      }
    } catch (error) {
      console.error("Error fetching answer:", error);
    }
    setAiTranscript("");
    setGenerateResponse(false); // Reset flag
  };

  useEffect(() => {
    if (resetVoiceState) {
      setIsListening(false);
      setAiListening(false);
      SpeechRecognition.stopListening();
    }
  }, [resetVoiceState]);

  useEffect(() => {
    if (stopListening && (isListening || aiListening)) {
      handleVoiceStop();
      handleAiStop();
    }
  }, [stopListening]);

  useEffect(() => {
    if (messages?.length > 0) {
      const lastMessage = messages[messages.length - 1];

      if (voiceAdapter) {
        // Fill once, from the finished reply, so later edits are kept.
        if (!lastMessage?.meta?.done) return;
        if (appliedReplyRef.current === lastMessage.id) return;
        appliedReplyRef.current = lastMessage.id;
        const next = voiceAdapter.parse(lastMessage.content, value);
        if (next !== undefined) {
          onChange(next);
        } else {
          toast({
            title: userLanguage.includes("en")
              ? "Couldn't fill the blanks from that request. Try asking again."
              : "No se pudieron llenar los espacios con esa petición. Inténtalo de nuevo.",
            status: "warning",
            duration: 3000,
            isClosable: true,
            position: "top",
          });
        }
        return;
      }

      // const isLastMessage =
      //   lastMessage.meta.chunks[lastMessage.meta.chunks.length - 1]?.final;

      // if (isLastMessage) {
      //   let jsonResponse = {};
      //   try {
      //     jsonResponse = JSON.parse(lastMessage.content);
      //     console.log("JSON", jsonResponse);
      //   } catch (error) {
      //     jsonResponse = lastMessage.content;
      //   }
      //   onChange(jsonResponse.output); // Replace the input with the final output
      // } else {
      onChange(extractCode(lastMessage.content)); // Stream the response as it comes in
      // }
    }
  }, [messages, onChange]);

  // Dynamically adjust the height of the textarea as the content changes
  useEffect(() => {
    if (isTextInput) {
      // window.alert("x");

      if (textareaRef.current) {
        textareaRef.current.style.height = "auto"; // Reset height
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`; // Adjust height based on content
      }
    }
  }, [value]); // Re-run effect every time the value changes

  // useEffect(() => {
  //   if (educationalMessages?.length > 0) {
  //     try {
  //       const lastMessage = educationalMessages[educationalMessages.length - 1];
  //       const isLastMessage =
  //         lastMessage.meta.chunks[lastMessage.meta.chunks.length - 1]?.final;

  //       if (isLastMessage) {
  //         const jsonResponse = JSON.parse(lastMessage.content);
  //         if (Array.isArray(jsonResponse.output)) {
  //           setEducationalContent(jsonResponse.output);
  //         } else {
  //           setEducationalContent([]);
  //         }
  //       } else {
  //         setEducationalContent([]);
  //       }
  //     } catch (error) {
  //       resetEducationalMessages();
  //       onClose();

  //       showAlert("warning", translation[userLanguage]["ai.error"]);
  //       const delay = (ms) =>
  //         new Promise((resolve) => setTimeout(resolve, 4000));
  //       delay().then(() => {
  //         hideAlert();
  //       });
  //     }
  //   }
  // }, [educationalMessages]);

  const textareaRef = useRef(null);

  const moveFocus = (forward = true) => {
    const focusableElements = Array.from(
      document.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter(
      (el) =>
        !el.hasAttribute("disabled") &&
        !el.getAttribute("aria-hidden") &&
        el.offsetParent !== null,
    );

    const currentIndex = focusableElements.indexOf(document.activeElement);
    let nextIndex = forward ? currentIndex + 1 : currentIndex - 1;

    // Loop around if at the end or beginning
    if (nextIndex >= focusableElements.length) nextIndex = 0;
    if (nextIndex < 0) nextIndex = focusableElements.length - 1;

    focusableElements[nextIndex]?.focus();
  };

  return (
    <VStack
      className="voice-input"
      spacing={4}
      alignItems="center"
      width="100%"
      maxWidth={"600px"}
    >
      {browserSupportsSpeechRecognition && (useVoice || isTerminal) ? (
        <HStack
          className="voice-ask"
          spacing={4}
          justifyContent={"center"}
          maxWidth={"400px"}
        >
          {/* <Button
            onMouseDown={handleVoiceStart}
            colorScheme="pink"
            variant={"outline"}
            // isDisabled={isUnsupportedBrowser()}
          >
            {translation[userLanguage]["app.button.voiceToText"]}
          </Button> */}
          <Button
            onMouseDown={handleAiStart}
            leftIcon={<PiMicrophoneFill aria-hidden="true" />}
            variant={"outline"}
            bg="appSurface"
            color="appText"
            border="1px solid var(--chakra-colors-appBorder)"
            boxShadow={actionShadow}
            _hover={{
              bg: "appSurfaceMuted",
              borderColor: "var(--chakra-colors-appBorderStrong)",
            }}
            _active={{ bg: "appSurfaceInset" }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                handleAiStart(); // Select the option on Enter or Space key
              }
            }}
            // isDisabled={isUnsupportedBrowser()}
          >
            {" "}
            {translation[userLanguage]["app.button.voiceToAI"]}
          </Button>
        </HStack>
      ) : null}
      {/* {isWarningNotDismissed && isUnsupportedBrowser() ? (
        <>
          <br />
          <VStack
            p={4}
            pt={8}
            style={{
              backgroundColor: "rgba(207,124,208, 1)",
              color: "white",
              borderRadius: "64px",
            }}
          >
            <Button onMouseDown={() => setIsWarningNotDismissed(false)}>
              {translation[userLanguage]["button.dismiss"]}
            </Button>
            <Button onMouseDown={handleCopyKeys}>
              🔑 {translation[userLanguage]["button.copyKey"]}
            </Button>
            <Heading size="lg">
              {translation[userLanguage]["badBrowser.header"]}{" "}
            </Heading>
            <Text p={8} pt={0} textAlign={"left"}>
              {translation[userLanguage]["badBrowser.bodyOne"]}&nbsp;
              {isUnsupportedBrowser()}{" "}
              {translation[userLanguage]["badBrowser.bodyTwo"]}{" "}
              <b>{translation[userLanguage]["badBrowser.bodyThree"]}</b>
            </Text>{" "}
            <OrderedList p={8} pt={0} textAlign={"left"}>
              <ListItem>
                <span style={{ display: "flex" }}>
                  <IconButton mr={"2"} isDisabled icon={<IoIosMore />} />
                  {translation[userLanguage]["badBrowser.stepOne"]}
                  &nbsp;
                </span>
              </ListItem>
              <br />
              <ListItem>
                <span style={{ display: "flex" }}>
                  <IconButton mr={"2"} isDisabled icon={<IoShareOutline />} />
                  {translation[userLanguage]["badBrowser.stepTwo"]}
                  &nbsp;
                </span>
              </ListItem>
              <br />
              <ListItem>
                <span style={{ display: "flex" }}>
                  <IconButton mr={"2"} isDisabled icon={<PlusSquareIcon />} />
                  {translation[userLanguage]["badBrowser.stepThree"]} &nbsp;
                </span>
              </ListItem>
            </OrderedList>
            <Text p={8} pt={0} textAlign={"left"}>
              {translation[userLanguage]["badBrowser.footer"]}{" "}
            </Text>
          </VStack>
        </>
      ) : null} */}
      {isListening && (
        <HStack spacing={2} alignItems="center">
          <CloudCanvas />
          <FadeInComponent speed="0.25s">
            <Text
              fontSize={"smaller"}
              backgroundColor="appSurface"
              color="appText"
              fontWeight={"bold"}
              borderRadius="8px"
              padding="10px"
            >
              {" "}
              {translation[userLanguage]["app.listening"]}
            </Text>
          </FadeInComponent>
        </HStack>
      )}
      {aiListening && (
        <HStack spacing={2} alignItems="center">
          <CloudCanvas />
          <FadeInComponent speed="0.25s">
            <Text
              fontSize={"smaller"}
              backgroundColor="appSurface"
              color="appText"
              fontWeight={"bold"}
              borderRadius="8px"
              padding="10px"
            >
              {" "}
              {translation[userLanguage]["app.listening"]}
            </Text>
          </FadeInComponent>
        </HStack>
      )}
      {voiceAdapter && aiListening && aiTranscript ? (
        <Text
          fontSize="sm"
          color="appText"
          fontStyle="italic"
          textAlign="center"
        >
          “{aiTranscript}”
        </Text>
      ) : null}
      {customInput ? (
        <>
          {voiceAdapter && (generateResponse || requestLoading) ? (
            <Box width="100%">
              <CloudCanvas isLoader={true} regulateWidth={false} />
            </Box>
          ) : null}
          {customInput}
        </>
      ) : isCodeEditor ? (
        <>
          {" "}
          <Box
            width="100%"
            minHeight={`${editorHeight}px`}
            // bg="white"
            style={{
              borderRadius: "8px",
              // border: "1px solid black",
              textAlign: "left",
            }}
            // boxShadow="0.5px 0.5px 1px 0px rgba(0, 0, 0,0.75)"
          >
            {generateResponse ? (
              <div
                style={{
                  width: "100%",
                }}
              >
                <CloudCanvas isLoader={true} regulateWidth={false} />
              </div>
            ) : (
              // <MonacoEditor
              //   height="100%"
              //   width="100%"
              //   language="javascript"
              //   theme="light"
              //   value={value}
              //   onChange={(value) => onChange(value, resetMessages)}
              //   options={{
              //     fontFamily: "initial",
              //     fontSize: "16px",
              //     // wordWrap: "on",
              //     automaticLayout: true,
              //     tabIndex: 0, // Make the editor focusable
              //   }}
              //   onMount={(editorInstance) => {
              //     // Unbind the Tab key to prevent it from inserting a tab character
              //     editorInstance.addCommand(monaco.KeyCode.Tab, () => {
              //       // Move focus to the next focusable element
              //       moveFocus(true);
              //     });
              //     // Unbind the Shift+Tab key for reverse navigation
              //     editorInstance.addCommand(
              //       monaco.KeyMod.Shift | monaco.KeyCode.Tab,
              //       () => {
              //         // Move focus to the previous focusable element
              //         moveFocus(false);
              //       }
              //     );
              //   }}
              // />
              <Suspense
                fallback={<CloudCanvas isLoader={true} regulateWidth={false} />}
              >
                <CodeEditor
                  value={value}
                  onChange={(v) => onChange(v, resetMessages)}
                  height={editorHeight}
                  userLanguage={userLanguage}
                />
              </Suspense>
            )}
          </Box>
          <br />
        </>
      ) : isSingleLineText ? (
        <Input
          type="text"
          value={
            generateResponse ? translation[userLanguage]["thinking"] : value
          }
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            placeholder || translation[userLanguage]["app.input.placeholder"]
          }
          maxWidth="400px"
          width="100%"
          boxShadow={inputShadow}
          backgroundColor="appSurface"

          // border="1px solid black"
        />
      ) : (
        <Textarea
          ref={textareaRef}
          boxShadow={inputShadow}
          type="textarea"
          maxWidth={"100%"}
          minHeight="100px"
          backgroundColor="appSurface"
          // A command is code: its own typeface, and no help with spelling.
          {...(isTerminal && {
            className: "code-input",
            autoCapitalize: "off",
            autoCorrect: "off",
            spellCheck: false,
          })}
          value={
            generateResponse
              ? translation[userLanguage]["thinking"]
              : aiListening
                ? aiTranscript
                : value
          }
          onChange={(e) => {
            onChange(e.target.value);
          }}
          placeholder={
            isTerminal
              ? translation[userLanguage]["app.terminal.placeholder"]
              : translation[userLanguage]["app.input.placeholder"]
          }
          width="100%"
        />
      )}

      <Suspense fallback={null}>
        {isInstallModalOpen ? (
          <InstallAppModal
            userLanguage={userLanguage}
            isOpen={isInstallModalOpen}
            onClose={onInstallModalClose}
            vocalRequest={true}
          />
        ) : null}
      </Suspense>
    </VStack>
  );
};

const fileSystem = {
  "/": {
    home: {
      user: {
        documents: {
          "file1.txt": "This is the content of file1.txt",
          "file2.txt": "This is the content of file2.txt",
        },
        pictures: {},
      },
    },
    etc: {
      config: {
        "config1.cfg": "",
        "config2.cfg": "",
      },
    },
    var: {
      log: {
        "log1.log": "",
        "log2.log": "",
      },
    },
  },
};

const envVariables = {
  USER: "mockuser",
  PATH: "/usr/bin:/bin:/usr/sbin:/sbin",
};

export function TerminalComponent({
  inputValue,
  setInputValue,
  isSending,
  isTerminal,
  resetVoiceState,
  stopListening,
  setFeedback,
  resetFeedbackMessages,
  step,
  userLanguage,
  handleModalCheck,
  simulatedTerminalOutput,
  schoolOn = true,
}) {
  const [structure, setStructure] = useState(() => ({
    ...fileSystem,
    "/": { ...fileSystem["/"] },
  }));
  const [history, setHistory] = useState([
    {
      value: translation[userLanguage]["mockTerminal.welcomeMessage"],
    },
  ]);
  const [cwd, setCwd] = useState("/");
  const { colorMode } = useColorMode();
  const terminalShadow = useColorModeValue(
    "0 16px 36px rgba(15, 23, 42, 0.1)",
    "0 22px 44px rgba(2, 6, 23, 0.48)",
  );

  useEffect(() => {
    if (isSending) {
      executeCommand(inputValue);
    }
  }, [isSending]);

  useEffect(() => {
    if (simulatedTerminalOutput) {
      setHistory((prev) => [...prev, { value: simulatedTerminalOutput }]);
    }
  }, [simulatedTerminalOutput]);

  const executeCommand = (command) => {
    const parts = command.split(" ");
    const cmd = parts[0];
    const args = parts.slice(1);

    const customSetup = {
      help: {
        exec: () => {
          setHistory([
            ...history,
            {
              value: translation[userLanguage]["mockTerminal.help"],
            },
          ]);
        },
      },
      clear: {
        exec: () => {
          setHistory([]);
        },
      },
      ls: {
        exec: () => {
          const currentDir =
            cwd === "/"
              ? structure
              : cwd
                  .split("/")
                  .filter((p) => p)
                  .reduce((acc, dir) => acc[dir], structure);
          const content = Object.keys(currentDir).join("  ");
          setHistory([...history, { value: content }]);
        },
      },
      cat: {
        exec: () => {
          const filePath = args[0];
          const fileContent = filePath
            .split("/")
            .filter((p) => p)
            .reduce((acc, dir) => acc[dir], structure);
          if (typeof fileContent === "string") {
            setHistory([...history, { value: fileContent }]);
          } else {
            setHistory([
              ...history,
              {
                value: `cat: ${filePath}: ${translation[userLanguage]["mockTerminal.noSuchFile"]}`,
              },
            ]);
          }
        },
      },
      mkdir: {
        exec: () => {
          const newDir = args[0];
          const currentDir =
            cwd === "/"
              ? structure
              : cwd
                  .split("/")
                  .filter((p) => p)
                  .reduce((acc, dir) => acc[dir], structure);

          if (!currentDir[newDir]) {
            currentDir[newDir] = {};
            setStructure({ ...structure });
            setHistory([
              ...history,
              {
                value: `${translation[userLanguage]["mockTerminal.directory"]} ${newDir} created.`,
              },
            ]);
          } else {
            setHistory([
              ...history,
              {
                value: `bash: mkdir: cannot create directory '${newDir}': File exists`,
              },
            ]);
          }
        },
      },
      cd: {
        exec: () => {
          const newDir = args[0] || "/";
          const path = newDir === "/" ? [] : newDir.split("/").filter((p) => p);
          let currentDir = structure;
          let newCwd = "/";

          for (let i = 0; i < path.length; i++) {
            if (currentDir[path[i]]) {
              currentDir = currentDir[path[i]];
              newCwd += (newCwd === "/" ? "" : "/") + path[i];
            } else {
              setHistory([
                ...history,
                {
                  value: `bash: cd: ${newDir}: No such file or directory`,
                },
              ]);
              return;
            }
          }

          setCwd(newCwd);
          setHistory([...history, { value: `user@mock-terminal:${newCwd}$` }]);
        },
      },
      pwd: {
        exec: () => {
          setHistory([...history, { value: cwd }]);
        },
      },
      echo: {
        exec: () => {
          const message = args.join(" ");
          setHistory([...history, { value: message }]);
        },
      },
      printenv: {
        exec: () => {
          const envList = Object.entries(envVariables)
            .map(([key, value]) => `${key}=${value}`)
            .join("\n");
          setHistory([...history, { value: envList }]);
        },
      },
      whoami: {
        exec: () => {
          setHistory([...history, { value: envVariables.USER }]);
        },
      },
    };

    if (customSetup[cmd]) {
      customSetup[cmd].exec();
    } else {
      const simulated = simulateCliCommand(command, userLanguage);
      if (simulated) {
        setHistory([...history, { value: simulated }]);
      } else {
        setHistory([...history, { value: `bash: ${cmd}: command not found` }]);
      }
    }
  };

  useEffect(() => {
    const commands = [schoolOn ? "mkdir workshop" : "mkdir new_folder"];

    commands.forEach((command) => {
      const parts = command.split(" ");
      const cmd = parts[0];
      const arg = parts[1];

      const customExtensions = {
        mkdir: {
          exec: ({ structure, history, cwd }, command) => {
            const args = command.split(" ");
            const newDir = args[1];
            const currentDir =
              cwd === "/"
                ? structure
                : cwd
                    .split("/")
                    .filter((p) => p)
                    .reduce((acc, dir) => acc[dir], structure);

            if (!currentDir[newDir]) {
              currentDir[newDir] = {};
              setStructure({ ...structure });
              setHistory([
                ...history,
                {
                  value: `${translation[userLanguage]["mockTerminal.directory"]} ${newDir} created.`,
                },
              ]);
            } else {
              setHistory([
                ...history,
                {
                  value: `bash: mkdir: cannot create directory '${newDir}': File exists`,
                },
              ]);
            }
          },
        },
        touch: {
          exec: ({ structure, history, cwd }, command) => {
            const args = command.split(" ");
            const newFile = args[1];
            const currentDir =
              cwd === "/"
                ? structure
                : cwd
                    .split("/")
                    .filter((p) => p)
                    .reduce((acc, dir) => acc[dir], structure);

            if (!currentDir[newFile]) {
              currentDir[newFile] = "";
              setStructure({ ...structure });
              setHistory([...history, { value: `File ${newFile} created.` }]);
            } else {
              setHistory([
                ...history,
                {
                  value: `bash: touch: cannot create file '${newFile}': File exists`,
                },
              ]);
            }
          },
        },
      };

      customExtensions[cmd].exec({ structure, history, cwd }, command);
    });
  }, []);

  const bashRef = useRef(null);

  useLayoutEffect(() => {
    if (!isTerminal || typeof window === "undefined") return;

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [isTerminal, step?.title]);

  const terminalStyles = {
    ReactBash: {
      borderRadius: "16px",
      display: "flex",
      flexDirection: "column",
      height: "100%",
      overflow: "hidden",
      textAlign: "left",
      border: "1px solid var(--chakra-colors-appBorder)",
      boxShadow: terminalShadow,
    },
    header: {
      display: "flex",
      gap: "6px",
      padding: "12px 14px",
      backgroundColor: "var(--chakra-colors-appSurfaceMuted)",
      borderBottom: "1px solid var(--chakra-colors-appBorder)",
    },
    redCircle: {
      borderRadius: "50%",
      height: "10px",
      width: "10px",
      backgroundColor: "#f87171",
    },
    yellowCircle: {
      borderRadius: "50%",
      height: "10px",
      width: "10px",
      backgroundColor: "#fbbf24",
    },
    greenCircle: {
      borderRadius: "50%",
      height: "10px",
      width: "10px",
      backgroundColor: "#34d399",
    },
    body: {
      flexGrow: 1,
      overflowY: "auto",
      padding: "14px 16px",
      backgroundColor: "var(--chakra-colors-appCodeBg)",
      color: "var(--chakra-colors-appCodeColor)",
    },
    form: {
      display: "flex",
      alignItems: "baseline",
    },
    input: {
      background: "none",
      border: "none",
      color: "var(--chakra-colors-appCodeColor)",
      flex: "1 1 0",
      minWidth: 0,
      outline: "none !important",
      padding: 0,
      caretColor: "var(--chakra-colors-appCodeColor)",
    },
    prefix: {
      marginRight: "1ch",
      color: "var(--tk-keyword)",
      whiteSpace: "nowrap",
    },
  };

  useEffect(() => {
    if (bashRef.current) {
      // Find the input element within ReactBash
      const inputElement = bashRef.current.querySelector("input");

      if (inputElement) {
        const handleKeyDown = (e) => {
          if (e.key === "Tab") {
            e.stopPropagation();
            // Allow default browser behavior (focus moves to next element)
          }
        };

        inputElement.addEventListener("keydown", handleKeyDown);

        return () => {
          inputElement.removeEventListener("keydown", handleKeyDown);
        };
      }
    }
  }, [bashRef.current]);

  return (
    <>
      <VoiceInput
        handleModalCheck={handleModalCheck}
        value={inputValue}
        onChange={setInputValue}
        isCodeEditor={false}
        isTerminal={isTerminal}
        resetVoiceState={resetVoiceState}
        stopListening={stopListening}
        setFeedback={setFeedback}
        resetFeedbackMessages={resetFeedbackMessages}
        step={step}
        userLanguage={userLanguage}
      />
      <Box
        className="code-face mock-terminal"
        style={{ width: "100%", maxWidth: "600px", marginTop: 12, height: 300 }}
        ref={bashRef}
      >
        <StableReactBash
          isDisabled
          structure={structure}
          history={history}
          prefix={`${translation[userLanguage]["mockTerminal.userName"]}${cwd}$`}
          theme={
            colorMode === "dark"
              ? StableReactBash.Themes.DARK
              : StableReactBash.Themes.LIGHT
          }
          styles={terminalStyles}
        />
      </Box>
    </>
  );
}

const detectChapterQuestionKind = (step) => {
  if (!step || typeof step !== "object") return "default";
  const q = step.question ?? step;

  // 1) Explicit flags (your canonical types)
  if (step.isStudyGuide || q?.isStudyGuide) return "study";
  if (step.isSelectOrder || q?.isSelectOrder) return "order";
  if (step.isMultipleAnswerChoice || q?.isMultipleAnswerChoice)
    return "multiAnswer";
  if (step.isMultipleChoice || q?.isMultipleChoice) return "multiChoice";
  if (step.isCodeCompletion || q?.isCodeCompletion) return "codeCompletion";

  if (isNewQuestionType(step)) return getQuestionType(step);

  // 2) Code family
  if (step.isTerminal || q?.isTerminal || step.isCode || q?.isCode) {
    const isTerminal = Boolean(step.isTerminal ?? q?.isTerminal);
    return isTerminal ? "terminal" : "code";
  }

  // 3) Text inputs
  if (step.isSingleLineText || q?.isSingleLineText) return "singleLine";
  if (step.isText || q?.isText) return "text";

  // 4) Lightweight inference for legacy content
  const answer = q?.answer ?? q?.answers ?? step.answer;
  if (Array.isArray(answer) && answer.length > 1) return "multiAnswer";

  const options = q?.options ?? q?.choices ?? q?.variants ?? q?.items;
  if (Array.isArray(options) && options.length > 0) return "multiChoice";

  return "default";
};
const normalizeChapterTitle = (title, fallbackIndex = 0) => {
  if (typeof title === "string" && title.trim()) {
    return title.trim();
  }
  return `Question ${fallbackIndex + 1}`;
};

const deriveChapterLabel = (group, primaryMap, fallbackMap) => {
  if (!group) return "";
  const normalized = String(group).toLowerCase();

  if (normalized === "tutorial") {
    return (
      primaryMap?.["onboarding.chapter0.title"] ||
      fallbackMap?.["onboarding.chapter0.title"] ||
      "Tutorial Chapter"
    );
  }

  const numeric = Number(normalized);
  if (Number.isFinite(numeric)) {
    const key = `onboarding.chapter${numeric}.title`;
    return primaryMap?.[key] || fallbackMap?.[key] || `Chapter ${numeric}`;
  }

  return normalized
    .split("-")
    .map((segment) =>
      segment ? segment.charAt(0).toUpperCase() + segment.slice(1) : "",
    )
    .join(" ");
};

const Step = ({
  currentStep,
  startInContinuingMode = false,
  isTransitionActive = false,
  requestedContinuingQuestionCount = null,
  userLanguage,
  setUserLanguage,
  isAdaptiveLearning,
  setIsAdaptiveLearning,
  postNostrContent,
  emailStep,
  allowPosts,
  setAllowPosts,
  subscriptionAuthorized,
  onTutorialFinished,
  setCurrentStep,
  navigateWithTransition,
  isNextTransitionDue,
  incorrectAttempts,
  setIncorrectAttempts,
  lectureNextPath,
  setLectureNextPath,
  lectureNextStep,
  setLectureNextStep,
  schoolOn,
  toggleSchool,
  activeSteps,
}) => {
  const steps = activeSteps || getActiveSteps(schoolOn);
  let loot = schoolOn ? buildSuperLoot() : buildClassicSuperLoot();

  // console.log(loot);
  const { stepIndex } = useParams();
  const currentStepIndex = parseInt(stepIndex, 10);

  const [searchTerm, setSearchTerm] = useState("");

  const [inputValue, setInputValue] = useState("");
  const [selectedOption, setSelectedOption] = useState(""); // For Multiple Choice
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [items, setItems] = useState([]); // For Select Order
  const [modeAnswer, setModeAnswer] = useState(null);
  const [isSending, setIsSending] = useState(false);
  useUpdateBlocker("answer-save", isSending, "Answer save in progress");
  const [isCorrect, setIsCorrect] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [resetVoiceState, setResetVoiceState] = useState(false);
  const [stopListening, setStopListening] = useState(false);
  const [streak, setStreak] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [interval, setInterval] = useState(0);
  // const { cashTap, loadWallet } = useCashuStore();
  const sendOneSatToNpub = useNostrWalletStore((s) => s.sendOneSatToNpub);
  const initWallet = useNostrWalletStore((s) => s.initWallet);
  const init = useNostrWalletStore((s) => s.init);
  const walletBalance = useNostrWalletStore((s) => s.walletBalance);
  const cashuWallet = useNostrWalletStore((s) => s.cashuWallet);
  const [grade, setGrade] = useState("");
  const [isTimerExpired, setIsTimerExpired] = useState(true);
  const [isBuildReady, setIsBuildReady] = useState(false);
  const [simulatedTerminalOutput, setSimulatedTerminalOutput] = useState("");
  const nextQuestionPressLockRef = useRef(false);

  const shouldInitiallyRestoreContinuingQuestion =
    startInContinuingMode ||
    (typeof window !== "undefined" &&
      localStorage.getItem("aiLearningMode") === "true");
  const [step, setStep] = useState(steps[userLanguage][currentStep]);
  const [classic, setClassic] = useState(false);
  const choiceStep = useMemo(() => {
    const q = step?.question;
    if (!Array.isArray(q?.options) || step.isSelectOrder) return step;
    return { ...step, question: { ...q, options: shuffleChoices(q.options) } };
  }, [step]);
  const [isAILearningMode, setIsAILearningMode] = useState(
    shouldInitiallyRestoreContinuingQuestion,
  );
  const courseStep =
    !isAILearningMode && step && step === steps[userLanguage]?.[currentStep];
  // The school is the lesson experience: robots build a school and every
  // question installs one part of it. "Classic view" is the plain question.
  // The route changes one render before `step` catches up, so the school
  // follows the step it is showing and never flashes the classic page.
  const schoolIndex =
    !isAILearningMode && step
      ? (gameSteps[userLanguage] || []).indexOf(step)
      : -1;
  const quest = Boolean(schoolOn && schoolIndex >= 0);
  const [schoolShot, setSchoolShot] = useState(null);
  const [schoolLook, setSchoolLook] = useState(null);
  const questDevice = quest ? questDeviceFor(step) : null;
  const [questDraft, setQuestDraft] = useState(null);
  const questValue = questDraft?.step === step ? questDraft.value : null;
  const setQuestValue = useCallback(
    (value) => setQuestDraft({ step, value }),
    [step],
  );
  // During a story the school puts its next step on the bar's button.
  const [schoolStory, setSchoolStory] = useState(null);
  // In the school, account setup happens on site: the classic onboarding
  // page between two questions becomes a check-in at the next job.
  const [schoolCheckIn, setSchoolCheckIn] = useState(null);
  const [schoolRadio, setSchoolRadio] = useState("idle");
  const {
    submitPrompt: submitSchoolIdeaPrompt,
    messages: schoolIdeaMessages,
    resetMessages: resetSchoolIdeaMessages,
  } = useKnowledgeLedgerOnboardingGeminiChat();
  const [schoolIdeaLoading, setSchoolIdeaLoading] = useState(false);
  const [schoolIdeaError, setSchoolIdeaError] = useState("");
  // The earlier activity layer stays off in lessons; the school replaces it.
  const es = userLanguage === "es";
  const localChoice =
    courseStep &&
    !questDevice &&
    (step.isMultipleChoice ||
      step.isCodeCompletion ||
      step.isMultipleAnswerChoice ||
      step.isRelevantLine ||
      step.isBestImplementation ||
      step.isCodeTracing);
  const draft = questDevice
    ? questValue
    : step?.isSelectOrder
      ? items
      : step?.isMultipleAnswerChoice
        ? selectedOptions
        : step?.isMultipleChoice || step?.isCodeCompletion
          ? selectedOption
          : isNewQuestionType(step)
            ? modeAnswer
            : inputValue;
  const canCheck =
    !courseStep ||
    step.isStudyGuide ||
    step.isConversationReview ||
    (questDevice ? isQuestReady(step, draft) : ready(step, draft));
  const [isContinuingQuestionRestoring, setIsContinuingQuestionRestoring] =
    useState(shouldInitiallyRestoreContinuingQuestion);
  const [continuingLearningState, setContinuingLearningState] = useState(
    () => ({
      summary: getInitialContinuingLearningSummary(userLanguage),
      questionCount: 0,
      lastQuestionType: null,
      currentQuestion: null,
    }),
  );
  const continuingLearningStateRef = useRef(continuingLearningState);
  const [continuingLearningQuestions, setContinuingLearningQuestions] =
    useState([]);
  const continuingLearningQuestionsRef = useRef([]);
  const [viewedContinuingQuestionCount, setViewedContinuingQuestionCount] =
    useState(requestedContinuingQuestionCount);
  const continuingLearningProfileLoadedRef = useRef(false);
  const pendingGeneratedQuestionTypeRef = useRef(null);
  const pendingGenerationModeRef = useRef("reinforcement");
  const pendingGenerationCountsAsNewRef = useRef(true);
  const activeQuestionMenuItemRef = useRef(null);
  const [actionBarTourIndex, setActionBarTourIndex] = useState(0);
  const [isActionBarTourActive, setIsActionBarTourActive] = useState(false);

  useEffect(() => {
    continuingLearningStateRef.current = continuingLearningState;
  }, [continuingLearningState]);

  useEffect(() => {
    const initialState = {
      summary: getInitialContinuingLearningSummary(userLanguage),
      questionCount: 0,
      lastQuestionType: null,
      currentQuestion: null,
    };
    continuingLearningProfileLoadedRef.current = false;
    continuingLearningStateRef.current = initialState;
    continuingLearningQuestionsRef.current = [];
    setContinuingLearningState(initialState);
    setContinuingLearningQuestions([]);
    setViewedContinuingQuestionCount(requestedContinuingQuestionCount);
  }, [userLanguage]);

  const loadContinuingLearningProfile = useCallback(async () => {
    if (continuingLearningProfileLoadedRef.current) {
      return continuingLearningStateRef.current;
    }

    const userId = localStorage.getItem("local_npub");
    const [profile, storedQuestions] = await Promise.all([
      getContinuingLearningState(userId, userLanguage),
      getContinuingLearningQuestions(userId, userLanguage),
    ]);
    let questions = storedQuestions;

    // Older profiles only retained the latest generated question. Preserve
    // that real question in the new history collection so it immediately
    // appears in navigation without inventing unavailable earlier entries.
    if (
      profile.currentQuestion &&
      profile.questionCount > 0 &&
      !questions.some((entry) => entry.questionCount === profile.questionCount)
    ) {
      const migratedQuestion = await saveContinuingLearningQuestion(
        userId,
        userLanguage,
        {
          questionCount: profile.questionCount,
          questionType: profile.lastQuestionType,
          question: profile.currentQuestion,
        },
      );
      if (migratedQuestion) {
        questions = [...questions, migratedQuestion].sort(
          (a, b) => a.questionCount - b.questionCount,
        );
      }
    }

    continuingLearningProfileLoadedRef.current = true;
    continuingLearningStateRef.current = profile;
    continuingLearningQuestionsRef.current = questions;
    setContinuingLearningState(profile);
    setContinuingLearningQuestions(questions);
    return profile;
  }, [userLanguage]);

  const fallbackTranslation = translation.en || {};
  const translationMap = translation[userLanguage] || fallbackTranslation;
  const metricTooltips = userLanguage?.includes("es")
    ? {
        chapter: "Capítulo actual del curso",
        progress: "Progreso dentro del capítulo actual",
        streak:
          "Respuestas correctas completadas antes de que venza tu temporizador de racha",
        goals: "Metas diarias completadas",
      }
    : {
        chapter: "Your current course chapter",
        progress: "Your progress through the current chapter",
        streak: "Correct answers completed before your streak timer expires",
        goals: "Daily learning goals completed",
      };
  const rawGroup = String(step?.group || "").trim();
  const chapterMetricLabel = ["introduction", "tutorial"].includes(
    rawGroup.toLowerCase(),
  )
    ? "Tutorial"
    : rawGroup
      ? rawGroup.charAt(0).toUpperCase() + rawGroup.slice(1)
      : "";
  const metricTooltipStyle = {
    hasArrow: true,
    placement: "top",
    openDelay: 200,
    closeOnClick: false,
    px: 4,
    py: 3,
    maxW: "260px",
    borderRadius: "xl",
    borderWidth: "1px",
    borderColor: "pink.200",
    bg: "appSurfaceElevated",
    color: "appText",
    boxShadow: "none",
    fontSize: "sm",
    fontWeight: "semibold",
    lineHeight: "1.45",
    textAlign: "center",
  };
  const actionBarTourSteps = userLanguage?.includes("es")
    ? [
        {
          title: "Crea becas con el aprendizaje",
          description:
            "Crea y financia una pequeña billetera de Bitcoin con aproximadamente 10 centavos y crea becas con el aprendizaje mientras avanzas.",
        },
        {
          title: "A tu ritmo",
          description: "Administra tus rachas, metas y notificaciones.",
        },
        {
          title: "Tu tutor personal",
          description:
            "Genera notas para la pregunta actual o haz preguntas de seguimiento para obtener más apoyo.",
        },
        {
          title: "Crea tu app",
          description:
            "Genera código según lo que has aprendido, edítalo con una vista previa en vivo y conserva tu proyecto mientras avanzas.",
        },
        {
          title: "Tutorial para crear aplicaciones",
          description:
            "Ponte a prueba y sigue un tutorial paso a paso para crear y lanzar tu aplicación.",
        },
      ]
    : [
        {
          title: "Create scholarships with learning",
          description:
            "Create and fund a small Bitcoin wallet with ~10 cents and create scholarships with learning as you make progress.",
        },
        {
          title: "Self-pace",
          description: "Manage your streaks, goals and notifications.",
        },
        {
          title: "Your personal tutor",
          description:
            "Generate notes for the current question or ask follow-up questions for more support.",
        },
        {
          title: "Build your app",
          description:
            userLanguage === "compsci-en"
              ? "Generate an interview problem, choose a solution path, view guidance and code examples, then request feedback."
              : "Generate code matched to what you've learned, edit it beside a live preview, and keep your project as you progress.",
        },
        {
          title: "App Building Tutorial",
          description:
            "Challenge yourself and follow a step-by-step tutorial to create and launch your app.",
        },
      ];

  useEffect(() => {
    if (typeof window === "undefined" || currentStep !== 0) {
      setIsActionBarTourActive(false);
      return;
    }

    const npub = localStorage.getItem("local_npub");
    if (!npub) {
      setIsActionBarTourActive(false);
      return;
    }

    setActionBarTourIndex(0);
    setIsActionBarTourActive(shouldStartActionBarTour(npub));
  }, [currentStep]);

  const finishActionBarTour = () => {
    const npub = localStorage.getItem("local_npub");
    if (npub) {
      const keys = getActionBarTourStorageKeys(npub);
      localStorage.setItem(keys.complete, "true");
      localStorage.removeItem(keys.pending);
    }

    setIsActionBarTourActive(false);
  };
  const { colorMode } = useColorMode();

  const themeColor = useThemeStore((state) => state.themeColor);
  const [theme50, theme100, theme200, theme300, theme600] = useToken("colors", [
    `${themeColor}.50`,
    `${themeColor}.100`,
    `${themeColor}.200`,
    `${themeColor}.300`,
    `${themeColor}.600`,
  ]);

  const actionPalette = useMemo(
    () => ({
      50: theme50 || defaultActionBarPalette[50],
      100: theme100 || defaultActionBarPalette[100],
      200: theme200 || defaultActionBarPalette[200],
      300: theme300 || defaultActionBarPalette[300],
      600: theme600 || defaultActionBarPalette[600],
    }),
    [theme50, theme100, theme200, theme300, theme600],
  );
  const actionBarShellBg = useColorModeValue(
    hexToRgba(actionPalette[50], 0.96),
    "rgba(12, 21, 40, 0.92)",
  );
  const actionBarShellBorder = useColorModeValue(
    hexToRgba(actionPalette[200], 0.65),
    "rgba(148, 163, 184, 0.24)",
  );
  const actionBarShellGlow = useColorModeValue(
    hexToRgba(actionPalette[300], 0.2),
    hexToRgba(actionPalette[200], 0.14),
  );
  const actionBarShadow = useColorModeValue(
    `0 12px 24px ${hexToRgba(actionPalette[300], 0.25)}`,
    "0 18px 38px rgba(2, 6, 23, 0.5)",
  );
  const actionBarButtonBg = useColorModeValue(
    `linear(180deg, ${hexToRgba(actionPalette[50], 0.95)} 0%, ${hexToRgba(
      actionPalette[100],
      0.95,
    )} 100%)`,
    "linear(180deg, rgba(17, 28, 51, 0.98) 0%, rgba(27, 41, 69, 0.98) 100%)",
  );
  const actionBarButtonHoverBg = useColorModeValue(
    `linear(180deg, ${hexToRgba(actionPalette[50], 1)} 0%, ${hexToRgba(
      actionPalette[100],
      1,
    )} 100%)`,
    "linear(180deg, rgba(24, 35, 61, 1) 0%, rgba(34, 49, 79, 1) 100%)",
  );
  const actionBarButtonActiveBg = useColorModeValue(
    `linear(180deg, ${hexToRgba(actionPalette[100], 1)} 0%, ${hexToRgba(
      actionPalette[200],
      0.95,
    )} 100%)`,
    "linear(180deg, rgba(16, 25, 46, 1) 0%, rgba(21, 33, 58, 1) 100%)",
  );
  const actionBarButtonBorder = useColorModeValue(
    `1px solid ${hexToRgba(actionPalette[200], 0.8)}`,
    "1px solid rgba(148, 163, 184, 0.22)",
  );
  const actionBarButtonColor = useColorModeValue(
    actionPalette[600],
    actionPalette[100],
  );
  const actionBarButtonShadow = useColorModeValue(
    `0 8px 18px ${hexToRgba(actionPalette[300], 0.16)}`,
    "0 10px 24px rgba(2, 6, 23, 0.34)",
  );
  const learnButtonGlowColor = useColorModeValue(
    hexToRgba(actionPalette[600], 1),
    hexToRgba(actionPalette[100], 1),
  );
  const learnButtonGlowSoft = useColorModeValue(
    hexToRgba(actionPalette[300], 0.68),
    hexToRgba(actionPalette[200], 0.58),
  );
  const actionBarTourBorderColor = useColorModeValue(
    "#000000",
    "rgba(226, 232, 240, 0.82)",
  );
  const actionBarTourDescriptionColor = useColorModeValue(
    "appTextMuted",
    "#E2E8F0",
  );
  const showImmediateTransitionShell = useCallback(() => {
    if (typeof document === "undefined") return;
    const shellId = "immediate-cloud-transition-shell";
    if (document.getElementById(shellId)) return;

    const shell = document.createElement("div");
    shell.id = shellId;
    shell.setAttribute("aria-hidden", "true");
    Object.assign(shell.style, {
      position: "fixed",
      inset: "0",
      width: "100vw",
      height: "100vh",
      zIndex: "1999",
      pointerEvents: "none",
      background:
        colorMode === "dark"
          ? "linear-gradient(180deg, #040816 0%, #101836 100%)"
          : "linear-gradient(180deg, #e3f2fd 0%, #ffffff 100%)",
    });
    document.body.appendChild(shell);
  }, [colorMode]);
  const successFeedbackBg = useColorModeValue(
    "linear-gradient(180deg, rgba(240, 253, 244, 0.98) 0%, rgba(220, 252, 231, 0.98) 100%)",
    "linear-gradient(180deg, rgba(6, 78, 59, 0.96) 0%, rgba(6, 46, 33, 0.96) 100%)",
  );
  const successFeedbackBorder = useColorModeValue(
    "rgba(22, 163, 74, 0.24)",
    "rgba(74, 222, 128, 0.42)",
  );
  const successFeedbackText = useColorModeValue("#166534", "#D1FAE5");
  const successFeedbackShadow = useColorModeValue(
    "0 5px 12px rgba(34, 197, 94, 0.06)",
    "0 6px 14px rgba(4, 120, 87, 0.1)",
  );
  const errorFeedbackBg = useColorModeValue(
    "linear-gradient(180deg, rgba(254, 242, 242, 0.98) 0%, rgba(254, 226, 226, 0.98) 100%)",
    "linear-gradient(180deg, rgba(76, 5, 25, 0.96) 0%, rgba(60, 7, 30, 0.96) 100%)",
  );
  const errorFeedbackBorder = useColorModeValue(
    "rgba(220, 38, 38, 0.24)",
    "rgba(251, 113, 133, 0.42)",
  );
  const errorFeedbackText = useColorModeValue("#B91C1C", "#FFE4E6");
  const errorFeedbackShadow = useColorModeValue(
    "0 5px 12px rgba(239, 68, 68, 0.06)",
    "0 6px 14px rgba(127, 29, 29, 0.1)",
  );
  const feedbackHeartColor = useColorModeValue("#DC2626", "#FB7185");

  const localeSteps = useMemo(() => {
    if (Array.isArray(steps[userLanguage]) && steps[userLanguage].length) {
      return steps[userLanguage];
    }
    if (Array.isArray(steps.en) && steps.en.length) {
      return steps.en;
    }
    const [firstKey] = Object.keys(steps);
    if (firstKey && Array.isArray(steps[firstKey])) {
      return steps[firstKey];
    }
    return [];
  }, [userLanguage, steps]);

  const tutorialEndIndex = useMemo(
    () => getTutorialEndIndex(localeSteps),
    [localeSteps],
  );

  const chapterReviewChapters = useMemo(() => {
    if (!Array.isArray(localeSteps) || !localeSteps.length) {
      return [];
    }

    const chapterMap = new Map();

    localeSteps.forEach((entry, index) => {
      if (!entry || typeof entry !== "object") {
        return;
      }

      const groupValue = entry.group ?? entry.chapter;
      if (!groupValue) {
        return;
      }

      const normalizedGroup = String(groupValue).toLowerCase();
      if (entry.isStudyGuide || normalizedGroup === "introduction") {
        return;
      }

      const questionKind = detectChapterQuestionKind(entry);
      const questionTitle = normalizeChapterTitle(entry.title, index);

      let chapter = chapterMap.get(normalizedGroup);

      if (!chapter) {
        chapter = {
          id: `${normalizedGroup}-${index}`,
          title: questionTitle,
          questionKind,
          chapterLabel: deriveChapterLabel(
            groupValue,
            translationMap,
            fallbackTranslation,
          ),
          groupValue,
          normalizedGroup,
          firstIndex: index,
          questions: [],
        };
        chapterMap.set(normalizedGroup, chapter);
      }

      chapter.questions.push({
        id: `${normalizedGroup}-question-${index}`,
        title: questionTitle,
        questionKind,
        index,
      });

      if (index < chapter.firstIndex) {
        chapter.firstIndex = index;
      }

      if (chapter.questions.length === 1) {
        chapter.title = questionTitle;
        chapter.questionKind = questionKind;
      }
    });

    return Array.from(chapterMap.values()).sort(
      (a, b) => a.firstIndex - b.firstIndex,
    );
  }, [fallbackTranslation, localeSteps, translationMap]);

  const activeChapterKey = useMemo(() => {
    const currentEntry = Array.isArray(localeSteps)
      ? localeSteps[currentStep]
      : null;
    if (!currentEntry || typeof currentEntry !== "object") {
      return null;
    }

    const groupValue = currentEntry.group ?? currentEntry.chapter;
    if (!groupValue) {
      return null;
    }

    const normalized = String(groupValue).toLowerCase();
    if (normalized === "introduction") {
      return null;
    }

    return normalized;
  }, [currentStep, localeSteps]);

  const chapterReviewNodes = useMemo(
    () =>
      chapterReviewChapters.map((node, index) => ({
        ...node,
        isActive:
          node.normalizedGroup === activeChapterKey ||
          (!activeChapterKey && index === 0),
      })),
    [activeChapterKey, chapterReviewChapters],
  );

  const [lastChapterReviewStep, setLastChapterReviewStep] = useState(null);

  const firstChapterReviewNode = useMemo(
    () => chapterReviewNodes.find((node) => node.firstIndex === currentStep),
    [chapterReviewNodes, currentStep],
  );

  const showChapterReview = Boolean(
    firstChapterReviewNode && lastChapterReviewStep !== currentStep,
  );

  const chapterReviewText = useMemo(
    () => ({
      title:
        translationMap["chapterReview.title"] ||
        fallbackTranslation["chapterReview.title"] ||
        "Chapter Skill Journey",
      subtitle:
        translationMap["chapterReview.subtitle"] ||
        fallbackTranslation["chapterReview.subtitle"] ||
        "Preview the milestones you'll tackle in this chapter before diving in.",
      cta:
        translationMap["chapterReview.cta"] ||
        fallbackTranslation["chapterReview.cta"] ||
        "Start chapter",
      expand:
        translationMap["chapterReview.expand"] ||
        fallbackTranslation["chapterReview.expand"] ||
        "Show full journey",
    }),
    [fallbackTranslation, translationMap],
  );

  const dismissChapterReview = () => {
    setLastChapterReviewStep(currentStep);
  };

  const {
    resetMessages: resetGradingMessages,
    messages: gradingMessages,
    submitPrompt: submitGradingPrompt,
  } = useGeminiGradingChatCompletion();

  const navigate = useNavigate();
  const toast = useToast();
  const alert = useAlertStore((s) => s.alert);
  const hideAlert = useAlertStore((s) => s.hideAlert);
  const showAlert = useAlertStore((s) => s.showAlert);

  // const stepContent = steps[userLanguage][currentStep];

  // console.log("STEP xxx", step);

  const [finalConversation, setFinalConversation] = useState([]);

  const openPasscodeModal = usePasscodeModalStore((s) => s.openPasscodeModal);
  const [suggestionMessage, setSuggestionMessage] = useState("");
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [showLearnSparkles, setShowLearnSparkles] = useState(false);
  const learnButtonControls = useAnimation();
  const prefersReducedMotion = useReducedMotion();

  const [isExternalLinkModalOpen, setIsExternalLinkModalOpen] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [skipExternalWarning, setSkipExternalWarning] = useState(false);

  const [dailyProgress, setDailyProgress] = useState(0);
  const [dailyGoals, setDailyGoals] = useState(5);
  const [nextGoalExpiration, setNextGoalExpiration] = useState(null);
  const [goalCount, setGoalCount] = useState(0);
  const [dailyGoalCelebration, setDailyGoalCelebration] = useState({
    dailyGoals: 5,
    completedGoalCount: 0,
  });
  const hasShownDailyGoalCelebrationRef = useRef(false);

  const [celebrationMessage, setCelebrationMessage] = useState("");

  const externalUrl = "https://chat.com";

  const handleExternalLinkClick = async () => {
    if (skipExternalWarning) {
      // If user already set "dont tell me again", skip modal
      window.location.href = externalUrl;
    } else {
      // Show the modal
      setIsExternalLinkModalOpen(true);
    }
  };

  const handleModalConfirm = async () => {
    if (dontShowAgain) {
      // Update the user's Firestore document
      const userDocRef = doc(
        database,
        "users",
        localStorage.getItem("local_npub"),
      );
      await updateDoc(userDocRef, {
        skipExternalWarning: true,
      });
    }
    window.location.href = externalUrl;
  };

  const handleModalClose = () => setIsExternalLinkModalOpen(false);

  const {
    isOpen: isAwardModalOpen,
    onOpen: onAwardModalOpen,
    onClose: onAwardModalClose,
  } = useDisclosure();

  const {
    isOpen: isProgressModalOpen,
    onOpen: onProgressModalOpen,
    onClose: onProgressModalClose,
  } = useDisclosure();
  const {
    isOpen: isDailyGoalCelebrationOpen,
    onOpen: onDailyGoalCelebrationOpen,
    onClose: onDailyGoalCelebrationClose,
  } = useDisclosure();

  const {
    isOpen: isLectureModalOpen,
    onOpen: onLectureModalOpen,
    onClose: onLectureModalClose,
  } = useDisclosure();

  const {
    isOpen: isSelfPacedOpen,
    onOpen: onSelfPacedOpen,
    onClose: onSelfPacedClose,
  } = useDisclosure();

  const handleSelfPacedSettingsSaved = useCallback((settings = {}) => {
    const nextDailyGoals = settings.dailyGoals ?? 5;

    setInterval(settings.interval ?? 0);
    // The setup check-in leaves these three alone: they may already count an
    // answer whose save is still on its way.
    if ("streak" in settings) setStreak(settings.streak ?? 0);
    if ("dailyProgress" in settings)
      setDailyProgress(settings.dailyProgress ?? 0);
    if ("goalCount" in settings) setGoalCount(settings.goalCount ?? 0);
    setStartTime(settings.startTime ?? null);
    setEndTime(settings.endTime ?? null);
    setDailyGoals(nextDailyGoals);
    setNextGoalExpiration(settings.nextGoalExpiration ?? null);
    setDailyGoalCelebration((currentCelebration) => ({
      ...currentCelebration,
      dailyGoals: nextDailyGoals,
    }));
  }, []);

  // Classic onboarding page -> the check-in that stands in for it at the
  // job after it (page N comes before question N - 1). Page 2, the course
  // overview, is the school's own prologue; its card asks for the app idea
  // (classic page 1) unless the learner already gave one. Page 4 no longer
  // exists.
  const openSchoolSetup = useCallback((page, at) => {
    const npub = localStorage.getItem("local_npub");
    const kind =
      page === 2 && localStorage.getItem("userBuild")
        ? null
        : SCHOOL_CHECK_INS[page];
    if (kind) {
      setSchoolRadio(
        kind === "radio" && !remindersSupported() ? "unsupported" : "idle",
      );
      setSchoolCheckIn({ page, kind, at });
    } else if (npub && (page === 2 || page === 4)) {
      setUserOnboardingStep(npub, page + 1).catch((error) =>
        console.error("School setup:", error),
      );
    }
  }, []);
  // Every answer that is typed gets the voice request, wherever it is drawn:
  // the question modes, the school's own tools and the app idea.
  const renderTypedInput = ({
    kind,
    value,
    onChange,
    height,
    placeholder,
    input,
    voice,
  }) => (
    <VoiceInput
      value={value}
      onChange={onChange}
      isCodeEditor={kind === "code"}
      isSingleLineText={kind === "line"}
      editorHeight={height}
      placeholder={placeholder}
      customInput={input}
      voiceAdapter={voice}
      resetVoiceState={resetVoiceState}
      useVoice={true}
      stopListening={stopListening}
      setFeedback={setFeedback}
      resetFeedbackMessages={resetGradingMessages}
      step={step}
      userLanguage={userLanguage}
      currentStep={currentStep}
    />
  );
  const schoolSetupPath = (path) => {
    const page = quest ? Number(/^\/onboarding\/(\d)$/.exec(path)?.[1]) : NaN;
    if (!page || page < 2) return path;
    openSchoolSetup(page, page - 1);
    return `/q/${page - 1}`;
  };

  // A check-in may also be waiting when a learner comes back mid-setup.
  useEffect(() => {
    if (!quest || schoolIndex < 1 || schoolIndex > 5) return undefined;
    const npub = localStorage.getItem("local_npub");
    if (!npub) return undefined;
    let live = true;
    getOnboardingStep(npub)
      .then((progress) => {
        // A new account starts at page 1, which the school asks on page 2's card.
        const page = Math.max(2, parseInt(progress, 10));
        if (live && progress !== "done" && page === schoolIndex + 1)
          openSchoolSetup(page, schoolIndex);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [quest, schoolIndex, openSchoolSetup]);

  const handleSchoolIdeaBuild = useCallback(
    async (rawIdea) => {
      const idea = String(rawIdea || "").trim();
      if (!idea) return;
      setSchoolIdeaError("");
      setSchoolIdeaLoading(true);
      resetSchoolIdeaMessages();
      try {
        localStorage.setItem("userBuild", idea);
        const npub = localStorage.getItem("local_npub");
        if (npub) {
          updateDoc(doc(database, "users", npub), { userBuild: idea }).catch(
            (error) => {
              console.error("School idea save:", error);
            },
          );
        }
        const prompt = `The user wants to build an app with a great UI/UX with React. Build the app around the user's idea: ${idea}. The user is speaking in ${userLanguage.includes("en") ? "English" : "Spanish"}.

When generating your response, you must format your software in this manner:

1. Never use imports. When writing React, do NOT include any import statements or define dependencies.

2. Your code should conclude with the line: render(<TheComponentYouCreated />)

3. Use the React object for useState and useEffect (React.useState, React.useEffect) without importing. Do not use it for createElement, just use the jsx notation instead.

${GENERATED_REACT_RUNTIME_REQUIREMENTS}

4. Print width of 80.

5. The component should be aesthetically pleasing and beautiful minimalist theme with interactivity and thoughtful spacing. This means that buttons, elements and all other visuals should make sense using proper color theory and responsive design. The background should be white and do not use green or green tones for any elements or buttons.

6. Your code will be rendered inside of an already existing container on both mobile and desktop web browsers, so make certain that your outcome works responsively using margins and max widths and sensible wrapping. Never use table elements, since they create unresponsive designs.

7. Do not return anything other than code. Do not include markdown template with triple backticks for jsx or javascript either. This is a strict and absolute rule. Only return code that can be executed because it will be executed, anything else is unnecessary and unwanted and will break the feature.`;
        await submitSchoolIdeaPrompt(prompt);
      } catch (error) {
        console.error("School idea generation:", error);
        setSchoolIdeaError("failed");
      } finally {
        setSchoolIdeaLoading(false);
      }
    },
    [resetSchoolIdeaMessages, submitSchoolIdeaPrompt, userLanguage],
  );

  const finishSchoolCheckIn = async (checkIn, choice) => {
    setSchoolCheckIn(null);
    if (checkIn.kind === "idea") {
      setSchoolIdeaError("");
      setSchoolIdeaLoading(false);
      resetSchoolIdeaMessages();
    }
    const npub = localStorage.getItem("local_npub");
    if (!npub) return;
    const pace = { ...DEFAULT_SHIFT, ...(choice || {}) };
    const now = new Date();
    const endTime = new Date(now.getTime() + pace.interval * 60000);
    const nextGoalExpiration = new Date(now.getTime() + 86400000);
    if (checkIn.kind === "shift") {
      // Applied before it is saved: the next answer is saved with this pace.
      handleSelfPacedSettingsSaved({
        interval: pace.interval,
        startTime: now,
        endTime,
        dailyGoals: pace.goals,
        nextGoalExpiration,
      });
    }
    try {
      await saveInOrder(async () => {
        if (checkIn.kind === "idea") {
          // The same save as the classic app idea page.
          const idea = String(
            choice?.idea ?? localStorage.getItem("userBuild") ?? "",
          ).trim();
          if (idea) {
            await updateDoc(doc(database, "users", npub), { userBuild: idea });
            localStorage.setItem("userBuild", idea);
          }
          await setUserOnboardingStep(npub, 3);
        } else if (checkIn.kind === "shift") {
          // The same save as the classic daily-goals page.
          const user = (await getUserData(npub)) || {};
          await updateUserData(
            npub,
            pace.interval,
            user.streak || 0,
            now,
            endTime,
            pace.goals,
            nextGoalExpiration,
            user.dailyProgress || 0,
            user.goalCount || 0,
          );
          await setUserOnboardingStep(npub, 4);
        } else if (checkIn.kind === "radio") {
          await setUserOnboardingStep(npub, 6);
        } else if (checkIn.kind === "fund") {
          await setOnboardingToDone(npub, 5);
        }
      });
    } catch (error) {
      console.error("School setup:", error);
    }
  };

  const {
    isOpen: isKnowledgeLedgerOpen,
    onOpen: onKnowledgeLedgerOpen,
    onClose: onKnowledgeLedgerClose,
  } = useDisclosure();

  const handleAwardModalClose = () => {
    onAwardModalClose();
    onLectureModalOpen();
  };

  const handleContinueLearning = () => {
    setIsAILearningMode(true);
    handleGenerateNewQuestion({ mode: "continuing" });
  };

  const handleExitAILearningMode = () => {
    setIsAILearningMode(false);
    setIsContinuingQuestionRestoring(false);
    setGeneratedQuestion(null);
    resetNewQuestionMessages();
    // Reset to current step's content
    setStep(steps[userLanguage][currentStep]);
    setIsBuildReady(false);
    navigate(`/q/${currentStep}`, { replace: true });
  };

  const handleOpenContinuingQuestion = (entry) => {
    if (!entry?.question || !entry?.questionCount) return;

    triggerHaptic();
    setSearchTerm("");
    setIsAILearningMode(true);
    setIsContinuingQuestionRestoring(false);
    setGeneratedQuestion(entry.question);
    setStep(entry.question);
    setViewedContinuingQuestionCount(entry.questionCount);
    navigate(
      getContinuingQuestionRoute(
        steps[userLanguage]?.length || 0,
        entry.questionCount,
      ),
    );
  };

  const handleLectureModalClose = () => {
    onLectureModalClose();
    if (lectureNextPath) {
      navigate(lectureNextPath);
      if (lectureNextStep !== null) {
        setCurrentStep(lectureNextStep);
      }
      setLectureNextPath(null);
      setLectureNextStep(null);
    }
  };

  const {
    isOpen: isBitcoinModeOpen,
    onOpen: onBitcoinModeOpen,
    onClose: onBitcoinModeClose,
  } = useDisclosure();

  const {
    resetMessages: resetNewQuestionMessages,
    messages: newQuestionMessages,
    submitPrompt: submitNewQuestionMessages,
    loading: isNewQuestionLoading,
  } = useQuestionGenerationGeminiChat();

  const {
    resetMessages: resetSuggestionMessages,
    messages: suggestionMessages,
    submitPrompt: submitSuggestionMessages,
    loading: isSuggestionModelLoading,
  } = useAdaptiveLearningGeminiChat();
  useUpdateBlocker(
    "question-generation",
    isNewQuestionLoading || isSuggestionModelLoading,
    "Question generation in progress",
  );

  useEffect(() => {
    if (!isAILearningMode) {
      setGeneratedQuestion(null);
      resetNewQuestionMessages();
      const stepContent = steps[userLanguage]?.[currentStep];
      if (stepContent) {
        setStep(stepContent);
      }
      setInputValue("");
      setSelectedOption("");
      setSelectedOptions([]);
      setItems([]);
      setModeAnswer(null);
      setIsCorrect(null);
      setFeedback("");
      setGrade("");
      setSimulatedTerminalOutput("");
      if (!schoolOn) setSchoolCheckIn(null);
    }
  }, [currentStep, userLanguage, isAILearningMode, steps, schoolOn]);

  // Fetch user data and manage streaks and timers
  useEffect(() => {
    // alert("running..");
    // const stepContent = steps[userLanguage][currentStep];
    // setStep(stepContent);

    const fetchUserData = async () => {
      const userId = localStorage.getItem("local_npub");
      const userData = (await getUserData(userId)) || {};
      void awardRobotsProgress({
        npub: userId,
        course: userLanguage,
        courseSteps: steps[userLanguage],
      }).catch((error) => console.warn("Achievement restore:", error));

      setIsAdaptiveLearning(userData?.isAdaptiveLearning !== false);
      setStreak(userData.streak || 0);
      const savedStartTime = userData.startTime
        ? new Date(userData.startTime)
        : null;
      const savedEndTime = userData.endTime ? new Date(userData.endTime) : null;
      const savedTimer = Number(userData.timer || 0);
      setStartTime(savedStartTime);
      setEndTime(savedEndTime);
      setInterval(savedTimer);

      setSkipExternalWarning(userData?.skipExternalWarning);

      const savedDailyGoals = userData.dailyGoals ?? 5;
      const savedGoalCount = userData.goalCount ?? 0;
      const savedDailyProgress = userData.dailyProgress ?? 0;

      setDailyGoals(savedDailyGoals);
      setGoalCount(savedGoalCount);
      const currentTime = new Date();
      let newExpiration = new Date(currentTime.getTime() + 86400000);

      if (userData.nextGoalExpiration) {
        newExpiration = new Date(userData.nextGoalExpiration);
        // Advance the expiration in 24-hour increments until it's in the future.
        while (currentTime > newExpiration) {
          newExpiration = new Date(newExpiration.getTime() + 86400000);
        }
        setNextGoalExpiration(newExpiration);
        setDailyProgress(savedDailyProgress);
      } else {
        setNextGoalExpiration(newExpiration);
        setDailyProgress(savedDailyProgress);
      }

      // if (userData.identity) {

      // }

      const hasPersistedTimer =
        userId &&
        savedTimer > 0 &&
        savedStartTime instanceof Date &&
        !Number.isNaN(savedStartTime.getTime()) &&
        savedEndTime instanceof Date &&
        !Number.isNaN(savedEndTime.getTime());
      const savedGoalExpiration = userData?.nextGoalExpiration
        ? new Date(userData.nextGoalExpiration)
        : null;

      if (
        hasPersistedTimer &&
        savedGoalExpiration instanceof Date &&
        !Number.isNaN(savedGoalExpiration.getTime()) &&
        currentTime > savedGoalExpiration
      ) {
        setStreak(0);
        setDailyProgress(0);
        const newEndTime = new Date(currentTime.getTime() + savedTimer * 60000);
        setStartTime(currentTime);
        setEndTime(newEndTime);

        await updateUserData(
          userId,
          savedTimer,
          0,
          currentTime,
          newEndTime,
          savedDailyGoals,
          newExpiration,
          0, // Reset dailyProgress to 0 when cycle is over
          savedGoalCount,
        );
      } else if (hasPersistedTimer) {
        await updateUserData(
          userId,
          savedTimer,
          userData.streak, // keep current streak
          savedStartTime,
          savedEndTime,
          savedDailyGoals,
          newExpiration,
          savedDailyProgress, // use existing progress
          savedGoalCount,
        );
      }

      const connected = await init();
      if (connected) {
        await initWallet();
      }
    };

    fetchUserData();

    const expiryTime = localStorage.getItem("incorrectExpiry");
    if (expiryTime) {
      setIsTimerExpired(false);
      const currentTime = new Date().getTime();
      if (currentTime > parseInt(expiryTime)) {
        // Expiry has passed, reset attempts
        localStorage.removeItem("incorrectExpiry");
        localStorage.setItem("incorrectAttempts", 0);
        setIncorrectAttempts(0);
      }
    }

    // onAwardModalOpen();

    // Restore post-course learning from either its persisted route or the
    // one-time handoff from the award screen.
    const aiLearningModeFlag = localStorage.getItem("aiLearningMode");
    if (startInContinuingMode || aiLearningModeFlag === "true") {
      localStorage.removeItem("aiLearningMode");
      setIsAILearningMode(true);

      setTimeout(() => {
        loadContinuingLearningProfile()
          .then((profile) => {
            const requestedQuestion =
              Number(requestedContinuingQuestionCount) > 0
                ? continuingLearningQuestionsRef.current.find(
                    (entry) =>
                      entry.questionCount ===
                      Number(requestedContinuingQuestionCount),
                  )
                : null;
            const restoredQuestion =
              requestedQuestion?.question || profile.currentQuestion;
            const restoredQuestionCount =
              requestedQuestion?.questionCount || profile.questionCount;

            if (restoredQuestion && restoredQuestionCount > 0) {
              setGeneratedQuestion(restoredQuestion);
              setStep(restoredQuestion);
              setViewedContinuingQuestionCount(restoredQuestionCount);
              setIsContinuingQuestionRestoring(false);
              const restoredRoute = getContinuingQuestionRoute(
                steps[userLanguage]?.length || 0,
                restoredQuestionCount,
              );
              if (window.location.pathname !== restoredRoute) {
                navigate(restoredRoute, { replace: true });
              }
              return;
            }

            handleGenerateNewQuestion({
              mode: "continuing",
              countAsNew: profile.questionCount < 1,
            });
          })
          .catch((error) => {
            console.error(
              "Unable to restore the continuing-learning question",
              error,
            );
            handleGenerateNewQuestion({ mode: "continuing" });
          });
      }, 100);
    }
  }, []);

  useEffect(() => {
    if (isContinuingQuestionRestoring) {
      resetSuggestionMessages();
      setSuggestionMessage("");
      setSuggestionLoading(false);
      return undefined;
    }

    if (isEmpty(generatedQuestion) && isEmpty(newQuestionMessages)) {
      const stepContent = steps[userLanguage][currentStep];
      if (step !== stepContent) {
        setStep(stepContent);
        return;
      }
    }

    resetSuggestionMessages();
    setSuggestionMessage("");

    if (!isAdaptiveLearning || step?.isTerminal) {
      setSuggestionLoading(false);
      return undefined;
    }

    let isCurrentQuestion = true;
    const generateQuestionSupport = async () => {
      setSuggestionLoading(true);
      try {
        await submitSuggestionMessages(
          buildProactiveLearningPrompt({
            step,
            userLanguage,
            programmingLanguage: pickProgrammingLanguage(userLanguage),
          }),
        );
      } catch (error) {
        if (isCurrentQuestion) {
          console.error("Error generating proactive learning support:", error);
          showAlert("warning", translation[userLanguage]["ai.error"]);
        }
      } finally {
        if (isCurrentQuestion) {
          setSuggestionLoading(false);
        }
      }
    };

    generateQuestionSupport();

    return () => {
      isCurrentQuestion = false;
      resetSuggestionMessages();
    };
  }, [
    currentStep,
    step,
    userLanguage,
    isAdaptiveLearning,
    isContinuingQuestionRestoring,
  ]);

  useEffect(() => {
    if (suggestionMessages?.length > 0) {
      try {
        const lastMessage = suggestionMessages[suggestionMessages.length - 1];
        const isLastMessage =
          lastMessage.meta.chunks[lastMessage.meta.chunks.length - 1]?.final;

        if (isLastMessage) {
          setSuggestionMessage(
            relabelProactiveLearningHeading(
              lastMessage.content,
              userLanguage,
              currentStep,
            ),
          ); // Store suggestion
        }
      } catch (error) {
        console.error("Error processing suggestion response:", error);
        showAlert("warning", translation[userLanguage]["ai.error"]);
      }
    }
  }, [suggestionMessages, userLanguage, currentStep]);

  useEffect(() => {
    if (!suggestionMessage) return;
    let isCurrentGlow = true;
    soundManager.resume();
    soundManager.play("pattern");
    setShowLearnSparkles(!prefersReducedMotion);
    learnButtonControls.stop();
    learnButtonControls.set({
      outlineColor: "rgba(0, 0, 0, 0)",
      boxShadow: "0 0 0 0 rgba(0, 0, 0, 0)",
      scale: 1,
    });
    learnButtonControls
      .start({
        outlineColor: prefersReducedMotion
          ? ["rgba(0, 0, 0, 0)", learnButtonGlowColor, "rgba(0, 0, 0, 0)"]
          : [
              "rgba(0, 0, 0, 0)",
              learnButtonGlowColor,
              learnButtonGlowColor,
              learnButtonGlowColor,
              "rgba(0, 0, 0, 0)",
            ],
        boxShadow: prefersReducedMotion
          ? [
              "0 0 0 0 rgba(0, 0, 0, 0)",
              `0 0 0 6px ${learnButtonGlowSoft}, 0 0 30px ${learnButtonGlowSoft}`,
              "0 0 0 0 rgba(0, 0, 0, 0)",
            ]
          : [
              "0 0 0 0 rgba(0, 0, 0, 0)",
              `0 0 0 3px ${learnButtonGlowSoft}, 0 0 20px ${learnButtonGlowSoft}`,
              `0 0 0 7px ${learnButtonGlowSoft}, 0 0 42px ${learnButtonGlowSoft}`,
              `0 0 0 4px ${learnButtonGlowSoft}, 0 0 30px ${learnButtonGlowSoft}`,
              "0 0 0 0 rgba(0, 0, 0, 0)",
            ],
        scale: prefersReducedMotion ? 1 : [1, 1.025, 1.06, 1.035, 1],
        transition: {
          duration: prefersReducedMotion ? 1.1 : 2.8,
          ease: [0.22, 1, 0.36, 1],
          times: prefersReducedMotion ? [0, 0.4, 1] : [0, 0.2, 0.5, 0.76, 1],
        },
      })
      .then(() => {
        if (isCurrentGlow) {
          setShowLearnSparkles(false);
        }
      });

    return () => {
      isCurrentGlow = false;
      setShowLearnSparkles(false);
    };
  }, [suggestionMessage]);

  useEffect(() => {
    if (isCorrect) {
      localStorage.setItem("incorrectAttempts", 0);
      setIncorrectAttempts(0);
      let getRecipient = async () => {
        const userData = await getUserData(localStorage.getItem("local_npub"));

        if (userData?.identity) {
          sendOneSatToNpub(userData?.identity);
        }
        return userData?.identity || "";
      };

      getRecipient();

      if (allowPosts) {
        postNostrContent(
          `${translation[userLanguage]["nostrContent.answeredQuestion.1"]} ${currentStep} ${translation[userLanguage]["nostrContent.answeredQuestion.2"]} ${grade}% ${translation[userLanguage]["nostrContent.answeredQuestion.3"]} https://robotsbuildingeducation.com \n\n${stripInlineCode(step.question?.questionText)} #LearnWithNostr`,
        );
      }
    }
  }, [isCorrect]);

  const calculateBalance = () => {
    // walletBalance is now tracked as a number in the store
    const totalBalance = typeof walletBalance === "number" ? walletBalance : 0;
    if (totalBalance < 0) return 0;

    return Math.min((totalBalance / 100) * 100, 100);
  };

  // Calculate progress within the current chapter
  const calculateProgress = () => {
    const stepList = steps[userLanguage];
    const current = stepList[currentStep];
    if (!current) return 0;

    const group = current.group;
    const groupIndices = stepList
      .map((s, idx) => (s.group === group ? idx : null))
      .filter((idx) => idx !== null);
    const groupLength = groupIndices.length;
    if (groupLength <= 1) return 0;

    const indexInGroup = groupIndices.indexOf(currentStep);
    let result = (indexInGroup / (groupLength - 1)) * 100;
    if (result < 0) return 0;
    return result;
  };

  const [animatedProgress, setAnimatedProgress] = useState(calculateProgress());
  const previousProgressRef = useRef(calculateProgress());
  const progressControls = useAnimation();

  useEffect(() => {
    const newProgress = calculateProgress();
    const controls = animate(previousProgressRef.current, newProgress, {
      duration: 0.8,
      ease: "easeInOut",
      onUpdate: (v) => setAnimatedProgress(v),
    });
    previousProgressRef.current = newProgress;
    return () => controls.stop();
  }, [currentStep]);

  useEffect(() => {
    progressControls.start({
      scale: [1, 1.025, 1],
      boxShadow: [
        "0.5px 0.5px 1px 0px rgba(0,0,0,0.75)",
        "0 0 8px rgba(255,215,0,0.8)",
        "0.5px 0.5px 1px 0px rgba(0,0,0,0.75)",
      ],
      transition: { duration: 0.6 },
    });
  }, [currentStep, progressControls]);

  // Handle input change
  const handleInputChange = (value, resetter = null) => {
    setInputValue(value);
    if (resetter) {
      resetter();
    }
  };

  const feedbackRef = useRef(null);

  // The check itself failed (no connection, or a reply we can't read), so the
  // answer is neither right nor wrong. Let the learner send it again.
  const reportCheckFailed = () => {
    setIsSending(false);
    showAlert("warning", translation[userLanguage]["ai.checkFailed"]);
    setTimeout(hideAlert, 4000);
  };

  const submitQuestionGradingPrompt = (messages, ...options) => {
    if (!isAILearningMode) {
      return submitGradingPrompt(messages, ...options).catch(reportCheckFailed);
    }

    const summaryInstruction = `

CONTINUING-LEARNING SUMMARY UPDATE:
The learner's current rolling summary is:
${continuingLearningStateRef.current.summary}

In addition to the grading fields already requested, return updatedLearningSummary as a string containing the complete replacement summary after this attempt. Keep it under 1800 characters and in ${
      userLanguage.includes("en") ? "English" : "Spanish"
    }. Preserve the learner's completed-course foundation and unresolved weaknesses. Reflect improvement without declaring mastery from one answer. Mention only useful skills, difficulty, and recent practice; never include the learner's raw answer, the hidden correct answer, JSON, or a question-by-question transcript.`;
    const enhancedMessages = messages.map((message, index) =>
      index === messages.length - 1
        ? { ...message, content: `${message.content}${summaryInstruction}` }
        : message,
    );

    return submitGradingPrompt(enhancedMessages, ...options).catch(
      reportCheckFailed,
    );
  };

  // Handle answer submission
  const dismissIncorrectFeedback = useCallback(() => {
    setIsCorrect(null);
    setFeedback("");
    setGrade("");
  }, []);

  const handleAnswerClick = async () => {
    if (isSending || isCorrect || !canCheck) return;
    if (step?.isConversationReview) {
      soundManager?.resume?.();
      soundManager?.play?.("correct");
      localStorage.setItem("incorrectAttempts", 0);
      setIncorrectAttempts(0);
      setCelebrationMessage(getRandomCelebrationMessage(userLanguage));

      const nextStep = currentStep + 1;
      const shouldGoToSubscription =
        currentStep === tutorialEndIndex && !subscriptionAuthorized;
      const isFinalStep = currentStep >= steps[userLanguage].length - 1;
      const nextPath = shouldGoToSubscription
        ? "/subscription"
        : isFinalStep
          ? "/award"
          : currentStep === 2
            ? "/q/3"
            : currentStep <= 4
              ? `/onboarding/${currentStep + 2}`
              : `/q/${currentStep + 1}`;

      setLectureNextPath(nextPath);
      setLectureNextStep(nextStep);

      setIsSending(false);
      setIsCorrect(null);
      setFeedback("");
      setGrade("");

      const npub = localStorage.getItem("local_npub");
      if (npub) {
        getUserData(npub)
          .then((userData) => {
            if (userData?.identity) {
              sendOneSatToNpub(userData.identity);
            }
          })
          .catch((err) => console.error("Error sending sat", err));
      }

      if (allowPosts) {
        postNostrContent(
          `${translation[userLanguage]["nostrContent.answeredQuestion.1"]} ${currentStep} ${translation[userLanguage]["nostrContent.answeredQuestion.2"]} 100% ${translation[userLanguage]["nostrContent.answeredQuestion.3"]} https://robotsbuildingeducation.com \n\n${stripInlineCode(step.question?.questionText)} #LearnWithNostr`,
        );
      }

      if (!isAILearningMode) {
        void awardRobotsProgress({
          npub: localStorage.getItem("local_npub"),
          course: userLanguage,
          courseSteps: steps[userLanguage],
          events: [
            { metric: "course_steps", id: `${userLanguage}:${currentStep}` },
            studyDayEvent(),
          ],
        }).catch((error) => console.warn("Course achievement:", error));
      }

      useConversationReviewStore?.getState?.()?.resetReviewState?.();
      onLectureModalOpen();
      return;
    }

    // Retrieve the current count from localStorage
    // let ansrctrl = parseInt(localStorage.getItem("ansrctrl") || "0", 10);

    // // Check if the user has already generated 3 questions
    // if (ansrctrl >= 10) {
    //   // Silently skip the function
    //   return;
    // }

    // // Increment the counter and store it back in localStorage
    // ansrctrl += 1;
    // localStorage.setItem("ansrctrl", ansrctrl);

    resetGradingMessages();
    setFeedback("");
    setGrade("");
    setIsSending(true);
    setResetVoiceState(true);
    setStopListening(true);

    // Generated Parsons questions may render the source before initialization.
    const answer =
      step.isParsonsProblem && !Array.isArray(draft)
        ? step.question?.lines || []
        : draft;

    if (questDevice) {
      // A correct answer lights the lamp at once. Puzzles with a precise
      // diagnosis (which wire, which step) explain a miss on the device;
      // other misses go to the tutor below for an explanation.
      const questCorrect = checkQuestAnswer(step, answer);
      if (questCorrect || QUEST_LOCAL_MISS.has(getQuestionType(step))) {
        setResetVoiceState(false);
        applyGrade({
          isCorrect: questCorrect,
          feedback: questFeedback(step, answer, es, questCorrect),
          grade: questCorrect ? "100" : "0",
        });
        return;
      }
    }
    if (localChoice) {
      setResetVoiceState(false);
      applyGrade(activityGrade(step, draft, es));
      return;
    }
    if (isNewQuestionType(step)) {
      await submitQuestionGradingPrompt(
        [
          {
            content: buildObjectiveGradingPrompt(step, answer, userLanguage),
            role: "user",
          },
        ],
        false,
        true,
      );
    } else if (step.isSelectOrder) {
      await submitQuestionGradingPrompt(
        [
          {
            content: `The user is answering the following question "${
              step.question.questionText
            }". The answer to the question is an array [${step.question.answer}]
          and the user provided the following answer array [${answer}] - this array is the source of truth that must be followed. Is this answer correct? Determine by comparing the two arrays rather than observing your opinion over the correctness of an answer. Return the response using a json interface like { isCorrect: boolean, feedback: string, grade: string  }. Do not include the answer or solution in your feedback but suggest or direct the user in the right direction.  Your feedback will include a grade ranging from 0-100 based on the quality of the answer -  however if the answer is correct just reward a 100. The user is speaking ${
            userLanguage === "es" ? "spanish" : "english"
          }.`,
            role: "user",
          },
        ],
        false,
        true,
      );
    } else if (step.isMultipleChoice || step.isCodeCompletion) {
      // console.log("ANSWER", answer);
      // console.log("    step.question.answer", step.question.answer);
      await submitQuestionGradingPrompt([
        {
          content: buildObjectiveGradingPrompt(step, answer, userLanguage),
          role: "user",
        },
      ]);
    } else if (step.isPromptWriting) {
      // we delegate most grading to the component, but you could:
      await submitQuestionGradingPrompt([
        {
          role: "user",
          content: `
        The user’s prompt: "${inputValue}"
        Requirement: "${step.question.questionText}"
        Grade this prompt’s clarity and completeness. 
        Return JSON { isCorrect: bool, feedback: string }.
      `,
        },
      ]);
    } else if (step.isSingleLineText) {
      await submitQuestionGradingPrompt(
        [
          {
            content: `The user is answering the following question "${
              step.question.questionText
            }".${questionCodeNote(step)} The answer to the question is defined as ${
              step.question.answer
            } and the user submitted the following answer: ${answer}. Is this answer correct or logically equivalent? Determine by comparing the defined answer and the submitted answer. Return the response using a json interface like { isCorrect: boolean, feedback: string, grade: string }. Do not include the answer or solution in your feedback but suggest or direct the user in the right direction. Your feedback will include a grade ranging from 0-100 based on the quality of the answer  -  however if the answer is correct just reward a 100. The user is speaking ${
              userLanguage === "es" ? "spanish" : "english"
            }.`,
            role: "user",
          },
        ],
        false,
        true,
      );
    } else if (step.isMultipleAnswerChoice) {
      await submitQuestionGradingPrompt(
        [
          {
            content: `The user is answering the following question "${
              step.question.questionText
            }".${questionCodeNote(step)} The answer to the question is defined as ${JSON.stringify(
              step.question.answer,
            )} and the user submitted the following answer array ${JSON.stringify(
              answer,
            )}. Is this answer correct? Determine by loosely comparing the defined answer and the submitted answer, they must be equivalent in array size and included value  s, but the selected order does NOT matter, so if the correct answer is [x,y,z], then [z,x,y] is also a valid answer. Return the response using a json interface like { isCorrect: boolean, feedback: string, grade: string }. Do not include the answer or solution in your feedback but suggest or direct the user in the right direction. Your feedback will include a grade ranging from 0-100 based on the quality of the answer  -  however if isCorrect is true just reward a 100. The user is speaking ${
              userLanguage === "es" ? "spanish" : "english"
            }.`,
            role: "user",
          },
        ],
        false,
        true,
      );
    } else if (step.isText) {
      await submitQuestionGradingPrompt(
        [
          {
            content: `The user is answering the following question "${
              step.question.questionText
            }" with the following answer "${answer}".${questionCodeNote(step)} Is this answer correct? Return the response using a json interface like { isCorrect: boolean, feedback: string, grade: string, comprehensive: boolean }. Do not include the answer or solution in your feedback but suggest or direct the user in the right direction. Do not be super opinionated - if the user essentially got the answer right then just accept it. If it appears the user provided or attempted depth of understanding, provide a score of 100. Your feedback will include a grade ranging from 0-100 based on the quality of the answer  - however award a grade of 100 if comprehensive boolean is true. If the answer is correct but lazy, award a grade of less than an 80 but higher than a 50 . The user is speaking ${
              userLanguage === "es" ? "spanish" : "english"
            }.`,
            role: "user",
          },
        ],
        false,
        true,
      );
    } else if (step.isTerminal) {
      await submitQuestionGradingPrompt([
        {
          content: `The user is answering the following question "${
            step.question.questionText
          }" with the following terminal command "${answer}".${questionCodeNote(step)} Is this answer correct? Return the response using a json interface like { isCorrect: boolean, feedback: string, grade: string, terminalOutput: string }. In terminalOutput, provide 1-4 lines of realistic terminal output/logs produced by running this command in bash (e.g. build logs, deploy status, git confirmation, or command output). The user is speaking ${
            userLanguage === "es" ? "spanish" : "english"
          }.`,
          role: "user",
        },
      ]);
    } else {
      await submitQuestionGradingPrompt(
        [
          {
            content: `The user is answering the following question "${
              step.question.questionText
            }" with the following answer "${answer}".${questionCodeNote(step)} Is this answer correct? Return the response using a json interface like { isCorrect: boolean,  feedback: string, grade: string, comprehensive: boolean }. Do not include the answer or solution in your feedback but suggest or direct the user in the right direction, also dont be super opinionated - if the user essentially got the answer right then just accept it. Your feedback will include a grade ranging from 0-100 based on the quality of the answer  - however if the answer is correct, provide a grade of 100. The user is speaking ${
              userLanguage === "es" ? "spanish" : "english"
            }.`,
            role: "user",
          },
        ],
        false,
        true,
      );
    }

    if (isCorrect) {
      setInputValue("");
      setSelectedOption(""); // Reset the selected option after submission
    } else {
    }

    setResetVoiceState(false);
  };

  const validateMultipleChoiceAnswers = (selectedOptions, correctAnswers) => {
    // // Check if selected options are the same as correct answers
    // if (selectedOptions.length !== correctAnswers.length) {
    //   return false;
    // }
    // let areChoicesCorrect = selectedOptions.every((option) =>
    //   correctAnswers.includes(option)
    // );
    // setIsCorrect(areChoicesCorrect);
    // if (areChoicesCorrect) {
    //   setFeedback("Correct! Well done.");
    // } else {
    //   setFeedback("Incorrect. Try again.");
    // }
  };

  const resetAttempts = () => {
    localStorage.removeItem("incorrectAttempts");
    localStorage.removeItem("incorrectExpiry");
    setIncorrectAttempts(0);
  };

  // Counts a correct answer toward the streak and the daily goal at once, so
  // the next answer builds on it even while this one is still being saved.
  const countCorrectAnswer = () => {
    const currentTime = new Date();
    let newStreak = streak;

    if (currentTime <= new Date(endTime)) {
      newStreak += 1; // Increment streak if within time
    } else {
      newStreak = 1; // Reset streak if not within time
    }

    const newEndTime = new Date(currentTime.getTime() + interval * 60000);
    setStartTime(currentTime);
    setEndTime(newEndTime);
    setStreak(newStreak);

    const dailyGoalTarget = dailyGoals ?? 5;
    let newDailyProgress = dailyProgress + 1;
    let newNextGoalExpiration = nextGoalExpiration;
    if (newDailyProgress > dailyGoalTarget) {
      // newDailyProgress = 0;
      newDailyProgress = newDailyProgress - 1;
      // newNextGoalExpiration = new Date(currentTime.getTime() + 86400000);
      // setNextGoalExpiration(newNextGoalExpiration);
    }
    setDailyProgress(newDailyProgress);

    // await updateUserGoalCount(userId);

    let gc = goalCount;

    if (dailyProgress + 1 === dailyGoalTarget) {
      gc = gc + 1;
    }

    setGoalCount(gc);

    return {
      currentTime,
      newStreak,
      newEndTime,
      dailyGoalTarget,
      newNextGoalExpiration,
      newDailyProgress,
      gc,
    };
  };

  // Store correct answers in the database
  const storeCorrectAnswer = async (step, feedback, counted) => {
    const {
      currentTime,
      newStreak,
      newEndTime,
      dailyGoalTarget,
      newNextGoalExpiration,
      newDailyProgress,
      gc,
    } = counted;
    const userId = localStorage.getItem("local_npub");
    const answerRef = collection(database, `users/${userId}/answers`);
    await addDoc(answerRef, {
      title: step.title,
      description: step.description,
      step: currentStep,
      question: step.question.questionText,
      feedback: feedback,
      timestamp: currentTime,
    });

    await updateUserData(
      userId,
      interval,
      newStreak,
      currentTime,
      newEndTime,
      dailyGoalTarget,
      newNextGoalExpiration,
      newDailyProgress,
      gc,
    );

    try {
      const userDocRef = doc(database, "users", userId);
      const userSnapshot = await getDoc(userDocRef);
      if (userSnapshot.exists()) {
        const userData = userSnapshot.data() || {};
        const answeredIds = Array.isArray(userData.answeredStepIds)
          ? userData.answeredStepIds
          : [];
        const hasRecordedStep = answeredIds.includes(currentStep);
        const updates = {};
        const nowIso = currentTime.toISOString();
        const localDay = [
          currentTime.getFullYear(),
          String(currentTime.getMonth() + 1).padStart(2, "0"),
          String(currentTime.getDate()).padStart(2, "0"),
        ].join("-");
        updates.teamDailyGoalDate = localDay;
        updates.teamDailyGoalCompleted =
          userData.teamDailyGoalDate === localDay
            ? Number(userData.teamDailyGoalCompleted || 0) + 1
            : 1;

        if (!hasRecordedStep) {
          updates.answeredStepIds = arrayUnion(currentStep);
          updates.answeredStepsCount = increment(1);
          updates[`answeredSteps.${currentStep}`] = {
            completedAt: nowIso,
            title: step.title || "",
          };
        }

        if (!userData.promotionStartTime || !userData.promotionDeadline) {
          const promotionStart = currentTime.toISOString();
          const promotionDeadline = new Date(
            currentTime.getTime() + 30 * 24 * 60 * 60 * 1000,
          ).toISOString();
          updates.promotionStartTime = promotionStart;
          updates.promotionDeadline = promotionDeadline;
          updates.promotionGoalMet = false;
          updates.promotionCompletionTime = null;
        }

        if (!userData.promotionVerificationCode) {
          updates.promotionVerificationCode = generatePromotionCode();
        }

        const totalQuestions = steps[userLanguage]?.length || 0;
        const answeredCount =
          userData.answeredStepsCount ??
          (Array.isArray(userData.answeredStepIds)
            ? userData.answeredStepIds.length
            : 0);
        const prospectiveCount = hasRecordedStep
          ? answeredCount
          : answeredCount + 1;

        if (
          !hasRecordedStep &&
          totalQuestions > 0 &&
          prospectiveCount >= totalQuestions
        ) {
          updates.promotionCompletionTime = nowIso;
          const deadlineSource = userData.promotionDeadline
            ? new Date(userData.promotionDeadline)
            : updates.promotionDeadline
              ? new Date(updates.promotionDeadline)
              : null;
          if (deadlineSource) {
            updates.promotionGoalMet = currentTime <= deadlineSource;
          } else {
            updates.promotionGoalMet = true;
          }
        }

        if (Object.keys(updates).length > 0) {
          await updateDoc(userDocRef, updates);
        }

        // Publish the team snapshot when progress is saved, even if the Teams
        // panel is closed. The Teams view's listener remains a fallback for
        // initial sync and profile name changes.
        const savedSnapshot = await getDoc(userDocRef);
        if (savedSnapshot.exists()) {
          publishCourseProgress(
            userId,
            makeCourseProgressSnapshot(savedSnapshot.data()),
          ).catch((error) =>
            console.error("Failed to publish team course progress", error),
          );
        }
      }
    } catch (error) {
      console.error("Failed to record answered question metadata", error);
    }
  };

  // Missions and tutor-graded answers share progress, goals and feedback.
  const applyGrade = (jsonResponse) => {
    // Before the render: the school starts its build in the same update, and
    // the sound must not wait for it.
    if (jsonResponse.isCorrect === true) soundManager.play("correct");
    else if (jsonResponse.isCorrect === false) soundManager.play("incorrect");
    setIsCorrect(jsonResponse.isCorrect);
    setCelebrationMessage(getRandomCelebrationMessage(userLanguage));

    setFeedback(jsonResponse.feedback);
    if (jsonResponse.terminalOutput) {
      setSimulatedTerminalOutput(jsonResponse.terminalOutput);
    }
    setIsSending(false); // <— only now clear it

    if (
      isAILearningMode &&
      typeof jsonResponse.updatedLearningSummary === "string"
    ) {
      const normalizedSummary = normalizeContinuingLearningSummary(
        jsonResponse.updatedLearningSummary,
        userLanguage,
      );
      const nextProfile = {
        ...continuingLearningStateRef.current,
        summary: normalizedSummary,
      };
      continuingLearningStateRef.current = nextProfile;
      setContinuingLearningState(nextProfile);
      saveContinuingLearningState(
        localStorage.getItem("local_npub"),
        userLanguage,
        { summary: normalizedSummary },
      ).catch((error) =>
        console.error("Unable to save continuing-learning summary", error),
      );
    }

    if (jsonResponse.isCorrect) {
      const events = jsonResponse.isCorrect === true ? [studyDayEvent()] : [];
      events.push(
        ...correctQuestionEvents({
          course: userLanguage,
          question: step.question,
          isCorrect: jsonResponse.isCorrect,
          isPostCourse: isAILearningMode,
          stepIndex: Number(currentStep),
          questionNumber: viewedContinuingQuestionCount,
        }),
      );
      if (
        jsonResponse.isCorrect === true &&
        (dailyGoals ?? 5) > 0 &&
        dailyProgress < (dailyGoals ?? 5) &&
        dailyProgress + 1 >= (dailyGoals ?? 5)
      ) {
        events.push({ metric: "daily_goals", id: localDayKey() });
      }
      void awardRobotsProgress({
        npub: localStorage.getItem("local_npub"),
        course: userLanguage,
        courseSteps: steps[userLanguage],
        events,
      }).catch((error) => console.warn("Graded achievement:", error));
      setGrade(jsonResponse.grade);
      const dailyGoalTarget = dailyGoals ?? 5;
      const completesDailyGoal =
        dailyGoalTarget > 0 &&
        dailyProgress < dailyGoalTarget &&
        dailyProgress + 1 >= dailyGoalTarget;

      if (completesDailyGoal && !hasShownDailyGoalCelebrationRef.current) {
        hasShownDailyGoalCelebrationRef.current = true;
        setDailyGoalCelebration({
          dailyGoals: dailyGoalTarget,
          completedGoalCount: goalCount + 1,
        });
        onDailyGoalCelebrationOpen();
      }
    } else {
      const newAttempts = incorrectAttempts + 1;
      setIncorrectAttempts(newAttempts);
      localStorage.setItem("incorrectAttempts", newAttempts);

      if (newAttempts >= 5) {
        // Set expiration time 15 minutes ahead
        setIsTimerExpired(false);
        const expiryTime = new Date().getTime() + 15 * 60 * 1000;
        localStorage.setItem("incorrectExpiry", expiryTime);
      }
    }
  };

  // Stream messages and handle feedback
  useEffect(() => {
    if (gradingMessages?.length > 0) {
      try {
        const lastMessage = gradingMessages[gradingMessages.length - 1];

        const isLastMessage =
          lastMessage.meta.chunks[lastMessage.meta.chunks.length - 1]?.final;
        // console.log("last message", lastMessage);
        // if (!lastMessage.meta.loading) {

        if (isLastMessage) {
          // console.log("LAST MESSAGE", lastMessage);
          const jsonResponse =
            JSON?.parse(lastMessage?.content) || lastMessage.conent;
          // const jsonResponse = newQuestionMessages;
          // console.log("JSONxyz", jsonResponse);
          applyGrade(jsonResponse);
        }
      } catch {
        reportCheckFailed();
      }
    }
  }, [gradingMessages]);

  // Reset state for a new step
  useEffect(() => {
    nextQuestionPressLockRef.current = false;
    setClassic(false);
    // Code-writing questions open on their function signature, like the
    // fix-the-bug and refactoring editors do.
    setInputValue(
      step.isCode &&
        !step.isTerminal &&
        typeof step.question?.starterCode === "string"
        ? step.question.starterCode
        : "",
    );
    setSelectedOption("");
    setSelectedOptions([]);
    setItems(
      step.isSelectOrder ? scrambleArray(step.question?.options || []) : [],
    );
    setModeAnswer(
      step.isParsonsProblem
        ? scrambleArray(step.question?.lines || [])
        : typeof step.question?.starterCode === "string"
          ? step.question.starterCode
          : null,
    );

    setSuggestionMessage("");
    setFeedback("");
    setFeedback("");
    resetEducationalMessages();
    setEducationalContent([]);
    setIsCorrect(null);
    resetGradingMessages();
    // A check still running for the last question is dropped, not waited for.
    setIsSending(false);
    hasShownDailyGoalCelebrationRef.current = false;
  }, [step]);

  // The record the cloud transition shows once the current question counts.
  // The school skips the transition, so its answer report shows it instead.
  const buildProgressStats = () => {
    const completedStepLoot = loot[currentStep] || {
      monetaryValue: loot.at(-1)?.monetaryValue || 0,
      en: "",
      es: "",
    };
    const salaryVal = completedStepLoot.monetaryValue || 0;
    const salaryProgress = (salaryVal / 120000) * 100;
    const totalSteps = steps[userLanguage].length;
    const stepProgress = ((currentStep + 1) / totalSteps) * 100;
    const balanceProgress = calculateBalance();
    const salaryText = completedStepLoot[userLanguage] || "";
    const dailyGoalTarget = dailyGoals ?? 5;
    const updatedDailyProgress = Math.min(dailyProgress + 1, dailyGoalTarget);
    const dailyGoalPercent = Math.min(
      (updatedDailyProgress / dailyGoalTarget) * 100,
      100,
    );

    return {
      salary: salaryVal,
      salaryProgress,
      stepProgress,
      balanceProgress,
      dailyGoalProgress: dailyGoalPercent,
      dailyProgress: updatedDailyProgress,
      dailyGoals: dailyGoalTarget,
      dailyGoalLabel: translation[userLanguage]["dailyGoal"],
      detail: salaryText,
    };
  };

  // Navigate to the next step
  const handleNextClick = async () => {
    // Saving stays behind the lesson: nothing on screen waits for it.
    const runAfterTransitionPaint = (task) => {
      const runTask = () => {
        Promise.resolve(task()).catch((error) => {
          console.error("Failed to persist question completion", error);
        });
      };

      if (typeof window !== "undefined") {
        window.requestAnimationFrame(() => {
          window.setTimeout(runTask, 0);
        });
      } else {
        runTask();
      }
    };
    const buildTransitionStats = () => ({
      ...buildProgressStats(),
      message: celebrationMessage || getRandomCelebrationMessage(userLanguage),
    });

    const hostname = window.location.hostname;
    const isValidHost =
      hostname === "embedded-sunset.app" ||
      hostname === "robotsbuildingeducation.com";
    const recordQuestionCompletion = () => {
      if (!isValidHost) return;

      logEvent(analytics, "handleNextClick", {
        action: "completed_question",
      });
      incrementQuestionsAnswered().catch((error) => {
        console.error("Failed to increment question count", error);
      });
    };
    const clearQuestionState = () => {
      localStorage.removeItem("lrnctrl");
      localStorage.removeItem("knwldctrl");
      localStorage.removeItem("gnrtctrl");
      localStorage.removeItem("ansrctrl");

      setGeneratedQuestion([]);
      resetNewQuestionMessages();
      resetSuggestionMessages();
      resetEducationalMessages();
      setEducationalContent([]);
      setSimulatedTerminalOutput("");
    };
    // const username = localStorage.getItem("displayName").toLowerCase() || '';
    // const bannedNames = [
    //   "data",
    //   "test",
    //   "hi",
    //   "txt",
    //   "testing",
    //   "text",
    //   "hii",
    //   "xx",
    //   "xy",
    //   "tst",
    //   "tester",
    //   "testing",
    //   "ok",
    // ];

    // console.log("currentStep...", currentStep);
    // console.log("fSTEPS", steps);
    if (!isAILearningMode) {
      void awardRobotsProgress({
        npub: localStorage.getItem("local_npub"),
        course: userLanguage,
        courseSteps: steps[userLanguage],
        events: [
          { metric: "course_steps", id: `${userLanguage}:${currentStep}` },
          studyDayEvent(),
        ],
      }).catch((error) => console.warn("Course achievement:", error));
    }

    const nextStep = currentStep + 1;
    const npub = localStorage.getItem("local_npub");
    if (currentStep === tutorialEndIndex) onTutorialFinished?.();
    const shouldGoToSubscription =
      currentStep === tutorialEndIndex && !subscriptionAuthorized;
    const isFinalStep = currentStep >= steps[userLanguage].length - 1;
    const nextPath = shouldGoToSubscription
      ? "/subscription"
      : isFinalStep
        ? "/award"
        : currentStep === 2
          ? "/q/3"
          : currentStep <= 4
            ? `/onboarding/${currentStep + 2}`
            : `/q/${currentStep + 1}`;

    if (currentStep === 0) {
      clearQuestionState();
      setCurrentStep(nextStep);
      navigate(schoolSetupPath(`/onboarding/${currentStep + 2}`));

      runAfterTransitionPaint(async () => {
        recordQuestionCompletion();
        await saveInOrder(() => incrementUserStep(npub, currentStep));
      });
      return;
    }

    if (step.isConversationReview) {
      setLectureNextPath(nextPath);
      setLectureNextStep(nextStep);
    }

    const nextTransitionStats = buildTransitionStats();
    // In the school the camera travels to the next job instead.
    const willShowTransition = !quest && isNextTransitionDue(currentStep);
    if (willShowTransition) {
      showImmediateTransitionShell();
    } else {
      clearQuestionState();
    }
    navigateWithTransition(
      schoolSetupPath(nextPath),
      nextStep,
      nextTransitionStats,
      currentStep,
      quest,
    );

    runAfterTransitionPaint(async () => {
      recordQuestionCompletion();
      if (willShowTransition) {
        clearQuestionState();
      }

      if (shouldGoToSubscription) {
        await saveInOrder(() => incrementToSubscription(npub, currentStep));
        return;
      }

      if (isFinalStep) {
        await saveInOrder(() => incrementToFinalAward(npub));
        await getContinuingLearningState(npub, userLanguage);
        return;
      }

      const counted = countCorrectAnswer();
      await saveInOrder(async () => {
        await incrementUserStep(npub, currentStep);

        if (currentStep === 2) {
          await setUserOnboardingStep(npub, 5);
        }

        await storeCorrectAnswer(step, feedback, counted);
      });
    });
  };

  const handleNextQuestionButtonPress = (event, beforeNext) => {
    if (event?.type === "pointerdown" && event.pointerType === "mouse") {
      return;
    }

    event?.preventDefault?.();

    if (isActionBarTourActive) {
      return;
    }

    if (nextQuestionPressLockRef.current) {
      return;
    }

    nextQuestionPressLockRef.current = true;
    const willShowTransition =
      !quest && currentStep !== 0 && isNextTransitionDue(currentStep);
    if (willShowTransition) {
      showImmediateTransitionShell();
    }

    const runNext = () => {
      Promise.resolve(handleNextClick()).finally(() => {
        if (typeof window !== "undefined") {
          window.setTimeout(() => {
            nextQuestionPressLockRef.current = false;
          }, 900);
        } else {
          nextQuestionPressLockRef.current = false;
        }
      });
    };

    // Yield to the browser so the immediate transition shell can paint
    // before React starts re-rendering the (large) App tree. Without this
    // yield, the main thread stays busy and mobile devices see a 1-2s
    // delay where nothing visible changes between the tap and the cloud
    // transition mount.
    if (typeof window !== "undefined" && willShowTransition) {
      window.requestAnimationFrame(() => {
        window.setTimeout(runNext, 0);
      });
    } else {
      runNext();
    }

    beforeNext?.();
  };

  // Navigate back to the previous step
  const handleBackClick = () => {
    if (currentStep === 1) {
      navigate(`/`);
    } else {
      navigate(`/q/${currentStep - 1}`);
    }
  };

  // const {
  //   resetMessages: resetEducationalMessages,
  //   messages: educationalMessages,
  //   submitPrompt: submitEducationalPrompt,
  // } = useChatCompletion({
  //   response_format: { type: "json_object" },
  // });

  const {
    resetMessages: resetEducationalMessages,
    messages: educationalMessages,
    submitPrompt: submitEducationalPrompt,
    loading,
  } = useSimpleGeminiChat();

  const [educationalContent, setEducationalContent] = useState([]);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const actionBarPressRef = useRef({ key: "", at: 0 });

  const handleLearnClick = () => {
    runImmediateSurfaceUpdate(() => {
      useSurfaceModalStore.getState().openLearnModal({
        step,
        userLanguage,
      });
    });
  };

  // useEffect(() => {
  //   if (educationalMessages?.length > 0) {
  //     try {
  //       const lastMessage = educationalMessages[educationalMessages.length - 1];
  //       const isLastMessage =
  //         lastMessage.meta.chunks[lastMessage.meta.chunks.length - 1]?.final;

  //       if (!lastMessage.meta.loading) {
  //         // if (isLastMessage) {
  //         const jsonResponse = JSON.parse(lastMessage.content);
  //         if (Array.isArray(jsonResponse.output)) {
  //           setEducationalContent(jsonResponse.output);
  //         } else {
  //           setEducationalContent([]);
  //         }
  //       } else {
  //         setEducationalContent([]);
  //       }
  //     } catch (error) {
  //       resetEducationalMessages();
  //       onClose();

  //       showAlert("warning", translation[userLanguage]["ai.error"]);
  //       const delay = (ms) =>
  //         new Promise((resolve) => setTimeout(resolve, 4000));
  //       delay().then(() => {
  //         hideAlert();
  //       });
  //     }
  //   }
  // }, [educationalMessages]);

  // const fetchGoogleAI = async () => {
  //   console.log("running google");
  //   // Provide a prompt that contains text
  //   // const prompt = "Write a story about a magic backpack.";

  //   let newModel = model;

  //   // Define the JSON schema for structured output
  //   const jsonSchema = Schema.object({
  //     properties: {
  //       input: Schema.string(),
  //       output: Schema.array({
  //         items: Schema.object({
  //           properties: {
  //             code: Schema.string(),
  //             explanation: Schema.string(),
  //           },
  //         }),
  //       }),
  //     },
  //   });

  //   // Set the proper generation config with responseSchema
  //   newModel.generationConfig = {
  //     responseMimeType: "application/json",
  //     responseSchema: jsonSchema,
  //   };
  //   const prompt = `Generate educational ${pickProgrammingLanguage(userLanguage)} material about ${JSON.stringify(
  //     step
  //   )} with code examples and explanations. Make it enriching and create a useful flow where the ideas build off of each other to encourage challenge and learning. The JSON format should be { "input": "${JSON.stringify(
  //     step
  //   )}", output: [{ "code": "code_example", "explanation": "explanation" }] }. Additionally the code should consider line breaks and formatting because it will be formatted after completion. Lastly the user is speaking in ${
  //     (userLanguage === "en" || userLanguage === 'py-en') ? "english" : "spanish"
  //   }`;

  //   // To stream generated text output, call generateContentStream with the text input
  //   const result = await newModel.generateContentStream(prompt);
  //   console.log("result", result);

  //   for await (const chunk of result.stream) {
  //     const chunkText = chunk.text();
  //     console.log(chunkText);
  //     // setFireScholarshipResponse((prevText) => prevText + chunkText);
  //   }

  //   console.log("aggregated response: ", await result.response);
  // };
  const getColorScheme = (group) => {
    const colorMap = {
      tutorial: "yellow",
      1: "yellow",
      2: "yellow",
      3: "yellow",
      4: "yellow",
      5: "yellow",
      6: "yellow",
    };

    // Default to a medium shade if group doesn't match any key
    // console.log("colorMap", colorMap[group]);
    return colorMap[group] || "pink.500";
  };
  const lightenColor = (color, percent) => {
    // Remove the '#' character if it's there
    const hex = color.replace(/^#/, "");

    // Convert hex to RGB
    let r = parseInt(hex.substring(0, 2), 16);
    let g = parseInt(hex.substring(2, 4), 16);
    let b = parseInt(hex.substring(4, 6), 16);

    // Calculate the new color, increasing brightness
    r = Math.min(255, Math.floor(r + (255 - r) * percent));
    g = Math.min(255, Math.floor(g + (255 - g) * percent));
    b = Math.min(255, Math.floor(b + (255 - b) * percent));

    // Convert back to hex and return
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  };

  const getBackgroundScheme = (group) => {
    const colorMap = {
      tutorial: "#808080", // Gray
      1: "#ff69b4", // Pink
      2: "#800080", // pink
      3: "#00ffff", // Cyan
      4: "#0000ff", // Blue
      5: "#008080", // Teal
      6: "#008000", // Green
    };

    const color = colorMap[group] || "#800080"; // Fallback to pink
    return lightenColor(color, 0.9); // Lighten by 50%
  };
  //ff69b4 pink
  const getBorderColor = (group) => {
    const colorMap = {
      introduction: "#808080", // Gray
      tutorial: "#efg321", // Gray
      1: "#0000ff", // Pink
      2: "#800080", // Purple
      3: "#f7bc78", // Gold
      4: "#000000", // Blue
      5: "#ffffff", // Teal
      6: "#ffffff", // Green
    };

    return colorMap[group] || "#800080"; // Fallback to pink
  };

  let emailText = emailStep;
  if (emailText) {
    if (emailText?.question?.answer) {
      delete emailText.question.answer;
    }
  }
  // console.log("emailtext", emailText);

  const [generatedQuestion, setGeneratedQuestion] = useState(null); // For holding the new generated question
  const displayedQuestionNumber =
    isAILearningMode && !isEmpty(generatedQuestion)
      ? Math.max(0, steps[userLanguage].length - 1) +
        Math.max(
          1,
          Number(viewedContinuingQuestionCount) ||
            Number(continuingLearningState.questionCount) ||
            0,
        )
      : currentStep;

  useEffect(() => {
    try {
      if (newQuestionMessages?.length > 0) {
        const lastMessage = newQuestionMessages[newQuestionMessages.length - 1];
        const isLastMessage =
          lastMessage.meta.chunks[lastMessage.meta.chunks.length - 1]?.final;

        if (isLastMessage) {
          const jsonResponse = JSON.parse(lastMessage.content);
          const expectedType = pendingGeneratedQuestionTypeRef.current;
          const normalizedQuestion = normalizeGeneratedQuestionContent(
            {
              ...jsonResponse,
              group: jsonResponse.group || step?.group || "5",
              description:
                typeof jsonResponse.description === "string"
                  ? jsonResponse.description
                  : "",
            },
            expectedType,
          );

          if (
            !expectedType ||
            !validateGeneratedQuestion(normalizedQuestion, expectedType)
          ) {
            throw new Error(
              `Generated question did not match the ${expectedType || "requested"} interface`,
            );
          }

          setGeneratedQuestion(normalizedQuestion);
          setStep(normalizedQuestion);
          setIsContinuingQuestionRestoring(false);

          if (pendingGenerationModeRef.current === "continuing") {
            const previousProfile = continuingLearningStateRef.current;
            const previousQuestionCount =
              Number(previousProfile.questionCount) || 0;
            const questionCount = pendingGenerationCountsAsNewRef.current
              ? previousQuestionCount + 1
              : Math.max(1, previousQuestionCount);
            const nextProfile = {
              ...previousProfile,
              questionCount,
              lastQuestionType: expectedType,
              currentQuestion: normalizedQuestion,
            };
            continuingLearningStateRef.current = nextProfile;
            setContinuingLearningState(nextProfile);
            setViewedContinuingQuestionCount(questionCount);
            const historyEntry = {
              id: String(questionCount),
              questionCount,
              title: normalizedQuestion.title || "Generated practice",
              questionType: expectedType,
              question: normalizedQuestion,
            };
            const nextQuestions = [
              ...continuingLearningQuestionsRef.current.filter(
                (entry) => entry.questionCount !== questionCount,
              ),
              historyEntry,
            ].sort((a, b) => a.questionCount - b.questionCount);
            continuingLearningQuestionsRef.current = nextQuestions;
            setContinuingLearningQuestions(nextQuestions);
            const nextQuestionRoute = getContinuingQuestionRoute(
              steps[userLanguage]?.length || 0,
              nextProfile.questionCount,
            );
            const userId = localStorage.getItem("local_npub");
            Promise.all([
              saveContinuingLearningState(userId, userLanguage, {
                questionCount: nextProfile.questionCount,
                lastQuestionType: expectedType,
                currentQuestion: normalizedQuestion,
              }),
              saveContinuingLearningQuestion(userId, userLanguage, {
                questionCount,
                questionType: expectedType,
                question: normalizedQuestion,
              }),
            ])
              .then(() => navigate(nextQuestionRoute, { replace: true }))
              .catch((error) =>
                console.error(
                  "Unable to save continuing-learning generation state",
                  error,
                ),
              );
          }

          pendingGeneratedQuestionTypeRef.current = null;
          pendingGenerationCountsAsNewRef.current = true;
          resetNewQuestionMessages();
        }
      }
    } catch (error) {
      console.log("error", error);
      console.log("error", { error });
      pendingGeneratedQuestionTypeRef.current = null;
      pendingGenerationCountsAsNewRef.current = true;
      setIsContinuingQuestionRestoring(false);
      setGeneratedQuestion(null);
      resetNewQuestionMessages();

      showAlert("warning", translation[userLanguage]["ai.error"]);
      const delay = (ms) => new Promise((resolve) => setTimeout(resolve, 4000));
      delay().then(() => {
        hideAlert();
      });
    }
  }, [newQuestionMessages]);

  const handleGenerateNewQuestion = async ({
    mode,
    countAsNew = true,
  } = {}) => {
    const generationMode =
      mode === "continuing" || isAILearningMode
        ? "continuing"
        : "reinforcement";
    soundManager.resume();
    soundManager.play("submitAction");
    // Retrieve the current count from localStorage
    let gnrtctrl = parseInt(localStorage.getItem("gnrtctrl") || "0", 10);

    // Check if the user has already generated 3 questions
    // if (gnrtctrl >= 10) {
    //   // Silently skip the function
    //   return;
    // }

    // Increment the counter and store it back in localStorage
    gnrtctrl += 1;
    localStorage.setItem("gnrtctrl", gnrtctrl);
    setGeneratedQuestion([]);
    resetNewQuestionMessages();
    try {
      const currentType = getQuestionType(step);
      const profile =
        generationMode === "continuing"
          ? await loadContinuingLearningProfile()
          : continuingLearningStateRef.current;
      const targetType = chooseQuestionGenerationType({
        currentType:
          generationMode === "continuing"
            ? profile.lastQuestionType || currentType
            : currentType,
        questionCount:
          generationMode === "continuing" ? profile.questionCount : gnrtctrl,
        seed: generationMode === "continuing" ? 0 : currentStep,
      });
      const targetInterface =
        getQuestionGenerationInterface(targetType) ||
        tutorial_interface.find(
          (candidate) => getQuestionType(candidate) === targetType,
        );

      if (!targetInterface) {
        throw new Error(`No generation interface found for ${targetType}`);
      }

      pendingGeneratedQuestionTypeRef.current = targetType;
      pendingGenerationModeRef.current = generationMode;
      pendingGenerationCountsAsNewRef.current = countAsNew;

      const prompt = buildQuestionGenerationPrompt({
        step,
        targetType,
        targetInterface,
        userLanguage,
        programmingLanguage: pickProgrammingLanguage(userLanguage),
        generationMode,
        profile,
      });

      await submitNewQuestionMessages(prompt);
    } catch (error) {
      console.error("Error generating new question:", error);
      pendingGeneratedQuestionTypeRef.current = null;
      pendingGenerationCountsAsNewRef.current = true;
      setIsContinuingQuestionRestoring(false);
      setGeneratedQuestion(null);
      resetNewQuestionMessages();
      showAlert("warning", translation[userLanguage]["ai.error"]);
    }
  };

  const handleTimerExpire = () => {
    localStorage.removeItem("incorrectAttempts");
    localStorage.removeItem("incorrectExpiry");
    setIncorrectAttempts(0);
    setIsTimerExpired(true); // Update state or perform any action
  };

  const handleModalCheck = (functionCall) => {
    // const storedPasscode = localStorage.getItem("features_passcode");
    // if (storedPasscode !== import.meta.env.VITE_PATREON_FEATURES_PASSCODE) {
    //   openPasscodeModal();
    // } else {
    functionCall();
    // }
  };
  const actionBarButtonProps = {
    "data-instant-surface-trigger": "true",
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    variant: "solid",
    bgGradient: actionBarButtonBg,
    border: actionBarButtonBorder,
    color: actionBarButtonColor,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    touchAction: "manipulation",
    // Snap transform instantly so the press feels tactile; transition only
    // the slower color/shadow changes. `transition: all` was animating the
    // _active translateY over 200ms, which on iOS reads as a mushy delay
    // before anything happens. iOS Safari also takes a perf hit from `all`
    // because it tracks every changing property for compositing.
    transition: "background 0.15s ease-out, box-shadow 0.15s ease-out",
    boxShadow: actionBarButtonShadow,
    _hover: {
      bgGradient: actionBarButtonHoverBg,
      transform: "translateY(-4px)",
      boxShadow: actionBarShadow,
    },
    _active: {
      bgGradient: actionBarButtonActiveBg,
      transform: "translateY(-1px)",
    },
  };

  const patreonButtonShadow = (() => {
    const accent = getBoxShadow(step.group);
    return typeof accent === "string" && accent.includes("px")
      ? `${accent}, ${actionBarShadow}`
      : actionBarShadow;
  })();

  const playActionBarSound = (id) => {
    soundManager.resume();
    const soundMap = {
      bitcoin: "next",
      selfPaced: "colorSwitch",
      theme: "colorSwitch",
      learn: "next",
      social: "next",
      helper: "submit",
      studyGuide: "next",
      patreon: "submitAction",
    };
    const soundName = soundMap[id] || "next";
    soundManager.play(soundName);
  };

  const openSurfaceModal = (type, payload, soundId = type) => {
    runImmediateSurfaceUpdate(() => {
      useSurfaceModalStore.getState().openActionModal(type, payload);
    });
    runAfterNextPaint(() => {
      triggerHaptic();
      playActionBarSound(soundId);
    });
  };

  const renderActionBarTour = (trigger) => trigger;

  function toggleClassic() {
    setClassic(!classic);
    setModeAnswer(null);
    if (step.isSelectOrder) setItems(scrambleArray(step.question.options));
    dismissIncorrectFeedback();
  }

  return (
    <VStack
      spacing={4}
      width="100%"
      px={4}
      pt={showChapterReview ? 0 : 3}
      pb={isCorrect !== null ? "320px" : { base: 40, md: 44 }}
      minH="100dvh"
      justifyContent={showChapterReview ? "center" : "flex-start"}
      boxSizing="border-box"
      bg="transparent"
    >
      <DailyGoalCelebrationModal
        isOpen={isDailyGoalCelebrationOpen}
        onClose={onDailyGoalCelebrationClose}
        userLanguage={userLanguage}
        dailyGoals={dailyGoalCelebration.dailyGoals}
        completedGoalCount={dailyGoalCelebration.completedGoalCount}
      />

      {isEmpty(generatedQuestion) &&
      (isContinuingQuestionRestoring ||
        isNewQuestionLoading ||
        newQuestionMessages.length > 0) ? (
        <Box
          width="100%"
          minH="calc(100dvh - 160px)"
          display="flex"
          alignItems="center"
          justifyContent="center"
          px={{ base: 2, md: 6 }}
        >
          <Box width="100%" maxW="460px" color="appText">
            <VoiceOrbLoader label={translation[userLanguage]["analyzer"]} />
          </Box>
        </Box>
      ) : showChapterReview && chapterReviewNodes.length > 0 && !quest ? (
        <ChapterReview
          nodes={chapterReviewNodes}
          text={chapterReviewText}
          onStart={dismissChapterReview}
          showStartButton={false}
        />
      ) : (
        <>
          {!quest && (
            <div
              style={{
                zoom: 0.8,
                width: "100%",
                maxWidth: "750px",
                textAlign: "left",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <Box
                fontSize="xl"
                fontWeight="bold"
                textAlign={step.isStudyGuide ? "center" : null}
              >
                <HStack>
                  {currentStep === 0 ? null : (
                    <IconButton
                      width="18px"
                      height="24px"
                      background="pink.100"
                      opacity="0.75"
                      color="pink.600"
                      icon={<RiRecycleLine padding="3px" fontSize="16px" />}
                      mr={2}
                      mt="-0.5"
                      boxShadow="0.5px 0.5px 1px 0px rgba(0,0,0,0.75)"
                      onMouseDown={() => {
                        triggerHaptic();
                        handleModalCheck(handleGenerateNewQuestion);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          triggerHaptic();
                          handleModalCheck(handleGenerateNewQuestion);
                        }
                      }}
                    />
                  )}
                  {/* <IconButton
                    width="12px"
                    height="18px"
                    boxShadow="0px 0px 0.25px 0.5px #ececec"
                    background="pink.100"
                    opacity="0.75"
                    color="pink.600"
                    icon={<RepeatIcon padding="4px" fontSize="18px" />}
                    mr={2}
                    mt="-2"
                    onMouseDown={() =>
                      handleModalCheck(handleGenerateNewQuestion)
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        handleModalCheck(handleGenerateNewQuestion);
                      }
                    }}
                  />{" "} */}
                  {/* {currentStep > 0 ? currentStep + "." : null} {step.title} */}
                  <HStack spacing={2} alignItems="center">
                    {/* dropdown for jumping between questions */}

                    {currentStep > 0 && (
                      <Menu
                        onOpen={() => {
                          setTimeout(() => {
                            if (activeQuestionMenuItemRef.current) {
                              activeQuestionMenuItemRef.current.scrollIntoView({
                                block: "center",
                                inline: "nearest",
                                behavior: "instant",
                              });
                            }
                          }, 0);
                        }}
                      >
                        <MenuButton
                          as={Button}
                          variant="link"
                          size="lg"
                          rightIcon={<ChevronDownIcon marginLeft="-18px" />}
                          colorScheme="pink"
                          opacity="0.75"
                          _hover={{ textDecoration: "none", opacity: 1 }}
                          mr={1}
                        >
                          {displayedQuestionNumber}
                        </MenuButton>
                        <MenuList
                          maxH="450px"
                          overflowY="auto"
                          minW="auto"
                          maxWidth="90vw"
                          whiteSpace="normal"
                          marginLeft="48px"
                          p={2}
                        >
                          {isAILearningMode && (
                            <>
                              <MenuItem
                                onClick={() => {
                                  triggerHaptic();
                                  handleExitAILearningMode();
                                }}
                                fontWeight="bold"
                                color="pink.600"
                                icon={<RiBookOpenLine />}
                              >
                                {translation[userLanguage]?.[
                                  "button.returnToCourse"
                                ] || "Return to Course"}
                              </MenuItem>
                              <MenuItem
                                onClick={() => {
                                  triggerHaptic();
                                  handleGenerateNewQuestion({
                                    mode: "continuing",
                                  });
                                }}
                                icon={<RiAiGenerate />}
                              >
                                {translation[userLanguage]?.[
                                  "button.generateNewQuestion"
                                ] || "Generate New Question"}
                              </MenuItem>
                              <Divider my={2} />
                            </>
                          )}
                          <Input
                            placeholder={translation[userLanguage]["search..."]}
                            size="sm"
                            mb={2}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                          />
                          {steps[userLanguage]
                            .map((s, idx) => ({ s, idx }))
                            .filter(({ s, idx }) => {
                              const term = searchTerm.toLowerCase();
                              return (
                                String(idx).includes(term) ||
                                s.title.toLowerCase().includes(term)
                              );
                            })
                            .map(({ s, idx }) => {
                              const disabled =
                                idx > tutorialEndIndex &&
                                !subscriptionAuthorized;
                              const label = `${idx > 0 ? idx + ". " : ""}${s.title}`;
                              const isCurrent =
                                !isAILearningMode && idx === currentStep;

                              return disabled ? (
                                <Tooltip
                                  key={idx}
                                  label={
                                    translation[userLanguage][
                                      "completeTutorialFirst"
                                    ]
                                  }
                                  placement="bottom"
                                  hasArrow
                                >
                                  <Box w="100%">
                                    <MenuItem isDisabled whiteSpace="normal">
                                      {label}
                                    </MenuItem>
                                  </Box>
                                </Tooltip>
                              ) : (
                                <MenuItem
                                  key={idx}
                                  ref={
                                    isCurrent
                                      ? activeQuestionMenuItemRef
                                      : undefined
                                  }
                                  bg={isCurrent ? "appSurfaceMuted" : undefined}
                                  fontWeight={isCurrent ? "bold" : "normal"}
                                  color={isCurrent ? "pink.600" : undefined}
                                  onClick={() => {
                                    setSearchTerm("");
                                    if (isAILearningMode) {
                                      handleExitAILearningMode();
                                    } else {
                                      setGeneratedQuestion(null);
                                      resetNewQuestionMessages();
                                    }
                                    navigate(`/q/${idx}`);
                                  }}
                                  whiteSpace="normal"
                                >
                                  {label}
                                </MenuItem>
                              );
                            })}
                          {continuingLearningQuestions.length > 0 && (
                            <Divider my={2} />
                          )}
                          {continuingLearningQuestions
                            .filter((entry) => {
                              const absoluteQuestionNumber =
                                Math.max(0, steps[userLanguage].length - 1) +
                                entry.questionCount;
                              const term = searchTerm.toLowerCase();
                              return (
                                String(absoluteQuestionNumber).includes(term) ||
                                String(entry.title || "")
                                  .toLowerCase()
                                  .includes(term)
                              );
                            })
                            .map((entry) => {
                              const absoluteQuestionNumber =
                                Math.max(0, steps[userLanguage].length - 1) +
                                entry.questionCount;
                              const isCurrentContinuing =
                                isAILearningMode &&
                                viewedContinuingQuestionCount ===
                                  entry.questionCount;
                              return (
                                <MenuItem
                                  key={`continuing-${entry.questionCount}`}
                                  ref={
                                    isCurrentContinuing
                                      ? activeQuestionMenuItemRef
                                      : undefined
                                  }
                                  onClick={() =>
                                    handleOpenContinuingQuestion(entry)
                                  }
                                  bg={
                                    isCurrentContinuing
                                      ? "appSurfaceMuted"
                                      : undefined
                                  }
                                  fontWeight={
                                    isCurrentContinuing ? "bold" : "normal"
                                  }
                                  color={
                                    isCurrentContinuing ? "pink.600" : undefined
                                  }
                                  whiteSpace="normal"
                                >
                                  {`${absoluteQuestionNumber}. ${entry.title}`}
                                </MenuItem>
                              );
                            })}
                        </MenuList>
                      </Menu>
                    )}

                    {/* the question title */}
                    <Text
                      fontSize={{ base: "2xl", sm: "3xl", md: "4xl" }}
                      fontWeight="bold"
                      overflowWrap="anywhere"
                      sx={{
                        "@media (min-width: 390px) and (max-width: 479px)": {
                          fontSize: "var(--chakra-fontSizes-3xl)",
                        },
                      }}
                    >
                      {step.title}
                    </Text>
                  </HStack>
                </HStack>
              </Box>

              {step.question && !quest && !step.isStudyGuide && (
                <Text
                  width="100%"
                  maxWidth={step.isStudyGuide ? 600 : 600}
                  fontSize={{ base: "lg", sm: "xl", md: "2xl" }}
                  sx={{
                    "@media (min-width: 390px) and (max-width: 479px)": {
                      fontSize: "var(--chakra-fontSizes-xl)",
                    },
                  }}
                  color="appText"
                  textAlign={"left"}
                >
                  <QuestionText text={step.question.questionText} />
                </Text>
              )}
              {step.question?.code && !quest && !isNewQuestionType(step) && (
                <Box width="100%" maxWidth="600px" mt={4}>
                  <CodePanel code={step.question.code} />
                </Box>
              )}
              {Boolean(
                !quest &&
                (step.showPreview || step.question?.showPreview) &&
                !isNewQuestionType(step) &&
                (step.question?.previewCode || step.question?.starterCode),
              ) && (
                <PlayExample
                  key={step.title}
                  es={es}
                  code={step.question.previewCode || step.question.starterCode}
                />
              )}
            </div>
          )}

          <SchoolStage
            enabled={quest}
            step={step}
            steps={gameSteps[userLanguage]}
            stepsEn={gameSteps.en}
            answer={draft}
            stepIndex={schoolIndex >= 0 ? schoolIndex : currentStep}
            language={userLanguage}
            value={questValue}
            onChange={setQuestValue}
            renderTypedInput={renderTypedInput}
            isCorrect={isCorrect}
            isSending={isSending}
            onToggleClassic={toggleSchool}
            cloud={{
              state:
                !isAdaptiveLearning || step?.isTerminal
                  ? "off"
                  : suggestionMessage
                    ? "ready"
                    : suggestionLoading ||
                        isSuggestionModelLoading ||
                        suggestionMessages.length > 0
                      ? "thinking"
                      : "idle",
              notes: suggestionMessage ? (
                <Markdown
                  components={ChakraUIRenderer(newTheme)}
                  children={suggestionMessage}
                />
              ) : null,
              text: suggestionMessage || "",
              onAsk: () => handleModalCheck(handleLearnClick),
            }}
            intro={{
              show: showChapterReview && chapterReviewNodes.length > 0,
              onStart: dismissChapterReview,
              cta: chapterReviewText.cta,
            }}
            checkIn={
              schoolCheckIn && schoolCheckIn.at === schoolIndex
                ? {
                    kind: schoolCheckIn.kind,
                    radio: schoolRadio,
                    onRadio: async () => {
                      setSchoolRadio("asking");
                      setSchoolRadio(
                        await enableReminders(
                          localStorage.getItem("local_npub"),
                        ).catch(() => "blocked"),
                      );
                    },
                    onFund: () =>
                      openSurfaceModal("bitcoin", { userLanguage }, "bitcoin"),
                    onDone: (choice) =>
                      finishSchoolCheckIn(schoolCheckIn, choice),
                    ideaGen:
                      schoolCheckIn.kind === "idea"
                        ? {
                            loading: schoolIdeaLoading,
                            error: schoolIdeaError,
                            code: schoolIdeaMessages[0]?.content || "",
                            onBuild: handleSchoolIdeaBuild,
                          }
                        : null,
                  }
                : null
            }
            onStoryAction={setSchoolStory}
            onShotChange={setSchoolShot}
            onJump={(index) => {
              setGeneratedQuestion(null);
              resetNewQuestionMessages();
              navigate(`/q/${index}`);
            }}
            canJump={(index) =>
              index > 0 &&
              !(index > tutorialEndIndex && !subscriptionAuthorized)
            }
            onLookAction={setSchoolLook}
            example={
              (step.showPreview || step.question?.showPreview) &&
              (questDevice || !isNewQuestionType(step)) &&
              (step.question?.previewCode || step.question?.starterCode) ? (
                <PlayExample
                  key={step.title}
                  es={es}
                  code={step.question.previewCode || step.question.starterCode}
                />
              ) : null
            }
          >
            {step.isStudyGuide && (
              <VStack width="100%" align="center" spacing={4} my={2}>
                <Text textAlign="center">
                  <QuestionText text={step.question.questionText} />
                </Text>
                {!quest && (
                  <Text
                    fontSize="sm"
                    color="appTextMuted"
                    textAlign="center"
                    maxW="480px"
                  >
                    {es
                      ? "Elige tu respuesta, pulsa Comprobar y luego Siguiente pregunta. Tú decides cuándo avanzar."
                      : "Choose your answer, press Check answer, then Next question. You set the pace."}
                  </Text>
                )}
                <Button
                  boxShadow="0.5px 0.5px 1px 0px rgba(0,0,0,0.75)"
                  {...getInstantSurfacePressProps(
                    actionBarPressRef,
                    "studyGuide",
                    () =>
                      openSurfaceModal(
                        "studyGuide",
                        {
                          content: step.question.metaData,
                          userLanguage,
                        },
                        "studyGuide",
                      ),
                  )}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      openSurfaceModal(
                        "studyGuide",
                        {
                          content: step.question.metaData,
                          userLanguage,
                        },
                        "studyGuide",
                      );
                    }
                  }}
                  variant={"outline"}
                >
                  {translation[userLanguage]["settings.button.studyGuide"]}
                </Button>
              </VStack>
            )}

            {step.isSingleLineText && (
              <VoiceInput
                value={inputValue}
                onChange={setInputValue}
                isCodeEditor={false}
                isTextInput={false}
                isSingleLineText={true}
                resetVoiceState={resetVoiceState}
                useVoice={true}
                stopListening={stopListening}
                setFeedback={setFeedback}
                resetFeedbackMessages={resetGradingMessages}
                step={step}
                userLanguage={userLanguage}
              />
            )}
            {step.isText && (
              <VoiceInput
                value={inputValue}
                onChange={setInputValue}
                isCodeEditor={false}
                isTextInput={true}
                resetVoiceState={resetVoiceState}
                useVoice={true}
                stopListening={stopListening}
                setFeedback={setFeedback}
                resetFeedbackMessages={resetGradingMessages}
                step={step}
                userLanguage={userLanguage}
              />
            )}
            {step.isCodeCompletion && (
              <CodeCompletionQuestion
                step={choiceStep}
                question={choiceStep.question}
                selectedOption={selectedOption}
                setSelectedOption={
                  isCorrect && localChoice ? () => {} : setSelectedOption
                }
              />
            )}
            {Boolean(step.isCode && !step.isTerminal) && (
              <VoiceInput
                value={inputValue}
                onChange={setInputValue}
                isCodeEditor={true}
                resetVoiceState={resetVoiceState}
                useVoice={true}
                stopListening={stopListening}
                setFeedback={setFeedback}
                resetFeedbackMessages={resetGradingMessages}
                step={step}
                userLanguage={userLanguage}
                currentStep={currentStep}
              />
            )}
            {Boolean(step.isTerminal) && (
              <Box
                width="100%"
                justifyContent="center"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <TerminalComponent
                  key={schoolOn ? "school" : "classic"}
                  schoolOn={schoolOn}
                  inputValue={inputValue}
                  setInputValue={setInputValue}
                  isSending={isSending}
                  isTerminal={true}
                  stopListening={stopListening}
                  resetVoiceState={resetVoiceState}
                  setFeedback={setFeedback}
                  resetFeedbackMessages={resetGradingMessages}
                  step={step}
                  userLanguage={userLanguage}
                  handleModalCheck={handleModalCheck}
                  simulatedTerminalOutput={simulatedTerminalOutput}
                />
              </Box>
            )}
            {step.isMultipleChoice && (
              <MultipleChoiceQuestion
                question={choiceStep.question}
                selectedOption={selectedOption}
                setSelectedOption={
                  isCorrect && localChoice ? () => {} : setSelectedOption
                }
              />
            )}
            {step.isMultipleAnswerChoice && (
              <MultipleAnswerQuestion
                question={choiceStep.question}
                selectedOptions={selectedOptions}
                setSelectedOptions={
                  isCorrect && localChoice ? () => {} : setSelectedOptions
                }
              />
            )}
            {step.isSelectOrder && (
              <SelectOrderQuestion
                items={items}
                setItems={setItems}
                step={step}
              />
            )}
            {step.isPromptWriting && (
              <PromptWritingQuestion
                question={step.question}
                onSubmitPrompt={handleAnswerClick}
              />
            )}
            {isNewQuestionType(step) && (
              <QuestionMode
                key={`${currentStep}-${step.title}-${userLanguage}`}
                step={choiceStep}
                value={modeAnswer}
                onChange={isCorrect && localChoice ? () => {} : setModeAnswer}
                userLanguage={userLanguage}
                renderTypedInput={renderTypedInput}
              />
            )}
            {courseStep && !quest && (
              <Button
                size="sm"
                variant="ghost"
                isDisabled={isSending}
                onClick={toggleSchool}
              >
                {es ? "✦ Volver a la escuela" : "✦ Back to the school"}
              </Button>
            )}
            {step.isConversationReview && (
              <Suspense
                fallback={<CloudCanvas isLoader={true} regulateWidth={false} />}
              >
                <ConversationReview
                  key={`${currentStep}-${step?.group || ""}`}
                  question={step.question}
                  userLanguage={userLanguage}
                  steps={steps}
                  step={step}
                  onSubmit={handleAnswerClick}
                  renderTypedInput={renderTypedInput}
                  setFinalConversation={setFinalConversation}
                  finalConversation={finalConversation}
                  handleModalCheck={handleModalCheck}
                  onBuildReady={setIsBuildReady}
                />
              </Suspense>
            )}
          </SchoolStage>
          {/* Adaptive learning is controlled from the settings menu. In the
              school its notes live in the idea cloud instead. */}

          {quest ? null : (suggestionLoading ||
              isSuggestionModelLoading ||
              suggestionMessages.length > 0) &&
            isEmpty(suggestionMessage) &&
            !step?.isTerminal ? (
            <Box p={4} textAlign="center" mt={4}>
              <VoiceOrbLoader
                label={translation[userLanguage]["loading.suggestion"]}
              />
            </Box>
          ) : !isAdaptiveLearning ||
            step.isTerminal ? null : suggestionMessage.length > 0 ? (
            <Box maxWidth="600px" width="100%" pb={12}>
              <Box
                as={motion.div}
                mt={4}
                // mb={{ base: 24, md: 28 }}
                p={4}
                borderRadius="24px"
                borderBottomLeftRadius={"0px"}
                background="appSurface"
                border="1px solid var(--chakra-colors-appBorderStrong)"
                textAlign={"left"}
                width="100%"
                sx={{
                  '& div[class*="language-"]': {
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                  },
                  '& div[class*="language-"]::-webkit-scrollbar': {
                    display: "none",
                  },
                }}
                initial="hidden"
                animate="visible"
                variants={adaptiveSuggestionVariants}
              >
                <Markdown
                  components={ChakraUIRenderer(newTheme)}
                  children={suggestionMessage}
                />
              </Box>
              <Box mt="-4" paddingBottom={6}>
                <RandomCharacter />
              </Box>
            </Box>
          ) : null}

          <Suspense fallback={null}>
            {isLectureModalOpen ? (
              <LectureModal
                userLanguage={userLanguage}
                currentStep={currentStep}
                steps={steps}
                isOpen={isLectureModalOpen}
                onClose={handleLectureModalClose}
                handleNextClick={handleNextClick}
              />
            ) : null}

            {isProgressModalOpen ? (
              <ProgressModal
                isOpen={isProgressModalOpen}
                onClose={onProgressModalClose}
                steps={steps}
                currentStep={currentStep}
                userLanguage={userLanguage}
              />
            ) : null}
          </Suspense>

          {/* newmodal */}
          {/* <ExternalLinkModal
            isOpen={isExternalLinkModalOpen}
            onClose={handleModalClose}
            dontShowAgain={dontShowAgain}
            setDontShowAgain={setDontShowAgain}
            onConfirm={handleModalConfirm}
            translation={translation}
            userLanguage={userLanguage}
          /> */}

          <>
            <Suspense fallback={null}>
              {isAwardModalOpen ? (
                <AwardModal
                  isOpen={isAwardModalOpen}
                  onClose={handleAwardModalClose}
                  // educationalMessages={educationalMessages}
                  // educationalContent={educationalContent}
                  userLanguage={userLanguage}
                  step={step}
                  isCorrect={isCorrect}
                />
              ) : null}
            </Suspense>

            <PasscodeModal userLanguage={userLanguage} />
            {/*
            {isInstallModalOpen ? (
              <InstallAppModal
                userLanguage={userLanguage}
                isOpen={isInstallModalOpen}
                onClose={onInstallModalClose}
              />
            ) : null} */}
          </>
        </>
      )}
      {/* In the school the classic bar stays on screen except in a look
              around the school, with the classic buttons; only its skin changes. */}
      {!isAwardModalOpen &&
        !isLectureModalOpen &&
        !isTransitionActive &&
        !(quest && (schoolShot === "look" || schoolShot === "scene")) && (
          <BottomActionBar
            compactFeedback={!quest && Boolean(localChoice)}
            record={
              quest && isCorrect === true && !showChapterReview
                ? buildProgressStats()
                : null
            }
            answerLabel={
              !quest && courseStep
                ? es
                  ? "Comprobar"
                  : "Check answer"
                : undefined
            }
            submitDisabled={!canCheck || (quest && schoolShot === "arrive")}
            primaryAction={
              quest && schoolStory
                ? schoolStory
                : showChapterReview
                  ? {
                      label: chapterReviewText.cta,
                      onClick: dismissChapterReview,
                    }
                  : null
            }
            currentStep={currentStep}
            step={step}
            steps={steps}
            userLanguage={userLanguage}
            translation={translation}
            isCorrect={showChapterReview ? null : isCorrect}
            feedback={
              showChapterReview
                ? ""
                : quest && isCorrect
                  ? skillSummary(step, es)
                  : feedback
            }
            onDismissIncorrectFeedback={dismissIncorrectFeedback}
            grade={grade}
            incorrectAttempts={incorrectAttempts}
            isSending={
              isSending ||
              (isEmpty(generatedQuestion) &&
                (isContinuingQuestionRestoring ||
                  isNewQuestionLoading ||
                  newQuestionMessages.length > 0))
            }
            isTimerExpired={isTimerExpired}
            handleTimerExpire={handleTimerExpire}
            isAILearningMode={isAILearningMode}
            animatedProgress={animatedProgress}
            chapterMetricLabel={chapterMetricLabel}
            metricTooltips={metricTooltips}
            streak={streak}
            goalCount={goalCount}
            handleAnswerClick={handleAnswerClick}
            handleNextQuestionButtonPress={handleNextQuestionButtonPress}
            handleGenerateNewQuestion={handleGenerateNewQuestion}
            handleLearnClick={handleLearnClick}
            handleModalCheck={handleModalCheck}
            openSurfaceModal={openSurfaceModal}
            showLearnSparkles={showLearnSparkles}
            learnSparkleFloat={learnSparkleFloat}
            learnHaloDrift={learnHaloDrift}
            triggerHaptic={triggerHaptic}
            playActionBarSound={playActionBarSound}
            soundManager={soundManager}
            interval={interval}
            handleSelfPacedSettingsSaved={handleSelfPacedSettingsSaved}
            isActionBarTourActive={isActionBarTourActive}
            renderActionBarTour={renderActionBarTour}
            onSeeSchool={quest ? schoolLook?.onClick : undefined}
          />
        )}
    </VStack>
  );
};

const SPLASH_GRADIENT_COLORS = [
  "#f2dcfa",
  "#f9d4fa",
  "#fca4b3",
  "#fcb7a4",
  "#fcd4a4",
];

const SPLASH_GRADIENT_COLORS_DARK = [
  "#294f7c",
  "#455a93",
  "#69518a",
  "#8c536f",
  "#a56558",
];

const createSeededRandom = (seed) => {
  let state = seed >>> 0;

  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

const SplashScreen = React.memo(({ numPoints = 50 }) => {
  const { colorMode } = useColorMode();
  const isDarkSplash = colorMode === "dark";
  const splashGradientColors = isDarkSplash
    ? SPLASH_GRADIENT_COLORS_DARK
    : SPLASH_GRADIENT_COLORS;
  const initialDims = useRef({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const screenWidth = initialDims.current.width;
  const screenHeight = initialDims.current.height;
  const splashSeed = useMemo(
    () =>
      (Math.round(screenWidth) * 73856093) ^
      (Math.round(screenHeight) * 19349663) ^
      (numPoints * 83492791),
    [numPoints, screenHeight, screenWidth],
  );

  // 1. Generate random seed points across the screen.
  const points = useMemo(() => {
    const random = createSeededRandom(splashSeed);

    return Array.from({ length: numPoints }, () => [
      random() * screenWidth,
      random() * screenHeight,
    ]);
  }, [numPoints, screenHeight, screenWidth, splashSeed]);

  // 2. Create a Delaunay triangulation and corresponding Voronoi diagram.
  const delaunay = useMemo(() => Delaunay.from(points), [points]);
  const voronoi = useMemo(
    () => delaunay.voronoi([0, 0, screenWidth, screenHeight]),
    [delaunay, screenWidth, screenHeight],
  );

  // Calculate screen center for explosion effect.
  const centerX = screenWidth / 2;
  const centerY = screenHeight / 2;

  // 3. Generate fragments from each Voronoi cell.
  const fragments = useMemo(() => {
    return points
      .map((point, i) => {
        const cell = voronoi.cellPolygon(i);
        if (!cell) return null;
        const random = createSeededRandom(splashSeed + i * 2654435761);

        // Calculate the centroid of the cell.
        let cx = 0,
          cy = 0;
        cell.forEach(([x, y]) => {
          cx += x;
          cy += y;
        });
        cx /= cell.length;
        cy /= cell.length;

        // Compute a vector from the screen center to the cell's centroid.
        const dx = cx - centerX;
        const dy = cy - centerY;
        const dist = Math.hypot(dx, dy) || 1; // avoid division by zero

        // Scale the vector for an explosive effect.
        const explosionFactor = random() * 100 + 50; // between 50 and 150 pixels
        const targetX = (dx / dist) * explosionFactor;
        const targetY = (dy / dist) * explosionFactor;

        // Random rotation between -40 and 40 degrees.
        const randomRotation = random() * 80 - 40;
        // Random delay so the pieces shatter at slightly different times.
        const delay = random() * 0.3;

        // Build the polygon points string.
        const pointsString = cell.map(([x, y]) => `${x},${y}`).join(" ");

        return {
          pointsString,
          targetX,
          targetY,
          rotation: randomRotation,
          delay,
        };
      })
      .filter(Boolean);
  }, [points, voronoi, centerX, centerY, splashSeed]);

  // Pre-calculate gradient settings for each fragment.
  const gradients = useMemo(() => {
    return fragments.map((_, i) => {
      const random = createSeededRandom(splashSeed + i * 1103515245 + 17);
      // Cycle through the palette.
      const startColor = splashGradientColors[i % splashGradientColors.length];
      const endColor =
        splashGradientColors[(i + 1) % splashGradientColors.length];
      // Set an initial random angle for the gradient.
      const angle = random() * 360;
      return { startColor, endColor, angle };
    });
  }, [fragments, splashGradientColors, splashSeed]);

  return (
    <motion.svg
      width={screenWidth}
      height={screenHeight}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 1000,
        overflow: "visible",
      }}
    >
      <motion.rect
        width={screenWidth}
        height={screenHeight}
        fill={isDarkSplash ? "#0e1628" : "#fbf7fb"}
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      />
      <defs>
        {gradients.map((grad, i) => (
          <linearGradient
            key={i}
            id={`gradient-${i}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
            gradientTransform={`rotate(${grad.angle} 0.5 0.5)`}
          >
            <stop offset="0%" stopColor={grad.startColor} />
            <stop offset="100%" stopColor={grad.endColor} />
          </linearGradient>
        ))}
      </defs>
      {fragments.map((frag, i) => (
        <motion.polygon
          key={i}
          points={frag.pointsString}
          initial={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
          animate={{
            opacity: 0,
            x: frag.targetX,
            y: frag.targetY,
            rotate: frag.rotation,
          }}
          transition={{
            delay: frag.delay,
            duration: 1.5,
            ease: "easeOut",
          }}
          fill={`url(#gradient-${i})`}
          stroke={
            isDarkSplash ? "rgba(226, 232, 240, 0.5)" : "rgba(0, 0, 0, 0.8)"
          }
          strokeWidth="2"
          style={{
            transformBox: "fill-box",
            transformOrigin: "center",
            willChange: "transform, opacity",
          }}
        />
      ))}
    </motion.svg>
  );
});

const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) => {
  if (!error) return fallback;
  if (typeof error === "string") return error;
  if (error?.error?.message) return error.error.message;
  if (error?.message) return error.message;
  if (error?.code) return error.code;

  try {
    return JSON.stringify(error);
  } catch {
    return fallback;
  }
};

const LandingThemeToggle = ({ colorMode, onToggle, fixed = false }) => {
  const isDark = colorMode === "dark";

  return (
    <IconButton
      type="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      icon={isDark ? <FaSun /> : <FaMoon />}
      onClick={onToggle}
      size="sm"
      minW="36px"
      h="36px"
      borderRadius="12px"
      color="appText"
      bg="appSurface"
      border="1px solid"
      borderColor="appBorder"
      boxShadow={fixed ? "sm" : "none"}
      _hover={{ bg: "appSurfaceMuted" }}
      data-sound-ignore-select="true"
      {...(fixed
        ? {
            position: "fixed",
            top: { base: 3, md: 5 },
            right: { base: 3, md: 5 },
            zIndex: "popover",
          }
        : {})}
    />
  );
};

const Home = ({
  isSignedIn,
  setIsSignedIn,
  userLanguage,
  setUserLanguage,
  generateNostrKeys,
  auth,
  authWithExtension,
  view,
  setView,
  setCurrentStep,
  setIsAdaptiveLearning,
  schoolOn,
  activeSteps,
}) => {
  const steps = activeSteps || getActiveSteps(schoolOn);
  const themeColor = useThemeStore((s) => s.themeColor);
  const [showSplash, setShowSplash] = useState(false);
  // const [view, setView] = useState("buttons");
  const [loadingMessage, setLoadingMessage] = useState(
    "createAccount.isCreating",
  );

  const [errorMessage, setErrorMessage] = useState("");

  const [userName, setUserName] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [keys, setKeys] = useState(null);
  const [isCheckboxChecked, setIsCheckboxChecked] = useState(false);
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isColorSchema, setIColorSchema] = useState(false);
  const socket = "socket";
  const topRef = useRef();
  const { colorMode, setColorMode } = useColorMode();
  const [questionsAnswered, setQuestionsAnswered] = useState(null);
  const [questionCountUnavailable, setQuestionCountUnavailable] =
    useState(false);

  const landingFallbackTranslation = translation.en || {};
  const landingTranslationMap =
    translation[userLanguage] || landingFallbackTranslation;

  const landingLocaleSteps = useMemo(() => {
    if (Array.isArray(steps[userLanguage]) && steps[userLanguage].length) {
      return steps[userLanguage];
    }
    if (Array.isArray(steps.en) && steps.en.length) {
      return steps.en;
    }
    const [firstKey] = Object.keys(steps);
    if (firstKey && Array.isArray(steps[firstKey])) {
      return steps[firstKey];
    }
    return [];
  }, [userLanguage, steps]);

  const landingChapterReviewNodes = useMemo(() => {
    if (!Array.isArray(landingLocaleSteps) || !landingLocaleSteps.length) {
      return [];
    }

    const chapterMap = new Map();

    landingLocaleSteps.forEach((entry, index) => {
      if (!entry || typeof entry !== "object") {
        return;
      }

      const groupValue = entry.group ?? entry.chapter;
      if (!groupValue) {
        return;
      }

      const normalizedGroup = String(groupValue).toLowerCase();
      if (entry.isStudyGuide || normalizedGroup === "introduction") {
        return;
      }

      const questionKind = detectChapterQuestionKind(entry);
      const questionTitle = normalizeChapterTitle(entry.title, index);

      let chapter = chapterMap.get(normalizedGroup);

      if (!chapter) {
        chapter = {
          id: `${normalizedGroup}-${index}`,
          title: questionTitle,
          questionKind,
          chapterLabel: deriveChapterLabel(
            groupValue,
            landingTranslationMap,
            landingFallbackTranslation,
          ),
          groupValue,
          normalizedGroup,
          firstIndex: index,
          questions: [],
        };
        chapterMap.set(normalizedGroup, chapter);
      }

      chapter.questions.push({
        id: `${normalizedGroup}-question-${index}`,
        title: questionTitle,
        questionKind,
        index,
      });

      if (index < chapter.firstIndex) {
        chapter.firstIndex = index;
      }

      if (chapter.questions.length === 1) {
        chapter.title = questionTitle;
        chapter.questionKind = questionKind;
      }
    });

    return Array.from(chapterMap.values())
      .sort((a, b) => a.firstIndex - b.firstIndex)
      .map((chapter, index) => ({
        ...chapter,
        isActive: index === 0,
      }));
  }, [landingFallbackTranslation, landingLocaleSteps, landingTranslationMap]);

  useEffect(() => {
    let isActive = true;

    const handleCountError = (error) => {
      if (!isActive) return;
      setQuestionsAnswered(null);
      setQuestionCountUnavailable(true);
      console.error("Failed to load question count", error);
    };

    // Use the same global listener as the in-course community counter.
    // Firestore handles its own App Check token; a separate readiness gate
    // can prevent this public count from loading in local previews.
    const unsubscribe = subscribeToQuestionsAnswered((total) => {
      if (!isActive) return;
      setQuestionsAnswered(total);
      setQuestionCountUnavailable(false);
    }, handleCountError);

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    topRef.current?.scrollIntoView();
  }, []);

  const navigate = useNavigate();
  const toast = useToast();
  // const { width, height } = useWindow();
  // const { authWithSigner } = useSharedNostr();

  const createLandingAccount = async (accountName) => {
    if (isCreatingAccount || isNsecSecretKey(accountName)) {
      setErrorMessage("");
      return;
    }

    // if (localStorage.getItem(socket)) {
    //   // document.body.innerHTML = "";
    //   return; // Exit the function and prevent further actions
    // }

    // const restrictedRegex = /^test\d*$/i;
    // if (restrictedRegex.test(userName)) {
    //   function dangerousCrashLoop() {
    //     const clips = [];
    //     while (true) {
    //       // Allocate large objects in memory
    //       memoryConsumption.push(new Array(1000000).fill("crash"));

    //       // Perform heavy operations to freeze the browser
    //       for (let i = 0; i < 100000; i++) {
    //         document.body.innerHTML += "Crash the browser ";
    //       }

    //       // Continuously alter the DOM
    //       document.body.style.backgroundColor = `#${Math.floor(Math.random() * 16777215).toString(16)}`;

    //       // Open new windows to strain system resources (uncomment to make it worse)
    //       // window.open("https://chatgpt.com/", "_blank");
    //     }
    //   }

    //   localStorage.setItem(socket, "true");
    //   dangerousCrashLoop(); // Start the recursive function with infinite while loop

    //   document.body.innerHTML = "";

    //   return; // Exit the function and prevent further actions
    // }

    const startTime = Date.now();

    setErrorMessage("");
    setIsCreatingAccount(true);
    if (schoolOn) {
      // The landing page stays up, crew and all, until the account is saved.
      setLoadingMessage("createAccount.isLoading");
      preloadStage3D().catch(() => {});
    } else {
      setShowSplash(true);
      setLoadingMessage("createAccount.isCreating");
    }

    try {
      let accs = parseInt(localStorage.getItem("accs") || "0", 10);

      // Check if the user has already generated 3 questions
      // if (accs >= 10) {
      //   // Silently skip the function
      //   return;
      // }

      // Increment the counter and store it back in localStorage
      accs += 1;
      localStorage.setItem("accs", accs);
      const newKeys = await generateNostrKeys(
        accountName,
        setLoadingMessage,
        translation[userLanguage]["nostrContent.onboardedProfileAbout"],
        translation[userLanguage]["nostrContent.introductionPost"],
      );

      if (!newKeys?.npub) {
        throw new Error(
          "Could not create your account keys. Please try again.",
        );
      }

      setKeys(newKeys);

      localStorage.setItem("displayName", accountName);

      const defaultInterval = 1440;
      const currentTime = new Date();
      const endTime = new Date(currentTime.getTime() + defaultInterval * 60000);

      await ensureAppCheckReady();

      // Create user in Firestore with language and theme preferences.
      const createdUserData = await createUser(
        newKeys.npub,
        accountName,
        userLanguage,
      );
      localStorage.setItem("userLanguage", userLanguage);
      applyUserThemePreferences(createdUserData, setColorMode);
      setIsAdaptiveLearning(createdUserData?.isAdaptiveLearning !== false);
      await updateUserData(
        newKeys.npub,
        defaultInterval, // Set the default interval for the streak
        0, // Initial streak count is 0
        currentTime, // Start time
        endTime,
        5,
        new Date(currentTime.getTime() + 86400000),
        0,
        0, // End time, 48 hours from start time
      );
      markActionBarTourPending(newKeys.npub);
      // console.log("run analytics");
      // logEvent(analytics, "select_content", {
      //   content_type: "button",
      //   item_id: "account_created",
      // });
      // console.log("end analytics");

      if (schoolOn) {
        // Fade to the school's sky; the stage lifts it on its first frame.
        await useSceneVeilStore.getState().cover();
        setIsSignedIn(true);
      } else {
        setIsSignedIn(true);

        const minSplashDuration = 1600; // Keep the shard animation from unmounting mid-shatter.
        const elapsed = Date.now() - startTime;
        if (elapsed < minSplashDuration) {
          await new Promise((resolve) =>
            setTimeout(resolve, minSplashDuration - elapsed),
          );
        }
      }

      navigate(firstSetupPath());
    } catch (error) {
      console.error("Error creating account", error);
      setErrorMessage(
        getErrorMessage(
          error,
          "We couldn't finish creating your account. Please try again.",
        ),
      );
    } finally {
      setIsCreatingAccount(false);
      setShowSplash(false);
    }
  };

  const handleSignIn = async () => {
    setErrorMessage("");
    setIsSigningIn(true);

    try {
      const authResult = await auth(secretKey);

      if (!authResult) {
        setErrorMessage("Please check your Nostr secret key and try again.");
        return;
      }

      const npub = localStorage.getItem("local_npub");

      if (!npub) {
        throw new Error("Sign in did not return a user id. Please try again.");
      }

      await ensureAppCheckReady();
      const { savedUser: existingUserData, name: userName } =
        await nameForSignedInAccount(npub);
      const userData = await createUser(npub, userName, userLanguage);
      localStorage.setItem("displayName", userData.name || userName);
      localStorage.setItem("userLanguage", userLanguage);
      applyUserThemePreferences(userData, setColorMode);
      setIsAdaptiveLearning(userData?.isAdaptiveLearning !== false);

      const defaultInterval = 1440;
      if (
        !existingUserData?.startTime ||
        !existingUserData?.endTime ||
        !existingUserData?.timer
      ) {
        const currentTime = new Date();
        const endTime = new Date(
          currentTime.getTime() + defaultInterval * 60000,
        );

        try {
          await updateUserData(
            npub,
            defaultInterval, // Set the default interval for the streak
            0, // Initial streak count is 0
            currentTime, // Start time
            endTime, // End time, 24 hours from start time
            5, // default dailyGoals
            new Date(currentTime.getTime() + 86400000), // 24-hour expiration
            0, // initial dailyProgress
            0,
          );
        } catch (error) {
          console.log("error creaitn ug x2", error);
        }
      }

      const currentStep = await getUserStep(npub); // Retrieve the current tutorial step

      const onboardingProgress = await getOnboardingStep(npub);

      setIsSignedIn(true);
      setCurrentStep(currentStep);

      if (
        onboardingProgress !== "done" &&
        parseInt(onboardingProgress, 10) <= 6 &&
        parseInt(onboardingProgress, 10) === currentStep + 1
      ) {
        // The school runs all of setup on site, from the first page on.
        navigate(
          readSchoolPreference() && parseInt(onboardingProgress, 10) >= 1
            ? `/q/${currentStep}`
            : `/onboarding/${parseInt(onboardingProgress, 10)}`,
        );
      } else {
        const resumeRoute = await resolveStoredProgressRoute(
          currentStep,
          npub,
          userLanguage,
        );
        if (currentStep === "award" && resumeRoute.startsWith("/q/")) {
          setCurrentStep((steps[userLanguage]?.length || 1) - 1);
        }
        navigate(resumeRoute);
      }
    } catch (error) {
      console.error("Error signing in", error);
      setErrorMessage(
        getErrorMessage(
          error,
          "We couldn't finish signing you in. Please try again.",
        ),
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleNip07SignIn = async () => {
    setErrorMessage("");
    setIsSigningIn(true);

    try {
      const result = await authWithExtension();

      if (!result) {
        setErrorMessage(
          "Nostr extension sign-in was not completed. Please approve the request and try again.",
        );
        return;
      }

      const npub = localStorage.getItem("local_npub");

      if (!npub) {
        throw new Error("Extension sign-in did not return a user id.");
      }

      await ensureAppCheckReady();
      const { savedUser: existingUserData, name: userName } =
        await nameForSignedInAccount(npub);
      const userData = await createUser(npub, userName, userLanguage);
      localStorage.setItem("displayName", userData.name || userName);
      localStorage.setItem("userLanguage", userLanguage);
      applyUserThemePreferences(userData, setColorMode);
      setIsAdaptiveLearning(userData?.isAdaptiveLearning !== false);

      const defaultInterval = 1440;
      if (
        !existingUserData?.startTime ||
        !existingUserData?.endTime ||
        !existingUserData?.timer
      ) {
        const currentTime = new Date();
        const endTime = new Date(
          currentTime.getTime() + defaultInterval * 60000,
        );

        try {
          await updateUserData(
            npub,
            defaultInterval,
            0,
            currentTime,
            endTime,
            5,
            new Date(currentTime.getTime() + 86400000),
            0,
            0,
          );
        } catch (error) {
          console.log("error creating user data", error);
        }
      }

      const currentStep = await getUserStep(npub);

      const onboardingProgress = await getOnboardingStep(npub);

      setIsSignedIn(true);
      setCurrentStep(currentStep);

      if (
        onboardingProgress !== "done" &&
        parseInt(onboardingProgress, 10) <= 6 &&
        parseInt(onboardingProgress, 10) === currentStep + 1
      ) {
        // The school runs all of setup on site, from the first page on.
        navigate(
          readSchoolPreference() && parseInt(onboardingProgress, 10) >= 1
            ? `/q/${currentStep}`
            : `/onboarding/${parseInt(onboardingProgress, 10)}`,
        );
      } else {
        const resumeRoute = await resolveStoredProgressRoute(
          currentStep,
          npub,
          userLanguage,
        );
        if (currentStep === "award" && resumeRoute.startsWith("/q/")) {
          setCurrentStep((steps[userLanguage]?.length || 1) - 1);
        }
        navigate(resumeRoute);
      }
    } catch (error) {
      console.error("Error signing in with extension", error);
      setErrorMessage(
        getErrorMessage(
          error,
          "We couldn't finish signing you in. Please try again.",
        ),
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleCheckboxChange = (event) => {
    setIsCheckboxChecked(event.target.checked);
  };

  const handleLaunchApp = () => {
    if (isCheckboxChecked) {
      // navigate("/q/0");
      // setView("wallet");
      navigate(firstSetupPath());
    }
  };

  const handleActuallyLaunchApp = () => {
    if (isCheckboxChecked) {
      // navigate("/q/0");
      navigate("/q/0");
    }
  };

  useEffect(() => {
    if (view === "buttons" || view === "createAccount") {
      // setIsSignedIn(false);
      const translateValue = localStorage.getItem("userLanguage");
      localStorage.removeItem("local_npub");
      localStorage.removeItem("local_nsec");
      if (translateValue) {
        localStorage.setItem("userLanguage", translateValue);
      }
    }
  }, [view]);

  const handleToggle = async () => {
    soundManager.resume();
    soundManager.play("modeSwitch");
    const newLanguage = userLanguage.includes("en") ? "es" : "en";
    setUserLanguage(newLanguage);

    // Update local storage
    localStorage.setItem("userLanguage", newLanguage);

    // Update Firestore
    const npub = localStorage.getItem("local_npub");
    if (npub) {
      const userDoc = doc(database, "users", npub);
      await updateDoc(userDoc, {
        language: newLanguage,
      });
    }
  };

  const handleLandingThemeToggle = () => {
    const nextColorMode = colorMode === "dark" ? "light" : "dark";
    soundManager.resume();
    soundManager.play("modeSwitch");
    setColorMode(nextColorMode);
    persistThemeMode(nextColorMode);
  };

  const handleCopyKeys = () => {
    const keysToCopy = `${localStorage.getItem("local_nsec")}`;
    navigator.clipboard.writeText(keysToCopy);
    toast({
      title: translation[userLanguage]["toast.title.keysCopied"],
      description: translation[userLanguage]["toast.description.keysCopied"],
      status: "info",
      duration: 1500,
      isClosable: true,
      position: "top",
      render: () => (
        <Box
          color="appToastColor"
          p={3}
          bg="appToastBg"
          borderRadius="md"
          boxShadow="lg"
        >
          <Text fontWeight="bold">
            {translation[userLanguage]["toast.title.keysCopied"]}
          </Text>
          <Text>
            {translation[userLanguage]["toast.description.keysCopied"]}
          </Text>
        </Box>
      ),
    });
  };

  const renderContentBasedOnURL = () => {
    const hostname = window.location.hostname;

    if (hostname === "embedded-sunset.app") {
      return "Sunset";
    } else if (hostname === "robotsbuildingeducation.com") {
      return "Robots Building Education";
    } else {
      return "Robots Building Education"; // Fallback content
    }
  };

  const handleSplashComplete = () => {
    // For example, change view to "signIn" or any other route/state
    navigate(firstSetupPath());
    setShowSplash(false);
  };

  if (showSplash) {
    return <SplashScreen />;
  }

  const onLanding = ["buttons", "createAccount", "signIn"].includes(view);

  return (
    <Suspense fallback={null}>
      <Box
        ref={topRef}
        textAlign="center"
        p={0}
        style={{
          height: "100%",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          // justifyContent: "center",
          paddingTop: onLanding ? (schoolOn ? 0 : 16) : 16,
        }}
      >
        {onLanding ? (
          schoolOn ? (
            <Landing
              brand={renderContentBasedOnURL()}
              userLanguage={userLanguage}
              onLanguageChange={handleToggle}
              colorMode={colorMode}
              onToggleTheme={handleLandingThemeToggle}
              chapters={landingChapterReviewNodes}
              questionsAnswered={questionsAnswered}
              questionCountUnavailable={questionCountUnavailable}
              view={view}
              onViewChange={(nextView) => {
                setErrorMessage("");
                setSecretKey("");
                setView(nextView);
              }}
              userName={userName}
              setUserName={setUserName}
              onCreateAccount={createLandingAccount}
              secretKey={secretKey}
              setSecretKey={setSecretKey}
              onSignIn={handleSignIn}
              onExtensionSignIn={handleNip07SignIn}
              busy={isCreatingAccount || isSigningIn}
              loadingMessage={
                translation[userLanguage][
                  isSigningIn ? "loading" : loadingMessage
                ]
              }
              errorMessage={errorMessage ? getErrorMessage(errorMessage) : ""}
            />
          ) : (
            <ClassicLanding
              brand={renderContentBasedOnURL()}
              themeColor={themeColor}
              userLanguage={userLanguage}
              onLanguageChange={handleToggle}
              colorMode={colorMode}
              onToggleTheme={handleLandingThemeToggle}
              chapters={landingChapterReviewNodes}
              questionsAnswered={questionsAnswered}
              questionCountUnavailable={questionCountUnavailable}
              view={view}
              onViewChange={(nextView) => {
                setErrorMessage("");
                setSecretKey("");
                setView(nextView);
              }}
              userName={userName}
              setUserName={setUserName}
              onCreateAccount={createLandingAccount}
              secretKey={secretKey}
              setSecretKey={setSecretKey}
              onSignIn={handleSignIn}
              onExtensionSignIn={handleNip07SignIn}
              isCreatingAccount={isCreatingAccount}
              isSigningIn={isSigningIn}
              loadingMessage={
                translation[userLanguage][
                  isSigningIn ? "loading" : loadingMessage
                ]
              }
              errorMessage={errorMessage ? getErrorMessage(errorMessage) : ""}
            />
          )
        ) : (
          <LandingThemeToggle
            colorMode={colorMode}
            onToggle={handleLandingThemeToggle}
            fixed
          />
        )}

        {view === "created" && keys && (
          <VStack
            spacing={4}
            height="95vh"
            display="flex"
            flexDirection={"column"}
            justifyContent={"center"}
          >
            {/* <Confetti
            // gravity={0.75}
            numberOfPieces={100}
            recycle={false}
            colors={["#f2dcfa", "#f9d4fa", "#fca4b3", "#fcb7a4", "#fcd4a4"]} // Array of colors matching the logo
          /> */}

            <RiseUpAnimation>
              {/* add text for onboardnig: ['qaonboardingProgress'] */}
              <Box>
                <Text fontSize={"xs"}>
                  {translation[userLanguage]["onboardingProgress"]}
                </Text>
                {/* <Progress
                opacity="0.8"
                border="1px solid #ececec"
                // boxShadow="0px 0px 0.5px 2px #ececec"
                boxShadow="0.5px 0.5px 1px 0px rgba(0,0,0,0.75)"
                value={(0 / 6) * 100}
                size="md"
                colorScheme={"green"}
                width="250px"
                mb={4}
                borderRadius="4px"
                background={"#ececec"}
              /> */}
                <Box width="250px">
                  <WaveBar
                    value={(0 / 6) * 100}
                    start="#bf66ff"
                    end="#7300ff"
                    delay={0}
                    bg="appSurfaceGlass"
                    border="var(--chakra-colors-appBorder)"
                  />
                </Box>
              </Box>
            </RiseUpAnimation>

            <PanRightComponent>
              <Text
                p={4}
                maxWidth="600px"
                width="100%"
                textAlign={"left"}
                // background="orange.100"
                backgroundColor="appSurface"
                style={{
                  // backgroundColor: "#dcecfc",
                  display: "flex",
                  flexDirection: "column",
                }}
                borderRadius="24px"
                borderBottomRightRadius={"0px"}
                boxShadow={"0.5px 0.5px 1px 0px black"}
              >
                <Text>
                  {translation[userLanguage]["createAccount.successMessage"]}
                </Text>{" "}
                <Text fontSize="sm" maxWidth={"300px"}>
                  {translation[userLanguage]["createAccount.awareness"]}
                  {translation[userLanguage]["createAccount.roxLink"]}.
                </Text>
                {/* <Accordion allowToggle>
                <AccordionItem>
                  <AccordionButton p={4}>
                    <Box flex="1" textAlign="left">
                      {translation[userLanguage]["advice"]}
                    </Box>
                    <AccordionIcon />
                  </AccordionButton>
                  <AccordionPanel pb={4}>
                    <Text fontSize="sm" textAlign="left" maxWidth="600px" p={8}>
                      {translation[userLanguage]["advice.content"]}
                    </Text>
                  </AccordionPanel>
                </AccordionItem>
              </Accordion> */}
              </Text>
            </PanRightComponent>
            <div
              style={{
                width: "100%",
                maxWidth: "300px",
                display: "flex",
                justifyContent: "flex-end",
                marginTop: "-36px",
                marginRight: "-16px",
              }}
            >
              {" "}
              <RiseUpAnimation>
                <RandomCharacter />
              </RiseUpAnimation>
            </div>

            <Button
              onMouseDown={handleCopyKeys}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  handleCopyKeys();
                }
              }}
            >
              🔑 {translation[userLanguage]["button.copyKey"]}
            </Button>

            <HStack>
              <Checkbox
                colorScheme="pink"
                direction="row"
                isChecked={isCheckboxChecked}
                onChange={handleCheckboxChange}
                // onMouseDown={handleCheckboxChange}
                style={{ textAlign: "left" }}
                width="95%"
                maxWidth="350px"
              >
                <Text fontSize="sm" fontWeight={"bolder"}>
                  {
                    translation[userLanguage][
                      "createAccount.checkbox.disclaimer"
                    ]
                  }
                </Text>
              </Checkbox>
            </HStack>
            <HStack>
              {/* <Button
              variant="outline"
              onMouseDown={() => setView("buttons")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setView("buttons");
                }
              }}
            >
              {" "}
              {translation[userLanguage]["button.back"]}
            </Button> */}
              <Button
                onMouseDown={handleLaunchApp}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    handleLaunchApp();
                  }
                }}
                isDisabled={!isCheckboxChecked}
                colorScheme="pink"
                backgroundColor="appAccentSoft"
                variant={"outline"}
              >
                {translation[userLanguage]["lastStep.button"]}
              </Button>
            </HStack>
          </VStack>
        )}
        {view === "wallet" && keys && (
          <VStack spacing={4}>
            <PanRightComponent>
              <Text
                p={4}
                maxWidth="400px"
                width="100%"
                textAlign={"left"}
                border="1px solid var(--chakra-colors-appBorderStrong)"
                backgroundColor="appSurface"
                style={{
                  // backgroundColor: "#dcecfc",
                  display: "flex",
                  flexDirection: "column",
                }}
                borderRadius="24px"
                borderBottomRightRadius={"0px"}
              >
                <Text>
                  {translation[userLanguage]["createAccount.lastStepMessage"]}
                </Text>{" "}
                <BitcoinOnboarding
                  userLanguage={userLanguage}
                  from="onboarding"
                />
              </Text>
            </PanRightComponent>
            <div
              style={{
                width: "100%",
                maxWidth: "400px",
                display: "flex",
                justifyContent: "flex-end",
                marginTop: "-36px",
                marginRight: "-16px",
              }}
            >
              {" "}
              <RiseUpAnimation>
                <RandomCharacter />
              </RiseUpAnimation>
            </div>

            <HStack>
              {/* <Button
              variant="outline"
              onMouseDown={() => setView("buttons")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setView("buttons");
                }
              }}
            >
              {" "}
              {translation[userLanguage]["button.back"]}
            </Button> */}
              <Button
                onMouseDown={handleActuallyLaunchApp}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    handleActuallyLaunchApp();
                  }
                }}
                isDisabled={!isCheckboxChecked}
                colorScheme="pink"
                backgroundColor="appAccentSoft"
                variant={"outline"}
              >
                {translation[userLanguage]["createAccount.button.launchApp"]}
              </Button>
            </HStack>
          </VStack>
        )}
      </Box>
    </Suspense>
  );
};

const SUBSCRIPTION_COPY = {
  en: {
    title: "Thanks for trying out my app!",
    subtitle: "Enter the membership passcode to unlock the rest of the app.",
    benefitsHeading: "Becoming a member grants you",
    benefitApps:
      "Full access to this coding platform, the companion language-learning app, and future education apps.",
    benefitContent:
      "A growing collection of subscriber content about business, engineering, investing, and building real products.",
    benefitScholarships:
      "Support the mission to create scholarships with learning.",
    recommended: "Recommended",
    appsOnlyTitle: "Apps only",
    appsOnlyPrice: "$120",
    appsOnlyDetail: "Pay once for access to the apps only.",
    appsOnlyCta: "Pay once",
    annualTitle: "Annual",
    annualPrice: "$4/mo",
    annualDetail: "50% off",
    annualBilling: "Billed $48/year",
    annualCta: "Subscribe annually",
    monthlyTitle: "Monthly",
    monthlyPrice: "$8/mo",
    monthlyCta: "Subscribe monthly",
    passcodeHeading: "Already a member?",
    passcodeDetail: "Enter the passcode from your membership post.",
    passcodePlaceholder: "Membership passcode",
    emptyPasscode: "Enter the membership passcode.",
    invalidPasscode: "Invalid passcode. Please try again.",
    accountError: "We couldn't find your account. Please sign in again.",
    verifying: "Verifying",
    submit: "Unlock the app",
    backToTutorial: "Go back to the tutorial",
  },
  es: {
    title: "¡Gracias por probar mi app!",
    subtitle:
      "Ingresa el código de membresía para desbloquear el resto de la app.",
    benefitsHeading: "Al hacerte miembro obtienes",
    benefitApps:
      "Acceso completo a esta plataforma de programación, la app complementaria de idiomas y futuras apps educativas.",
    benefitContent:
      "Una colección creciente de contenido para miembros sobre negocios, ingeniería, inversión y creación de productos reales.",
    benefitScholarships:
      "Apoya la misión de crear becas mediante el aprendizaje.",
    recommended: "Recomendado",
    appsOnlyTitle: "Solo apps",
    appsOnlyPrice: "$120",
    appsOnlyDetail: "Pago único para acceder solamente a las apps.",
    appsOnlyCta: "Pagar una vez",
    annualTitle: "Anual",
    annualPrice: "$4/mes",
    annualDetail: "50% de descuento",
    annualBilling: "Facturado a $48/año",
    annualCta: "Suscribirse anual",
    monthlyTitle: "Mensual",
    monthlyPrice: "$8/mes",
    monthlyCta: "Suscribirse mensual",
    passcodeHeading: "¿Ya eres miembro?",
    passcodeDetail: "Ingresa el código de tu publicación de membresía.",
    passcodePlaceholder: "Código de membresía",
    emptyPasscode: "Ingresa el código de membresía.",
    invalidPasscode: "Código inválido. Inténtalo de nuevo.",
    accountError: "No encontramos tu cuenta. Inicia sesión de nuevo.",
    verifying: "Verificando",
    submit: "Desbloquear la app",
    backToTutorial: "Volver al tutorial",
  },
};

const PasscodePage = ({ isOldAccount, userLanguage }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [input, setInput] = useState("");
  const [validationError, setValidationError] = useState("");
  const navigate = useNavigate();
  const showAlert = useAlertStore((s) => s.showAlert);
  const copy = SUBSCRIPTION_COPY[userLanguage === "es" ? "es" : "en"];
  const tutorialEndIndex = getTutorialEndIndex(
    getActiveSteps()[userLanguage] || [],
  );
  const clarifyUsd = (text) =>
    userLanguage === "en" ? text : text.replace(/(\$\d+(?:\.\d+)?)/, "$1 USD");

  const pageBg = useColorModeValue(
    "radial-gradient(circle at 14% 12%, rgba(236,72,153,0.13), transparent 27%), radial-gradient(circle at 86% 16%, rgba(59,130,246,0.13), transparent 25%), var(--chakra-colors-appBg)",
    "radial-gradient(circle at 14% 12%, rgba(236,72,153,0.16), transparent 28%), radial-gradient(circle at 86% 16%, rgba(59,130,246,0.16), transparent 26%), var(--chakra-colors-appBg)",
  );
  const cardShadow = useColorModeValue(
    "0 28px 80px rgba(77,58,38,0.16)",
    "0 28px 80px rgba(2,6,23,0.48)",
  );
  const errorBg = useColorModeValue("red.50", "rgba(127,29,29,0.42)");
  const errorColor = useColorModeValue("red.800", "red.100");

  const bannedUserList = [
    "npub1cfyf77uc459arthry2y6ndj8dr2t7fjn6rl5feakghv884f8s73qe9dayg",
    "npub1m5kwfzjcn7k7uwadmvqwvkryfcy7rttnjfe3cl4cpm205eehe5fs2sx53h",
    "npub1xld6g6tsdddtkpmspawl30prf2py9wdqqwk43sxyy92updqvr62qxt53qk",
  ];
  const correctPasscode = import.meta.env.VITE_PATREON_PASSCODE;

  const pricingOptions = [
    {
      title: copy.annualTitle,
      price: clarifyUsd(copy.annualPrice),
      detail: copy.annualDetail,
      billing: clarifyUsd(copy.annualBilling),
      recommended: copy.recommended,
      accent: "purple.300",
      hoverAccent: "purple.400",
      activeAccent: "purple.500",
      shadow: "#6b46c1",
      cta: copy.annualCta,
      href: "https://subscribe.piyali.app/membership",
    },
    {
      title: copy.monthlyTitle,
      price: clarifyUsd(copy.monthlyPrice),
      accent: "orange.400",
      hoverAccent: "orange.500",
      activeAccent: "orange.600",
      shadow: "#b7791f",
      cta: copy.monthlyCta,
      href: "https://subscribe.piyali.app/membership",
    },
    {
      title: copy.appsOnlyTitle,
      price: clarifyUsd(copy.appsOnlyPrice),
      detail: copy.appsOnlyDetail,
      accent: "teal.300",
      hoverAccent: "teal.400",
      activeAccent: "teal.500",
      shadow: "#0f766e",
      cta: copy.appsOnlyCta,
      href: "https://www.patreon.com/posts/146522893?forSale=true",
    },
  ];

  const checkPasscode = async (candidate) => {
    const normalizedPasscode = candidate.trim().toUpperCase();
    const normalizedCorrectPasscode = String(correctPasscode || "")
      .trim()
      .toUpperCase();

    if (!normalizedPasscode) {
      setValidationError(copy.emptyPasscode);
      return;
    }

    if (normalizedPasscode !== normalizedCorrectPasscode) {
      setValidationError(copy.invalidPasscode);
      return;
    }

    if (bannedUserList.includes(localStorage.getItem("local_npub"))) {
      showAlert(
        "error",
        "You have been banned and the passcode has been changed. Contact the application owner on Patreon if this is a mistake.",
      );
      return;
    }

    setIsSubmitting(true);
    setValidationError("");

    try {
      const userId = localStorage.getItem("local_npub");
      if (!userId) {
        setValidationError(copy.accountError);
        return;
      }

      const userDocRef = doc(database, "users", userId);
      const userSnapshot = await getDoc(userDocRef);

      if (!userSnapshot.exists()) {
        setValidationError(copy.accountError);
        return;
      }

      localStorage.setItem("passcode", normalizedPasscode);
      localStorage.setItem("features_passcode", normalizedPasscode);

      const userData = userSnapshot.data();
      const previousStep = Number(userData.previousStep);
      const nextStep = Number.isFinite(previousStep) ? previousStep + 1 : 10;

      await updateDoc(userDocRef, {
        step: nextStep,
        hasSubmittedPasscode: true,
      });

      navigate(`/q/${nextStep}`);
    } catch (error) {
      console.error("Error unlocking subscription:", error);
      setValidationError(copy.accountError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await checkPasscode(input);
  };

  useEffect(() => {
    let isMounted = true;

    const checkUser = async () => {
      try {
        const userId = localStorage.getItem("local_npub");
        if (!userId) return;

        const userDocRef = doc(database, "users", userId);
        const userSnapshot = await getDoc(userDocRef);

        if (!userSnapshot.exists()) return;

        const userData = userSnapshot.data();
        if (!userData?.hasSubmittedPasscode) return;

        localStorage.setItem("passcode", correctPasscode);
        localStorage.setItem("features_passcode", correctPasscode);

        const userStep = Number(
          isOldAccount ? userData.step : userData.previousStep,
        );
        const nextStep = Number.isFinite(userStep)
          ? isOldAccount
            ? userStep
            : userStep + 1
          : 10;
        navigate(`/q/${nextStep}`);
      } catch (error) {
        console.error("Error checking subscription:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    checkUser();

    return () => {
      isMounted = false;
    };
  }, [correctPasscode, isOldAccount, navigate]);

  if (isLoading) {
    return <AppLoadingScreen />;
  }

  return (
    <Box
      minH="100dvh"
      bg={pageBg}
      color="appText"
      display="flex"
      alignItems="center"
      justifyContent="center"
      px={{ base: 1, md: 4 }}
      py={{ base: 2, md: 8 }}
    >
      <Box
        as="form"
        onSubmit={handleSubmit}
        w="100%"
        maxW="760px"
        bg="appSurfaceElevated"
        borderWidth="1px"
        borderColor="appBorderStrong"
        borderRadius={{ base: "30px", md: "36px" }}
        style={{ cornerShape: APP_SQUIRCLE_SHAPE }}
        boxShadow={cardShadow}
        backdropFilter="blur(18px)"
        p={{ base: 3, md: 6 }}
        my={{ base: 0, md: 4 }}
      >
        <VStack align="stretch" spacing={{ base: 4, md: 6 }}>
          <Stack
            direction={{ base: "column", sm: "row" }}
            align="center"
            spacing={{ base: 3, sm: 5 }}
            textAlign={{ base: "center", sm: "left" }}
          >
            <Box
              minW="110px"
              px={4}
              py={1}
              display="flex"
              alignItems="center"
              justifyContent="center"
              bg="appSurfaceMuted"
              borderWidth="1px"
              borderColor="appBorder"
              borderRadius="28px"
              style={{ cornerShape: APP_SQUIRCLE_SHAPE }}
              overflow="hidden"
            >
              <RiseUpAnimation speed="0.5s">
                <RandomCharacter notSoRandomCharacter="31" width="96px" />
              </RiseUpAnimation>
            </Box>

            <Box>
              <Text
                fontSize="xs"
                fontWeight="bold"
                letterSpacing="0.16em"
                textTransform="uppercase"
                color="appTextMuted"
                mb={2}
              >
                Robots Building Education
              </Text>
              <Heading size={{ base: "lg", md: "xl" }} mb={3} color="appText">
                {copy.title}
              </Heading>
              <Text color="appTextMuted" fontSize={{ base: "12px", md: "sm" }}>
                {copy.subtitle}
              </Text>
            </Box>
          </Stack>

          <Box
            bg="appSurfaceGlass"
            borderWidth="1px"
            borderColor="appBorder"
            borderRadius="28px"
            style={{ cornerShape: APP_SQUIRCLE_SHAPE }}
            p={{ base: 4, md: 5 }}
            textAlign="left"
          >
            <Text fontWeight="bold" fontSize={{ base: "xs", md: "sm" }} mb={3}>
              {copy.benefitsHeading}
            </Text>
            <VStack
              as="ul"
              align="stretch"
              spacing={2}
              pl={5}
              color="appTextMuted"
              fontSize={{ base: "xs", md: "sm" }}
              listStyleType="disc"
            >
              <Text as="li">{copy.benefitApps}</Text>
              <Text as="li">{copy.benefitContent}</Text>
              <Text as="li">{copy.benefitScholarships}</Text>
            </VStack>
          </Box>

          <SimpleGrid columns={{ base: 1, md: 3 }} spacing={3}>
            {pricingOptions.map((option) => (
              <Box
                key={option.title}
                bg="appSurfaceGlass"
                borderWidth="1px"
                borderColor={option.accent}
                borderRadius="28px"
                style={{ cornerShape: APP_SQUIRCLE_SHAPE }}
                p={4}
                position="relative"
                minH="230px"
                display="flex"
                flexDirection="column"
              >
                {option.recommended && (
                  <Text
                    position="absolute"
                    top="-12px"
                    left="50%"
                    transform="translateX(-50%)"
                    bg={option.activeAccent}
                    color="white"
                    borderRadius="full"
                    px={3}
                    py={1}
                    fontSize="xs"
                    fontWeight="black"
                    lineHeight="short"
                    whiteSpace="nowrap"
                  >
                    {option.recommended}
                  </Text>
                )}
                <Text color={option.accent} fontWeight="bold" fontSize="sm">
                  {option.title}
                </Text>
                <Text fontSize="3xl" fontWeight="black" mt={1}>
                  {option.price}
                </Text>
                {option.detail && (
                  <Text color="appTextMuted" fontSize="sm" mt={1}>
                    {option.detail}
                  </Text>
                )}
                {option.billing && (
                  <Text color="appTextMuted" fontSize="sm" mt={1}>
                    {option.billing}
                  </Text>
                )}
                <Box mt="auto" pt={4}>
                  <Button
                    as="a"
                    href={option.href}
                    target="_blank"
                    rel="noreferrer"
                    w="100%"
                    size="md"
                    h="auto"
                    py={5}
                    bg={option.accent}
                    color="white"
                    boxShadow={`0 4px 0 ${option.shadow}`}
                    _hover={{
                      bg: option.hoverAccent,
                      color: "white",
                      transform: "translateY(-1px)",
                    }}
                    _active={{
                      bg: option.activeAccent,
                      color: "white",
                      transform: "translateY(2px)",
                      boxShadow: `0 2px 0 ${option.shadow}`,
                    }}
                  >
                    {option.cta}
                  </Button>
                </Box>
              </Box>
            ))}
          </SimpleGrid>

          <Box
            bg="appSurfaceInset"
            borderWidth="1px"
            borderColor="appBorder"
            borderRadius="18px"
            p={{ base: 5, md: 6 }}
          >
            <Heading size="sm" mb={1}>
              {copy.passcodeHeading}
            </Heading>
            <Text color="appTextMuted" fontSize="sm" mb={4}>
              {copy.passcodeDetail}
            </Text>

            <Stack spacing={3}>
              <InputGroup>
                <InputLeftElement pointerEvents="none">
                  <LockIcon color="appTextSubtle" />
                </InputLeftElement>
                <Input
                  value={input}
                  onChange={(event) => {
                    setInput(event.target.value.toUpperCase());
                    if (validationError) setValidationError("");
                  }}
                  bg="appSurface"
                  borderColor="appBorderStrong"
                  color="appText"
                  placeholder={copy.passcodePlaceholder}
                  autoComplete="off"
                  fontSize="16px"
                  _placeholder={{ color: "appTextSubtle" }}
                  _focusVisible={{
                    borderColor: "blue.300",
                    boxShadow: "0 0 0 1px var(--chakra-colors-blue-300)",
                  }}
                />
              </InputGroup>

              {validationError && (
                <Alert
                  status="error"
                  bg={errorBg}
                  color={errorColor}
                  borderWidth="1px"
                  borderColor="red.400"
                  borderRadius="12px"
                >
                  <AlertIcon color="red.400" />
                  <AlertDescription fontSize="sm">
                    {validationError}
                  </AlertDescription>
                </Alert>
              )}

              <Stack direction={{ base: "column", sm: "row" }} spacing={3}>
                <Button
                  type="submit"
                  colorScheme="pink"
                  flex="1"
                  h="auto"
                  py={5}
                  isLoading={isSubmitting}
                  loadingText={copy.verifying}
                >
                  {copy.submit}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  borderColor="appBorderStrong"
                  color="appText"
                  h="auto"
                  py={5}
                  _hover={{ bg: "appSurfaceMuted" }}
                  onClick={() => navigate(`/q/${tutorialEndIndex}`)}
                >
                  {copy.backToTutorial}
                </Button>
              </Stack>
            </Stack>
          </Box>
        </VStack>
      </Box>
    </Box>
  );
};

function App({ isShutDown }) {
  const [schoolOn, setSchoolOn] = useState(readSchoolPreference);
  const toggleSchool = useCallback(() => {
    setSchoolOn((current) => {
      const next = !current;
      writeSchoolPreference(next);
      return next;
    });
  }, []);
  const steps = getActiveSteps(schoolOn);
  // A signed-in learner is headed for the school: fetch its 3D stage now,
  // while the account loads, instead of after the first lesson opens.
  useEffect(() => {
    if (schoolOn && localStorage.getItem("local_npub"))
      preloadStage3D().catch(() => {});
  }, [schoolOn]);
  const [view, setView] = useState("buttons");
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0); // State to store current step
  const [userLanguage, setUserLanguage] = useState(getInitialUserLanguage);
  const tutorialEndIndex = getTutorialEndIndex(steps[userLanguage] || []);
  const { setColorMode } = useColorMode();
  const navigate = useNavigate();
  const location = useLocation();
  // BrowserRouter changes navigate's identity on route changes. Startup
  // restoration must not restart as learners move through onboarding.
  const startupNavigateRef = useRef(navigate);
  useLayoutEffect(() => {
    startupNavigateRef.current = navigate;
  }, [navigate]);
  const navigateOnStartup = useCallback(
    (...args) => startupNavigateRef.current(...args),
    [],
  );
  const topRef = useRef();
  const alert = useAlertStore((s) => s.alert);
  const hideAlert = useAlertStore((s) => s.hideAlert);
  const showAlert = useAlertStore((s) => s.showAlert);
  const [hasSubmittedPasscode, setHasSubmittedPasscode] = useState(false);
  const [patreonAuthorizedNpub, setPatreonAuthorizedNpub] = useState("");
  const handlePatreonAuthorized = useCallback(
    () =>
      setPatreonAuthorizedNpub(
        String(localStorage.getItem("local_npub") || "").trim(),
      ),
    [],
  );
  const activePatreonNpub = String(
    localStorage.getItem("local_npub") || "",
  ).trim();
  useEffect(() => {
    if (!isSignedIn || !activePatreonNpub) return;
    let active = true;
    const npub = activePatreonNpub;
    let pubkey;
    try {
      pubkey = toHexPubkey(npub);
    } catch {
      return;
    }
    loadNostrProfileNames([pubkey])
      .then(async (names) => {
        const name = names.get(pubkey);
        if (!name || !active || localStorage.getItem("local_npub") !== npub)
          return;
        localStorage.setItem("displayName", name);
        await ensureAppCheckReady();
        const saved = await getUserData(npub);
        if (
          active &&
          saved &&
          saved.name !== name &&
          localStorage.getItem("local_npub") === npub
        )
          await updateDoc(doc(database, "users", npub), { name });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isSignedIn, activePatreonNpub]);
  const creatorAuthorized = isCreatorAccount(activePatreonNpub);
  const patreonAuthorized = Boolean(
    activePatreonNpub && patreonAuthorizedNpub === activePatreonNpub,
  );

  const legacyPasscodeVerified =
    Boolean(hasSubmittedPasscode) ||
    localStorage.getItem("passcode") === import.meta.env.VITE_PATREON_PASSCODE;
  const [devSubscriptionSkipped, setDevSubscriptionSkipped] = useState(() => {
    if (!isLocalhostDev()) return false;
    try {
      return sessionStorage.getItem("rbe.dev.skipSubscription") === "1";
    } catch {
      return false;
    }
  });
  const handleSkipSubscriptionDev = useCallback(() => {
    if (!isLocalhostDev()) return;
    try {
      sessionStorage.setItem("rbe.dev.skipSubscription", "1");
    } catch {
      // Ignore storage errors in private browsing.
    }
    setDevSubscriptionSkipped(true);
  }, []);
  const membership = {
    patreonEnabled: PATREON_AUTH_ENABLED,
    patreonAuthorized,
    legacyPasscodeVerified,
    creatorAuthorized,
  };
  const passNpub = isSignedIn ? activePatreonNpub : "";
  const passes = useInvitePasses(passNpub);
  const passRewards = usePassRewards({
    npub: passNpub,
    passes,
    tutorialEndIndex,
    isMember: resolveSubscriptionAccess(membership).authorized,
    onMember: handlePatreonAuthorized,
    // Someone coming back from Patreon finishes that first.
    isPaused: hasPatreonOAuthReturn(location.search),
  });
  const subscriptionAuthorized =
    (isLocalhostDev() && devSubscriptionSkipped) ||
    resolveSubscriptionAccess({
      ...membership,
      passAuthorized: passes.verified,
    }).authorized;

  const [allowPosts, setAllowPosts] = useState(true);
  const [isAdaptiveLearning, setIsAdaptiveLearning] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    if (typeof window === "undefined") return true;
    const stored = localStorage.getItem("soundEnabled");
    return stored ? stored === "true" : true;
  });

  useLayoutEffect(() => {
    if (
      location.pathname.startsWith("/q/") ||
      location.pathname.startsWith("/onboarding/")
    ) {
      scrollToTopInstantly();
    }
  }, [location.pathname]);

  useEffect(() => {
    // Resume audio on any user interaction - iOS Safari can suspend audio
    // context when switching apps.
    const resumeAudio = () => {
      soundManager.resume();
    };

    const handlePointerDown = (event) => {
      resumeAudio();

      if (!(event.target instanceof Element)) return;
      const interactive = event.target.closest(
        "button, [role='button'], a, input, select, textarea",
      );
      if (!interactive) return;
      const closeTarget = interactive.closest(
        '[data-sound-close="true"], [aria-label="Close"], .chakra-modal__close-btn, .chakra-drawer__close-btn, .chakra-popover__close-btn, .chakra-alert-dialog__close-btn, .chakra-close-button, .chakra-tag__close-button',
      );
      if (closeTarget) {
        soundManager.play("erase");
        return;
      }
      if (interactive.closest('[data-sound-ignore-select="true"]')) return;
      if (interactive.hasAttribute("disabled")) return;
      if (interactive.getAttribute("aria-disabled") === "true") return;
      soundManager.playHover(Math.random());
      soundManager.play("select");
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("touchstart", resumeAudio, { passive: true });
    document.addEventListener("keydown", resumeAudio);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("touchstart", resumeAudio);
      document.removeEventListener("keydown", resumeAudio);
    };
  }, []);

  useEffect(() => {
    soundManager.setEnabled(soundEnabled);
    if (typeof window !== "undefined") {
      localStorage.setItem("soundEnabled", String(soundEnabled));
    }
  }, [soundEnabled]);

  useAchievementAccount(activePatreonNpub, achievementServices, userLanguage);
  const [showClouds, setShowClouds] = useState(false);
  const [transitionReady, setTransitionReady] = useState(false);
  const [pendingPath, setPendingPath] = useState(null);
  const [pendingStep, setPendingStep] = useState(null);
  const [lectureNextPath, setLectureNextPath] = useState(null);
  const [lectureNextStep, setLectureNextStep] = useState(null);
  const [incorrectAttempts, setIncorrectAttempts] = useState(
    parseInt(localStorage.getItem("incorrectAttempts"), 10) || 0,
  );

  const defaultTransitionStats = {
    salary: 0,
    salaryProgress: 0,
    stepProgress: 0,
    balanceProgress: 0,
    dailyGoalProgress: 0,
    dailyProgress: 0,
    dailyGoals: 0,
    dailyGoalLabel: "",
    message: "",
    detail: "",
  };
  const [transitionStats, setTransitionStats] = useState(
    defaultTransitionStats,
  );
  const resetStatsTimeoutRef = useRef(null);
  const questionTransitionCadenceRef = useRef(null);
  if (questionTransitionCadenceRef.current === null) {
    questionTransitionCadenceRef.current = createQuestionTransitionCadence();
  }
  const isNextTransitionDue = (questionIndex) =>
    questionTransitionCadenceRef.current.isNextTransitionDue(questionIndex);

  const navigateWithTransition = (
    path,
    nextStep = null,
    nextTransitionStats = null,
    completedQuestionIndex = null,
    skipTransition = false,
  ) => {
    if (
      skipTransition ||
      !questionTransitionCadenceRef.current.completeQuestion(
        completedQuestionIndex,
      )
    ) {
      if (nextStep !== null) {
        setCurrentStep(nextStep);
      }
      navigate(path);
      scrollToTopInstantly();
      return;
    }

    if (resetStatsTimeoutRef.current) {
      clearTimeout(resetStatsTimeoutRef.current);
      resetStatsTimeoutRef.current = null;
    }

    setPendingPath(path);
    setPendingStep(nextStep);
    if (nextTransitionStats) {
      setTransitionStats(nextTransitionStats);
    }
    setShowClouds(true);

    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        scrollToTopInstantly();
      });
    }
  };

  const handleTransitionContinue = () => {
    if (!showClouds || !transitionReady) return;
    setTransitionReady(false);
    const nextPath = pendingPath;
    const nextStep = pendingStep;

    scrollToTopInstantly();

    if (nextPath) {
      navigate(nextPath);
    }

    if (nextStep !== null) {
      setCurrentStep(nextStep);
    }

    const finishTransition = () => {
      scrollToTopInstantly();
      setShowClouds(false);
      setPendingPath(null);
      setPendingStep(null);

      if (resetStatsTimeoutRef.current) {
        clearTimeout(resetStatsTimeoutRef.current);
      }

      resetStatsTimeoutRef.current = setTimeout(
        () => setTransitionStats(defaultTransitionStats),
        1000,
      );
    };

    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(finishTransition);
      });
    } else {
      finishTransition();
    }
  };

  // const {
  //   generateNostrKeys,
  //   auth,
  //   postNostrContent,
  // } = useSharedNostr(
  //   localStorage.getItem("local_npub"),
  //   localStorage.getItem("local_nsec")
  // );

  const { generateNostrKeys, auth, authWithExtension, postNostrContent } =
    useSharedNostr(
      localStorage.getItem("local_npub"),
      localStorage.getItem("local_nsec"),
    );

  const handleToggle = async () => {
    soundManager.resume();
    soundManager.play("modeSwitch");
    const newLanguage = userLanguage.includes("en") ? "es" : "en";
    setUserLanguage(newLanguage);

    // Update local storage
    localStorage.setItem("userLanguage", newLanguage);

    // Update Firestore
    const npub = localStorage.getItem("local_npub");
    if (npub) {
      const userDoc = doc(database, "users", npub);
      await updateDoc(userDoc, {
        language: newLanguage,
      });
    }
  };

  let memory = () => {
    console.log("get");
  };

  useEffect(() => {
    let isMounted = true;
    const startupPathname = window.location.pathname;
    const restoreStartupRoute = (...args) => {
      // A slow startup request must not override a route the user has
      // already chosen after the startup loading timeout.
      if (isMounted && window.location.pathname === startupPathname) {
        navigateOnStartup(...args);
      }
    };

    const stopLoading = () => {
      if (isMounted) {
        setLoading(false);
      }
    };

    const bootTimeoutId = window.setTimeout(() => {
      console.warn(
        "Startup secure setup timed out; showing the app so the user can retry.",
      );
      showAlert(
        "error",
        "Secure setup is taking longer than expected. You can try again or refresh.",
      );
      stopLoading();
    }, 12000);

    const initializeApp = async () => {
      if (window.location.pathname === "/patreon-return") return;
      const preservePatreonReturnRoute = hasPatreonOAuthReturn(
        window.location.search,
      );
      const npub = localStorage.getItem("local_npub");
      const startupCreatorAuthorized = isCreatorAccount(npub);
      let startupLegacyPasscodeVerified =
        localStorage.getItem("passcode") ===
        import.meta.env.VITE_PATREON_PASSCODE;

      try {
        // deleteSpecificDocuments();
        // let count = await getTotalUsers();
        // window.alert("wtf");

        if (
          npub &&
          window.location.pathname !== "/dashboard" &&
          !window.location.pathname.startsWith("/charts")
        ) {
          setIsSignedIn(true);

          try {
            await ensureAppCheckReady();

            const windowurl = window.location.href;

            // Regex to match and capture the number after "/q/"
            const matchnumber = windowurl.match(/\/q\/(\d+)$/);

            let step = matchnumber ? matchnumber[1] : null;
            let continuingResumeRoute = null;

            if (!step) {
              step = await getUserStep(npub); // Fetch the current step
            }

            // Beyond the tutorial, a running free pass opens the course too.
            // It is looked up while the account loads.
            const startupPass =
              step === "subscription" || step > tutorialEndIndex
                ? hasActivePass(npub)
                : Promise.resolve(false);

            // if (step == 0) {
            //   localStorage.clear();
            //   navigate("/");
            // } else {

            if (location.pathname === "/about") {
              // Do nothing if on /about
            } else if (step === "award" || step > -1) {
              const storedNsec = localStorage.getItem("local_nsec");
              if (storedNsec && storedNsec !== "nip07") {
                const restoredAuth = await auth(storedNsec);
                if (!restoredAuth) {
                  console.warn(
                    "Stored Nostr key could not be restored during startup.",
                  );
                }
              }

              setIsSignedIn(true);
              setCurrentStep(step);

              const userDoc = doc(database, "users", npub);
              const userSnapshot = await getDoc(userDoc);

              // Wrap Firestore getDoc in try...catch to handle potential errors
              if (userSnapshot.exists()) {
                const userData = userSnapshot.data();
                applyUserThemePreferences(userData, setColorMode);

                const restoredLanguage = resolveAccountLanguage({
                  accountLanguage: userData.language,
                  legacyAccountLanguage: userData.userLanguage,
                  localLanguage: localStorage.getItem("userLanguage"),
                  detectedLanguage: getInitialUserLanguage(),
                });
                const authoredQuestionCount =
                  steps[restoredLanguage]?.length || steps.en?.length || 0;
                const lastAuthoredStep = Math.max(0, authoredQuestionCount - 1);
                const requestedStep = matchnumber
                  ? Number(matchnumber[1])
                  : null;

                if (
                  userData.step === "award" &&
                  (requestedStep === null || requestedStep >= lastAuthoredStep)
                ) {
                  const [profile, storedQuestions] = await Promise.all([
                    getContinuingLearningState(npub, restoredLanguage),
                    getContinuingLearningQuestions(npub, restoredLanguage),
                  ]);
                  const requestedContinuingCount =
                    requestedStep === null
                      ? null
                      : requestedStep - lastAuthoredStep;
                  const hasRequestedQuestion =
                    requestedContinuingCount > 0 &&
                    storedQuestions.some(
                      (entry) =>
                        entry.questionCount === requestedContinuingCount,
                    );
                  continuingResumeRoute = hasRequestedQuestion
                    ? `/q/${requestedStep}`
                    : getContinuingQuestionRoute(
                        authoredQuestionCount,
                        profile.questionCount,
                      );
                  step = lastAuthoredStep;
                  setCurrentStep(lastAuthoredStep);
                } else if (requestedStep > lastAuthoredStep) {
                  continuingResumeRoute = getProgressRoute(userData.step);
                  step = userData.step;
                  setCurrentStep(userData.step);
                }

                setHasSubmittedPasscode(userData?.hasSubmittedPasscode);
                startupLegacyPasscodeVerified =
                  startupLegacyPasscodeVerified ||
                  Boolean(userData?.hasSubmittedPasscode);

                setUserLanguage(restoredLanguage);
                localStorage.setItem("userLanguage", restoredLanguage);

                if (userData.hasOwnProperty("allowPosts")) {
                  // Use the value from Firestore (even if it's false)
                  setAllowPosts(userData.allowPosts);
                } else {
                  // If the field doesn't exist, enable posts by default.
                  setAllowPosts(true);
                  const userDocRef = doc(
                    database,
                    "users",
                    localStorage.getItem("local_npub"),
                  );
                  updateDoc(userDocRef, { allowPosts: true })
                    .then(() =>
                      console.log("allowPosts field added with value true"),
                    )
                    .catch((error) =>
                      console.error("Error updating allowPosts:", error),
                    );
                }

                if (typeof userData.isAdaptiveLearning === "boolean") {
                  setIsAdaptiveLearning(userData.isAdaptiveLearning);
                } else {
                  setIsAdaptiveLearning(true);
                  updateDoc(userDoc, { isAdaptiveLearning: true }).catch(
                    (error) =>
                      console.error(
                        "Error adding adaptive learning preference:",
                        error,
                      ),
                  );
                }
              } else {
                const fallbackLanguage = getInitialUserLanguage();
                localStorage.setItem("userLanguage", fallbackLanguage);
                setUserLanguage(fallbackLanguage);
              }

              let startupPatreonAuthorized = false;
              if (
                PATREON_AUTH_ENABLED &&
                step > tutorialEndIndex &&
                npub &&
                !startupCreatorAuthorized
              ) {
                try {
                  let patreonStatus = await getPatreonStatus(npub);
                  if (localStorage.getItem("local_npub") !== npub) {
                    patreonStatus = { authorized: false };
                  }
                  if (
                    !patreonStatus.authorized &&
                    canSilentlySignPatreonProof() &&
                    localStorage.getItem("local_npub") === npub
                  ) {
                    patreonStatus = await restorePatreonSession(npub, {
                      allowExtension: false,
                    });
                    if (localStorage.getItem("local_npub") !== npub) {
                      patreonStatus = { authorized: false };
                    }
                  }
                  startupPatreonAuthorized = Boolean(patreonStatus.authorized);
                } catch (patreonError) {
                  console.warn(
                    "Unable to restore Patreon access during startup",
                    patreonError,
                  );
                }
              }
              setPatreonAuthorizedNpub(startupPatreonAuthorized ? npub : "");

              const startupSubscriptionAuthorized =
                (isLocalhostDev() && devSubscriptionSkipped) ||
                resolveSubscriptionAccess({
                  patreonEnabled: PATREON_AUTH_ENABLED,
                  patreonAuthorized: startupPatreonAuthorized,
                  legacyPasscodeVerified: startupLegacyPasscodeVerified,
                  creatorAuthorized: startupCreatorAuthorized,
                  passAuthorized: await startupPass,
                }).authorized;

              if (preservePatreonReturnRoute) {
                // The OAuth callback deliberately returned to this exact
                // surface. Do not let normal progress restoration replace it
                // with the next onboarding/question route before Patreon is
                // resolved by the gate or subscription modal.
              } else if (/^\/onboarding\/[1-6]\/?$/.test(startupPathname)) {
                // An explicit onboarding screen owns its Continue action.
                // Its course-progress save may still be catching up.
              } else if (location.pathname === "/experiment") {
              } else if (
                location.pathname === "/about" ||
                location.pathname.startsWith("/charts")
              ) {
                // Do nothing if on /about or /charts
              } else if (
                (step === "subscription" && !startupSubscriptionAuthorized) ||
                (step > tutorialEndIndex && !startupSubscriptionAuthorized)
              ) {
                if (location.pathname !== "/subscription") {
                  restoreStartupRoute("/subscription");
                }
              } else if (continuingResumeRoute) {
                restoreStartupRoute(continuingResumeRoute, { replace: true });
              } else if (step === "award") {
                restoreStartupRoute(
                  await resolveStoredProgressRoute(step, npub, userLanguage),
                  { replace: true },
                );
              } else if (
                step === "subscription" &&
                startupSubscriptionAuthorized
              ) {
                const firstChapterStep = tutorialEndIndex + 1;
                setCurrentStep(firstChapterStep);
                restoreStartupRoute(`/q/${firstChapterStep}`);
              } else if (
                location.pathname === "/subscription" &&
                step <= tutorialEndIndex
              ) {
                showAlert(
                  "error",
                  translation[userLanguage]["completeTutorialFirst"],
                );

                // topRef.current?.scrollIntoView();
                window.scrollTo(0, 0);

                restoreStartupRoute(`/q/${step}`);
              } else {
                if (location.pathname.startsWith("/charts")) {
                  return;
                }
                // if (step !== 0) {

                // topRef.current?.scrollIntoView();
                window.scrollTo(0, 0);

                const onboardingProgress = await getOnboardingStep(npub);
                if (
                  onboardingProgress !== "done" &&
                  parseInt(onboardingProgress, 10) <= 6 &&
                  parseInt(onboardingProgress, 10) === step + 1
                ) {
                  restoreStartupRoute(
                    readSchoolPreference() &&
                      parseInt(onboardingProgress, 10) >= 1
                      ? `/q/${step}`
                      : `/onboarding/${parseInt(onboardingProgress, 10)}`,
                  );
                } else {
                  restoreStartupRoute(`/q/${step}`);
                }
                // }
              }
            } else {
              //step is probably onboarding?
              if (step === "subscription") {
                if (startupCreatorAuthorized || (await startupPass)) {
                  const firstChapterStep = tutorialEndIndex + 1;
                  setCurrentStep(firstChapterStep);
                  restoreStartupRoute(`/q/${firstChapterStep}`);
                } else if (location.pathname !== "/subscription") {
                  restoreStartupRoute("/subscription");
                }
              } else if (step === "onboarding") {
                const matchnumber = windowurl.match(/\/onboarding\/(\d+)$/);

                let step = matchnumber ? matchnumber[1] : null;
                const userDoc = doc(
                  database,
                  "users",
                  localStorage.getItem("local_npub"),
                );
                const userSnapshot = await getDoc(userDoc);
                if (userSnapshot.exists()) {
                  const userData = userSnapshot.data();
                  applyUserThemePreferences(userData, setColorMode);

                  const restoredUserLanguage = resolveAccountLanguage({
                    accountLanguage: userData.language,
                    legacyAccountLanguage: userData.userLanguage,
                    localLanguage: localStorage.getItem("userLanguage"),
                    detectedLanguage: getInitialUserLanguage(),
                  });
                  setUserLanguage(restoredUserLanguage);
                  localStorage.setItem("userLanguage", restoredUserLanguage);
                }
                // x
                if (step > 6) {
                  setOnboardingToDone(localStorage.getItem("local_npub"), 0);

                  restoreStartupRoute("/q/0");
                } else {
                  // navigate("q/0");
                  if (!step) {
                    step = await getOnboardingStep(npub); // Fetch the current step
                  }

                  setIsSignedIn(true);
                  restoreStartupRoute(`/onboarding/${step}`);
                }
              }
            }
          } catch (error) {
            // Catch permission denied errors and handle them accordingly
            if (error.code === "permission-denied") {
              console.error("Permission Denied: ", error);
              showAlert(
                "error",
                "We couldn't access your saved progress. Please try again.",
              );
              // localStorage.clear(); // Clear any local state or authentication
              // navigate("/"); // Redirect to the root route or any other route
            } else {
              console.error("Unexpected Error: ", error);
              showAlert(
                "error",
                getErrorMessage(
                  error,
                  "We couldn't refresh your session. Please try again.",
                ),
              );
            }
          }
        }
      } finally {
        clearTimeout(bootTimeoutId);
        stopLoading();
      }
    };

    initializeApp();

    return () => {
      isMounted = false;
      clearTimeout(bootTimeoutId);
    };
  }, [navigateOnStartup, setColorMode]);

  if (loading) {
    return <AppLoadingScreen label={translation[userLanguage]?.loading} />;
  }

  // let list = steps["en"];
  // let finalOutcome = [];
  // for (let i = 0; i < list.length; i++) {
  //   if (list[i].isConversationReview) {
  //     finalOutcome.push({
  //       index: i,
  //       obj: list[i],
  //     });s
  //   }
  // }

  let clonedStep = JSON.parse(
    JSON.stringify(steps?.["en"]?.[currentStep] || {}),
  );

  const testurl = window.location.href;

  const testIsMatch = /\/q\/\d+$/.test(testurl);
  const questionRouteMatch = location.pathname.match(/^\/q\/(\d+)$/);
  const requestedQuestionStep = questionRouteMatch
    ? Number(questionRouteMatch[1])
    : null;
  const lastAuthoredStep = Math.max(
    0,
    (steps?.[userLanguage]?.length || 1) - 1,
  );
  const isContinuingQuestionRoute =
    Number.isInteger(requestedQuestionStep) &&
    requestedQuestionStep > lastAuthoredStep;
  const routedAuthoredStep = isContinuingQuestionRoute
    ? lastAuthoredStep
    : requestedQuestionStep;

  return (
    <Box ref={topRef} minH="100dvh" position="relative" bg="transparent">
      <SceneVeil />
      <AppUpdateTopBar language={userLanguage} />
      <CloudTransition
        userLanguage={userLanguage}
        clonedStep={clonedStep}
        isActive={showClouds}
        showContinueButton={false}
        onContinueReadyChange={setTransitionReady}
        salary={transitionStats.salary}
        salaryProgress={transitionStats.salaryProgress}
        stepProgress={transitionStats.stepProgress}
        balanceProgress={transitionStats.balanceProgress}
        dailyGoalProgress={transitionStats.dailyGoalProgress}
        dailyProgress={transitionStats.dailyProgress}
        dailyGoals={transitionStats.dailyGoals}
        dailyGoalLabel={transitionStats.dailyGoalLabel}
        message={transitionStats.message}
        detail={transitionStats.detail}
        onContinue={handleTransitionContinue}
        currentStepIndex={currentStep}
        stepsMap={steps}
      />
      {showClouds && (
        <BottomActionBar
          currentStep={currentStep}
          step={steps?.[userLanguage]?.[currentStep]}
          steps={steps}
          userLanguage={userLanguage}
          translation={translation}
          isCorrect={null}
          feedback=""
          layer={2100}
          primaryAction={{
            label: achievementText("continue", userLanguage),
            onClick: handleTransitionContinue,
            disabled: !transitionReady,
          }}
        />
      )}
      {alert.isOpen && (
        <Alert
          status={alert.status}
          variant="subtle"
          position="fixed"
          // top="20px"
          width="100%"
          maxWidth="100%"
          zIndex={1000}
          borderRadius={24}
          border={"1px solid #ececec"}
          display="flex"
          justifyContent={"center"}
          top={0}
        >
          <AlertIcon />
          {/* <AlertTitle textAlign={"center"}>{alert.status}</AlertTitle> */}
          <AlertDescription>{alert.message}</AlertDescription>
          <CloseButton
            ml={2}
            border="1px solid black"
            // position="absolute"
            right="8px"
            top="8px"
            onMouseDown={hideAlert}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                hideAlert();
              }
            }}
          />
        </Alert>
      )}
      <Box
        className="app-container"
        textAlign="center"
        fontSize="xl"
        p={0}
        pt={0}
        minH="100dvh"
        bg="transparent"
        position="relative"
        zIndex={1}
      >
        <SettingsMenu
          testIsMatch={testIsMatch}
          isSignedIn={isSignedIn}
          setIsSignedIn={setIsSignedIn}
          steps={steps}
          userLanguage={userLanguage}
          setUserLanguage={setUserLanguage}
          currentStep={currentStep}
          view={view}
          setView={setView}
          step={steps?.[userLanguage]?.[currentStep]}
          isAdaptiveLearning={isAdaptiveLearning}
          setIsAdaptiveLearning={setIsAdaptiveLearning}
          soundEnabled={soundEnabled}
          setSoundEnabled={setSoundEnabled}
          onPatreonAuthorized={handlePatreonAuthorized}
          passes={passes}
          allowPosts={allowPosts}
          setAllowPosts={setAllowPosts}
          schoolOn={schoolOn}
          onToggleSchool={toggleSchool}
        />

        <Suspense
          fallback={
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              minH="50vh"
            >
              <VoiceOrbLoader label={translation[userLanguage]?.loading} />
            </Box>
          }
        >
          <Routes>
            <Route path="/experiment" element={<SoundExperiment />} />
            <Route
              path="/"
              element={
                <Home
                  isSignedIn={isSignedIn}
                  setIsSignedIn={setIsSignedIn}
                  userLanguage={userLanguage}
                  setUserLanguage={setUserLanguage}
                  generateNostrKeys={generateNostrKeys}
                  auth={auth}
                  authWithExtension={authWithExtension}
                  view={view}
                  setView={setView}
                  setCurrentStep={setCurrentStep}
                  setIsAdaptiveLearning={setIsAdaptiveLearning}
                  schoolOn={schoolOn}
                  activeSteps={steps}
                />
              }
            />
            <Route
              path="/onboarding/:step"
              element={
                <OnboardingGate schoolOn={schoolOn}>
                  <Onboarding
                    isSignedIn={isSignedIn}
                    setIsSignedIn={setIsSignedIn}
                    userLanguage={userLanguage}
                    generateNostrKeys={generateNostrKeys}
                    auth={auth}
                    view={view}
                    setView={setView}
                    setCurrentStep={setCurrentStep}
                  />
                </OnboardingGate>
              }
            />
            <Route
              path="/subscription"
              element={
                subscriptionAuthorized ? (
                  <Navigate
                    to={`/q/${Math.max(tutorialEndIndex + 1, Number(currentStep) || 0)}`}
                    replace
                  />
                ) : passRewards.isCollecting ? (
                  // A pass is on its way: no paywall flashing in between.
                  <AppLoadingScreen
                    label={translation[userLanguage]?.loading}
                  />
                ) : (
                  <>
                    {PATREON_AUTH_ENABLED ? (
                      <PatreonAuthDevGate
                        userLanguage={userLanguage}
                        currentStep={currentStep}
                        legacyPasscodeVerified={legacyPasscodeVerified}
                        onAuthorized={handlePatreonAuthorized}
                        inviteOptions={
                          passes.enabled ? (
                            <Suspense fallback={null}>
                              <InvitePaywallOptions
                                userLanguage={userLanguage}
                                passes={passes}
                              />
                            </Suspense>
                          ) : null
                        }
                      />
                    ) : (
                      <PasscodePage
                        userLanguage={userLanguage}
                        isOldAccount={
                          currentStep > tutorialEndIndex &&
                          localStorage.getItem("passcode") !==
                            import.meta.env.VITE_PATREON_PASSCODE
                        }
                      />
                    )}
                    {isLocalhostDev() && (
                      <Box
                        display="flex"
                        justifyContent="center"
                        pb={10}
                        mt={-4}
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleSkipSubscriptionDev}
                        >
                          Skip paywall (localhost)
                        </Button>
                      </Box>
                    )}
                  </>
                )
              }
            />
            <Route path="/q/award" element={<Navigate to="/award" replace />} />
            <Route
              path="/q/:stepIndex"
              element={
                Number.isInteger(routedAuthoredStep) &&
                routedAuthoredStep >= 0 &&
                routedAuthoredStep <= lastAuthoredStep ? (
                  <PrivateRoute>
                    <Step
                      isAdaptiveLearning={isAdaptiveLearning}
                      setIsAdaptiveLearning={setIsAdaptiveLearning}
                      allowPosts={allowPosts}
                      setAllowPosts={setAllowPosts}
                      currentStep={routedAuthoredStep}
                      startInContinuingMode={isContinuingQuestionRoute}
                      isTransitionActive={showClouds}
                      requestedContinuingQuestionCount={
                        isContinuingQuestionRoute
                          ? requestedQuestionStep - lastAuthoredStep
                          : null
                      }
                      userLanguage={userLanguage}
                      setUserLanguage={setUserLanguage}
                      postNostrContent={postNostrContent}
                      emailStep={clonedStep}
                      subscriptionAuthorized={subscriptionAuthorized}
                      onTutorialFinished={passRewards.finishTutorial}
                      setCurrentStep={setCurrentStep}
                      navigateWithTransition={navigateWithTransition}
                      isNextTransitionDue={isNextTransitionDue}
                      incorrectAttempts={incorrectAttempts}
                      setIncorrectAttempts={setIncorrectAttempts}
                      lectureNextPath={lectureNextPath}
                      setLectureNextPath={setLectureNextPath}
                      lectureNextStep={lectureNextStep}
                      setLectureNextStep={setLectureNextStep}
                      schoolOn={schoolOn}
                      toggleSchool={toggleSchool}
                      activeSteps={steps}
                    />
                  </PrivateRoute>
                ) : (
                  <Navigate to={getProgressRoute(currentStep)} replace />
                )
              }
            />
            <Route
              path="/award"
              element={<AwardScreen userLanguage={userLanguage} />}
            />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/charts" element={<ChartsPage />} />
            <Route
              path="/about"
              element={
                <About
                  userLanguage={userLanguage}
                  handleToggle={handleToggle}
                />
              }
            />
          </Routes>
        </Suspense>
      </Box>
      {passes.enabled && (
        <Suspense fallback={null}>
          <GuestPassCards
            npub={passNpub}
            passes={passes}
            rewards={passRewards}
            userLanguage={userLanguage}
            isBusy={showClouds}
          />
        </Suspense>
      )}
    </Box>
  );
}

export const AppWrapper = () => {
  // console.log(
  //   JSON.parse(
  //     '{\n  "input": "tell me about what we\'ve learned",\n output": "We covered several fundamental concepts in coding, including the basics of coding as writing instructions for computers, the sequence of program execution such as writing code, compiling code, debugging, and executing programs. We\'ve explored how to declare variables in JavaScript, including using the correct keywords and naming conventions. We also learned how to declare arrays, specifically with the correct syntax for an array of items in JavaScript. Additionally, we discussed data types, the use of constants, and the purpose of variables in programming. Finally, we practiced changing directories in a bash terminal."\n}'
  //   )
  // );
  // const isBroken = true;
  const [isShutDown, setIsShutDown] = useState(false);
  const [isBroken, setIsBroken] = useState(false);

  useEffect(() => {
    preloadInteractiveModalChunks();
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;

    const warmAudio = () => {
      soundManager.resume();
    };
    const options = { once: true, capture: true };

    document.addEventListener("pointerdown", warmAudio, options);
    document.addEventListener("touchstart", warmAudio, options);
    document.addEventListener("click", warmAudio, options);

    return () => {
      document.removeEventListener("pointerdown", warmAudio, options);
      document.removeEventListener("touchstart", warmAudio, options);
      document.removeEventListener("click", warmAudio, options);
    };
  }, []);

  if (window.location.pathname === "/patreon-return") {
    return (
      <ChakraProvider theme={appTheme}>
        <PatreonOAuthDrawerReturn />
      </ChakraProvider>
    );
  }

  // useEffect(() => {
  //   if (localStorage.getItem("security") === import.meta.env.VITE_SECURITY) {
  //     setIsBroken(false);
  //   }
  // }, []);

  // if (isBroken) {
  //   return (
  //     <div
  //       style={{
  //         padding: 50,
  //         maxWidth: "600px",
  //         height: "100vh",
  //         width: "100%",
  //         display: "flex",
  //         flexDirection: "column",
  //         justifyContent: "center",
  //         alignItems: "center",
  //         textAlign: "left",
  //       }}
  //     >
  //       The app is currently down taken down due to malicious behavior. The app
  //       will not work as intended.
  //       <br />
  //       <br />
  //       If you are the person attacking my small education business, please
  //       accept the apology for whatever grievance I have created and allow folks
  //       to continue accessing resources they seek.
  //       <br />
  //       <br />
  //       <Input
  //         onChange={(event) => {
  //           localStorage.setItem("security", event.target.value);
  //           if (
  //             localStorage.getItem("security") === import.meta.env.VITE_SECURITY
  //           ) {
  //             setIsBroken(false);
  //           }
  //         }}
  //       />
  //       {/* Currently try to contact with OpenAI and my bank in order to handle this
  //       😔 */}
  //       {/* <Button onMouseDown={() => setIsShutDown(false)}>Enter anyway</Button> */}
  //       {/* "Why are AI features disabled?"{" "}
  //       <b>
  //         There seems to be something seriously wrong with the account owner's
  //         billing and I'm being charged thousands of dollars for something that
  //         shouldn't cost that much.
  //       </b>
  //       <br />
  //       <br /> */}
  //       <br />
  //       In the meantime, the lecture series and patreon content are still very
  //       valuable and will save you time, energy and money when it comes to
  //       learning so I encourage you to go through them during this down time!!
  //       Thank you for your patience D:
  //       <br /> <br />
  //       {/* <a
  //         href="https://robotsbuildingeducation.com"
  //         target="_blank"
  //         style={{ textDecoration: "underline" }}
  //       >
  //         Rox the tutor
  //       </a> */}
  //       <a
  //         href="https://patreon.com/robotsbuildingeducation"
  //         target="_blank"
  //         style={{ textDecoration: "underline" }}
  //       >
  //         Patreon
  //       </a>
  //       <br />
  //       <a
  //         href="https://chatgpt.com/g/g-09h5uQiFC-robots-building-education"
  //         target="_blank"
  //         style={{ textDecoration: "underline" }}
  //       >
  //         Robots Building Education GPT
  //       </a>
  //       <div style={{ display: "flex" }}>
  //         <RandomCharacter />
  //         <RandomCharacter /> <RandomCharacter /> <RandomCharacter />{" "}
  //         <RandomCharacter /> <RandomCharacter />
  //         <RandomCharacter /> <RandomCharacter /> <RandomCharacter />{" "}
  //         <RandomCharacter /> <RandomCharacter />
  //       </div>
  //     </div>
  //   );

  // }

  // let broke =
  //   "This browser is broken. Go to the menu option and open on your device.";
  // if (isUnsupportedBrowser()) {
  //   return <div>{broke}</div>;
  // }

  const bannedUserList = [
    "npub1cfyf77uc459arthry2y6ndj8dr2t7fjn6rl5feakghv884f8s73qe9dayg",
    "npub14sy47q3deak79pnw0snwwe0tevts5matlakn22egfkfs90r2dsdsglp0x6",
    "npub1gus0xkmpxg3ylkzaem5ytrrnzrjfqztjpysuad44855k8jppj7jsh4xxyp",
  ];

  if (
    bannedUserList.find((item) => item === localStorage.getItem("local_npub"))
  ) {
    return (
      <div style={{ padding: 24, maxWidth: 350 }}>
        This device and user has been banned after detecting misuse of the
        platform.
        <br /> <br /> If you believe this is a mistake, please contact the owner
        through email to unlock your account and receive the updated subscriber
        passcode:
        <br />
        sheilfer@robotsbuildingeducation.com
      </div>
    );
  }
  return (
    <ChakraProvider theme={appTheme}>
      <ThemeInitializer />
      <MiniKitContextProvider>
        <Router>
          <AnimatedBackground />
          <MiniKitInitializer />
          <App isShutDown={isShutDown} />
          <SurfaceModalHost />
        </Router>
      </MiniKitContextProvider>
    </ChakraProvider>
  );
};

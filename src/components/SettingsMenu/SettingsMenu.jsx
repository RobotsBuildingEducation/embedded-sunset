import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Button,
  IconButton,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  useDisclosure,
  VStack,
  useToast,
  Text,
  FormControl,
  Switch,
  FormLabel,
  Input,
  HStack,
  Select,
  Tooltip,
  useColorModeValue,
  useToken,
} from "@chakra-ui/react";

import { useLocation, useNavigate } from "react-router-dom";
import { IoAppsOutline, IoInformationCircleOutline } from "react-icons/io5";

import BitcoinModeModal from "./BitcoinModeModal/BitcoinModeModal";
import RoxModal from "./RoxModal/RoxModal";
import SocialWalletModal from "./SocialWalletModal/SocialWalletModal";

import FeedbackModal from "./FeedbackModal/FeedbackModal";
import { translation } from "../../utility/translation";
import { database } from "../../database/firebaseResources";
import { doc, updateDoc } from "firebase/firestore";
import { FaRegUser } from "react-icons/fa";

import TranscriptModal from "./TranscriptModal/TranscriptModal";
import AnalyticsModal from "./AnalyticsModal/AnalyticsModal";
import { InstallAppModal } from "../InstallModal/InstallModal";
import { AlgorithmHelper } from "../AlgorithmHelper/AlgorithmHelper";

import { CareerAgent } from "../CareerAgent/CareerAgent";

import { useNostrWalletStore } from "../../hooks/useNostrWalletStore";
import { useThemeStore } from "../../useThemeStore";
import { useSurfaceModalStore } from "../../useSurfaceModalStore";
import StudyGuideModal from "../StudyGuideModal/StudyGuideModal";
import { ChangeLanguageModal } from "../ChangeLanguageModal/ChangeLanguageModal";
import ThemeModal from "./ThemeModal";
import DecentralizedIdentityModal from "./DecentralizedIdentityModal";
import { soundManager } from "../../utility/soundManager";
import { getInstantSurfacePressProps } from "../../utility/instantSurface";
import {
  nativeOverlayMotionProps,
  nativeRightDrawerMotionProps,
} from "../../utility/modalMotion";
import PatreonSubscriptionSettingsModal from "../PatreonSubscriptionSettingsModal.jsx";
import SocialFeedModal from "../SocialFeedModal/SocialFeedModal";
import { loadVisibleTeams } from "../../utility/teamDirectory";
import {
  loadCourseProgress,
  loadNostrProfileNames,
} from "../../utility/learningTeams";
import { getUserData } from "../../utility/nosql";
import {
  makeCourseProgressSnapshot,
  ownSalaryValue,
} from "../../utility/courseTeamProgress";
import {
  clearPatreonModalReopen,
  consumePatreonModalReturn,
  PATREON_MODAL_RESULT_PARAM,
  PATREON_MODAL_RETURN_PARAM,
  shouldReopenPatreonModal,
} from "../../utils/patreonOAuthReturn.js";
import { PATREON_AUTH_ENABLED } from "../../utils/patreonFeature.js";

const SettingsMenu = ({
  testIsMatch,
  isSignedIn,
  setIsSignedIn,
  steps,
  currentStep,
  userLanguage,
  setUserLanguage,
  view,
  setView,
  step,
  isAdaptiveLearning,
  setIsAdaptiveLearning,
  soundEnabled,
  setSoundEnabled,
  onPatreonAuthorized,
  passes,
  allowPosts,
  setAllowPosts,
  schoolOn = true,
  onToggleSchool,
  isOpen: controlledIsOpen,
  onOpen: controlledOnOpen,
  onClose: controlledOnClose,
  showFixedTrigger = false,
}) => {
  const internalDisclosure = useDisclosure();
  const isSettingsOpenFromStore = useSurfaceModalStore((s) => s.isSettingsOpen);
  const isTeamsOpen = useSurfaceModalStore((s) => s.isTeamsOpen);
  const closeTeams = useSurfaceModalStore((s) => s.closeTeams);
  const closeSettingsFromStore = useSurfaceModalStore((s) => s.closeSettings);
  const openSettingsFromStore = useSurfaceModalStore((s) => s.openSettings);
  const teamAccountNpub = isSignedIn
    ? localStorage.getItem("local_npub")
    : null;

  useEffect(() => {
    if (!teamAccountNpub) {
      useSurfaceModalStore.getState().resetTeamPreload();
      return;
    }
    const store = useSurfaceModalStore.getState();
    if (
      store.teamPreloadAccount === teamAccountNpub &&
      store.teamPreloadStatus !== "idle" &&
      store.teamPreloadStatus !== "error"
    )
      return;
    store.startTeamPreload(teamAccountNpub);
    let active = true;
    (async () => {
      try {
        const ownDataPromise = getUserData(teamAccountNpub).catch(() => null);
        const teams = await loadVisibleTeams(teamAccountNpub);
        if (!active) return;
        useSurfaceModalStore
          .getState()
          .setPreloadedTeams(teamAccountNpub, teams);
        const memberHexes = [...new Set(teams.flatMap((team) => team.members))];
        loadNostrProfileNames(memberHexes)
          .then((profiles) => {
            if (active)
              useSurfaceModalStore
                .getState()
                .setPreloadedTeamProfiles(teamAccountNpub, profiles);
          })
          .catch(() => {});
        const ownData = await ownDataPromise;
        if (!active) return;
        useSurfaceModalStore
          .getState()
          .setPreloadedTeamProgress(
            teamAccountNpub,
            new Map(),
            ownData ? makeCourseProgressSnapshot(ownData) : null,
            ownData ? ownSalaryValue(ownData) : null,
          );
        const memberProgress = await loadCourseProgress(memberHexes).catch(
          () => new Map(),
        );
        if (!active) return;
        useSurfaceModalStore
          .getState()
          .setPreloadedTeamProgress(
            teamAccountNpub,
            memberProgress,
            ownData ? makeCourseProgressSnapshot(ownData) : null,
            ownData ? ownSalaryValue(ownData) : null,
          );
      } catch {
        if (active)
          useSurfaceModalStore.getState().failTeamPreload(teamAccountNpub);
      }
    })();
    return () => {
      active = false;
    };
  }, [teamAccountNpub]);

  const isOpen =
    controlledIsOpen !== undefined
      ? controlledIsOpen
      : isSettingsOpenFromStore || internalDisclosure.isOpen;
  const onOpen = () => {
    openSettingsFromStore();
    controlledOnOpen?.();
    internalDisclosure.onOpen();
  };
  const onClose = () => {
    closeSettingsFromStore();
    controlledOnClose?.();
    internalDisclosure.onClose();
  };
  const navigate = useNavigate();
  const location = useLocation();
  const btnRef = useRef(); // Reference to the settings icon button
  const menuPressRef = useRef({ key: "", at: 0 });
  const firstButtonRef = useRef(); // Reference to the first button in the drawer
  const toast = useToast();
  const themeColor = useThemeStore((state) => state.themeColor);
  const [accent300, accent500, accent600, accent700] = useToken("colors", [
    `${themeColor}.300`,
    `${themeColor}.500`,
    `${themeColor}.600`,
    `${themeColor}.700`,
  ]);
  const primaryMenuButtonBg = useColorModeValue(
    accent500 || "#EC4899",
    accent600 || "#BE185D",
  );
  const primaryMenuButtonHoverBg = useColorModeValue(
    accent600 || "#DB2777",
    accent500 || "#EC4899",
  );
  const primaryMenuButtonActiveBg = useColorModeValue(
    accent700 || "#BE185D",
    accent700 || "#9D174D",
  );
  const primaryMenuButtonBorder = useColorModeValue(
    accent600 || "#DB2777",
    accent500 || "#EC4899",
  );
  const primaryMenuButtonColor = "white";
  const primaryMenuButtonShadow = useColorModeValue(
    "0 10px 22px rgba(15, 23, 42, 0.08)",
    "0 14px 30px rgba(2, 6, 23, 0.36)",
  );
  const secondaryMenuButtonShadow = useColorModeValue(
    "0 8px 18px rgba(15, 23, 42, 0.08)",
    "0 12px 24px rgba(2, 6, 23, 0.28)",
  );
  const overlayBorderColor = useColorModeValue(
    "#000000",
    "rgba(226, 232, 240, 0.82)",
  );
  const primaryMenuButtonProps = {
    p: 6,
    w: "100%",
    bg: primaryMenuButtonBg,
    color: primaryMenuButtonColor,
    borderWidth: "1px",
    borderColor: primaryMenuButtonBorder,
    borderRadius: "xl",
    fontWeight: "700",
    boxShadow: primaryMenuButtonShadow,
    _hover: { bg: primaryMenuButtonHoverBg, transform: "translateY(-1px)" },
    _active: { bg: primaryMenuButtonActiveBg, transform: "translateY(0)" },
  };
  const secondaryMenuButtonProps = {
    p: 6,
    w: "100%",
    bg: "appSurface",
    color: "appText",
    borderWidth: "1px",
    borderColor: "appBorderStrong",
    borderRadius: "xl",
    boxShadow: secondaryMenuButtonShadow,
    _hover: { bg: "appSurfaceMuted", transform: "translateY(-1px)" },
    _active: { bg: "appSurfaceInset", transform: "translateY(0)" },
  };
  const ghostMenuButtonProps = {
    p: 6,
    w: "100%",
    variant: "ghost",
    color: "appText",
    borderRadius: "xl",
    _hover: { bg: "appSurfaceMuted" },
    _active: { bg: "appSurfaceInset" },
  };

  const resetState = useNostrWalletStore((s) => s.resetState);
  const walletService = useNostrWalletStore((s) => s.walletService);

  const {
    isOpen: isAlgorithmHelperOpen,
    onOpen: onAlgorithmHelperOpen,
    onClose: onAlgorithmHelperClose,
  } = useDisclosure();
  const [patreonReturnResult, setPatreonReturnResult] = useState("");

  const {
    isOpen: isInstallModalOpen,
    onOpen: onInstallModalOpen,
    onClose: onInstallModalClose,
  } = useDisclosure();

  const {
    isOpen: isBitcoinModeOpen,
    onOpen: onBitcoinModeOpen,
    onClose: onBitcoinModeClose,
  } = useDisclosure();

  const {
    isOpen: isRoxModalOpen,
    onOpen: onRoxModalOpen,
    onClose: onRoxModalClose,
  } = useDisclosure();

  const {
    isOpen: isSocialWalletOpen,
    onOpen: onSocialWalletOpen,
    onClose: onSocialWalletClose,
  } = useDisclosure();

  const {
    isOpen: isFeedbackOpen,
    onOpen: onFeedbackOpen,
    onClose: onFeedbackClose,
  } = useDisclosure();

  const {
    isOpen: isTranscriptOpen,
    onOpen: onTranscriptOpen,
    onClose: onTranscriptClose,
  } = useDisclosure();

  const {
    isOpen: isAnalyticsOpen,
    onOpen: onAnalyticsOpen,
    onClose: onAnalyticsClose,
  } = useDisclosure();

  const {
    isOpen: isCareerAgentOpen,
    onOpen: onCareerAgentOpen,
    onClose: onCareerAgentClose,
  } = useDisclosure();

  const {
    isOpen: isStudyGuideModalOpen,
    onOpen: onStudyGuideModalOpen,
    onClose: onStudyGuideModalClose,
  } = useDisclosure();

  const {
    isOpen: isLangOpen,
    onOpen: onLangOpen,
    onClose: onLangClose,
  } = useDisclosure();

  const {
    isOpen: isThemeOpen,
    onOpen: onThemeOpen,
    onClose: onThemeClose,
  } = useDisclosure();

  const {
    isOpen: isIdentityModalOpen,
    onOpen: onIdentityModalOpen,
    onClose: onIdentityModalClose,
  } = useDisclosure();

  const {
    isOpen: isSubscriptionOpen,
    onOpen: onSubscriptionOpen,
    onClose: onSubscriptionClose,
  } = useDisclosure();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const returnedThroughRoute =
      location.pathname !== "/subscription" &&
      params.get(PATREON_MODAL_RETURN_PARAM) === "1";
    const shouldReopen = shouldReopenPatreonModal();
    if (!returnedThroughRoute && !shouldReopen) return;

    const storedReturn = shouldReopen ? consumePatreonModalReturn() : null;
    setPatreonReturnResult(
      params.get(PATREON_MODAL_RESULT_PARAM) || storedReturn?.result || "",
    );

    onSubscriptionOpen();
    if (returnedThroughRoute) {
      params.delete(PATREON_MODAL_RETURN_PARAM);
      params.delete(PATREON_MODAL_RESULT_PARAM);
      navigate(
        {
          pathname: location.pathname,
          search: params.toString() ? `?${params.toString()}` : "",
          hash: location.hash,
        },
        { replace: true },
      );
    }
  }, [
    location.hash,
    location.key,
    location.pathname,
    location.search,
    navigate,
    onSubscriptionOpen,
  ]);

  const handleSubscriptionClose = () => {
    clearPatreonModalReopen();
    setPatreonReturnResult("");
    onSubscriptionClose();
  };

  // const [interval, setIntervalState] = useState(2880);

  const handleToggle = async () => {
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

  useEffect(() => {
    if (isSignedIn && localStorage.getItem("local_npub")?.length > 0) {
      const userDocRef = doc(
        database,
        "users",
        localStorage.getItem("local_npub"),
      );
      updateDoc(userDocRef, {
        language: userLanguage,
      });
    }
  }, [userLanguage]);

  // Manually focus the first button when the drawer opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        firstButtonRef.current?.focus();
      }, 0);
    }
  }, [isOpen]);
  const handleLanguageSelect = async (value) => {
    setUserLanguage(value);
    localStorage.setItem("userLanguage", value);
    const npub = localStorage.getItem("local_npub");
    if (npub) {
      const userDoc = doc(database, "users", npub);
      await updateDoc(userDoc, { language: value });
    }
    // onLangClose();
  };

  const handleToggleAllowPosts = async (e) => {
    soundManager.resume();
    soundManager.play("modeSwitch");
    const newValue = e.target.checked;
    setAllowPosts(newValue);
    const npub = localStorage.getItem("local_npub");
    if (npub) {
      const userDocRef = doc(database, "users", npub);
      await updateDoc(userDocRef, { allowPosts: newValue });
    }
  };

  const handleToggleAdaptiveLearning = async (e) => {
    soundManager.resume();
    soundManager.play("modeSwitch");
    const newValue = e.target.checked;
    setIsAdaptiveLearning(newValue);
    const npub = localStorage.getItem("local_npub");
    if (npub) {
      const userDocRef = doc(database, "users", npub);
      await updateDoc(userDocRef, { isAdaptiveLearning: newValue });
    }
  };

  const handleToggleSound = (e) => {
    soundManager.resume();
    soundManager.play("modeSwitch");
    setSoundEnabled(e.target.checked);
  };

  const handleCopyKeys = (id) => {
    if (id) {
      const keys = id; // replace with actual keys
      navigator.clipboard.writeText(keys);
      toast({
        title: translation[userLanguage]["toast.title.idCopied"],
        description: translation[userLanguage]["toast.description.idCopied"],
        status: "info",
        duration: 1000,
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
              {translation[userLanguage]["toast.title.idCopied"]}
            </Text>
            <Text>
              {translation[userLanguage]["toast.description.idCopied"]}
            </Text>
          </Box>
        ),
      });
    } else {
      const keys = localStorage.getItem("local_nsec"); // replace with actual keys
      navigator.clipboard.writeText(keys);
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
    }
  };

  const menuButton = (
    <IconButton
      ref={btnRef}
      icon={<IoAppsOutline />}
      {...getInstantSurfacePressProps(menuPressRef, "settings", onOpen)}
      boxShadow="0.5px 0.5px 1px 0px rgba(0,0,0,0.75)"
      position="fixed"
      top={4}
      right={4}
      bg="appSurface"
      color="appText"
      borderWidth="1px"
      borderColor="appBorder"
      _hover={{ bg: "appSurfaceMuted" }}
      zIndex={1000}
      aria-label="Settings"
    />
  );

  return (
    <>
      {showFixedTrigger && isSignedIn && localStorage.getItem("local_npub")
        ? menuButton
        : null}
      {/* {isSignedIn && testIsMatch ? (
        <IconButton
          ref={btnRef}
          icon={<FaBitcoin />}
          onClick={onBitcoinModeOpen}
          // variant="outline"
          boxShadow="0px 1px 1px 2px lightgray"
          position="fixed"
          // color="orange"
          top={16}
          right={4}
          style={{ backgroundColor: "white", zIndex: 1000 }}
          aria-label="Bitcoin"
        />
      ) : null} */}
      <Drawer
        position="absolute"
        isOpen={isOpen}
        placement="right"
        onClose={onClose}
        finalFocusRef={btnRef}
        autoFocus={false} // Prevent Drawer from auto-focusing
        blockScrollOnMount={false}
      >
        <DrawerOverlay motionProps={nativeOverlayMotionProps} />
        <DrawerContent
          motionProps={nativeRightDrawerMotionProps}
          bg="appSurfaceElevated"
          color="appText"
        >
          <DrawerCloseButton />
          <DrawerHeader>
            {translation?.[userLanguage]?.["settings.title"]}
          </DrawerHeader>
          <DrawerBody pb={6}>
            <VStack spacing={4}>
              <HStack width="100%" align="stretch">
                <Button
                  {...secondaryMenuButtonProps}
                  display="flex"
                  flex="1"
                  tabIndex={0}
                  onMouseDown={() => {
                    handleCopyKeys(localStorage.getItem("local_npub") || "");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      handleCopyKeys(localStorage.getItem("local_npub") || "");
                    }
                  }}
                >
                  {/* <div style={{ width: "min-content" }}>
                    <CopyButtonIcon color="black" />
                  </div>
                  &nbsp; */}
                  <HStack>
                    <FaRegUser />
                    <span>{translation[userLanguage]["yourID"]}</span>
                  </HStack>
                </Button>

                <Button
                  {...secondaryMenuButtonProps}
                  display="flex"
                  flex="1"
                  tabIndex={0}
                  onMouseDown={() => {
                    handleCopyKeys();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      handleCopyKeys();
                    }
                  }}
                >
                  {/* <div style={{ width: "min-content" }}>
                    <CopyButtonIcon color="black" />
                  </div>
                  &nbsp; */}
                  <div>
                    🔑 {translation[userLanguage]["button.secretKey"]}
                    {/* <b>{translation[userLanguage]["yourID"]}</b> */}
                    {/* &nbsp;
                  {localStorage?.getItem("local_npub")?.substr(0, 16) || ""} */}
                  </div>
                </Button>
              </HStack>

              <FormControl display="flex" alignItems="center" width="100%">
                <HStack flex="1" spacing={2}>
                  <FormLabel
                    htmlFor="allow-posts-menu-switch"
                    mb="0"
                    color="appText"
                    cursor="pointer"
                  >
                    {translation[userLanguage]?.["tag.allowPosting"] ||
                      "Allow posts"}
                  </FormLabel>
                  <IconButton
                    aria-label={
                      translation[userLanguage]?.[
                        "settings.decentralizedIdentity.infoLabel"
                      ] ||
                      (userLanguage?.includes("es")
                        ? "Acerca de la identidad descentralizada"
                        : "About decentralized identity")
                    }
                    icon={<IoInformationCircleOutline fontSize="16px" />}
                    size="xs"
                    minWidth="24px"
                    width="24px"
                    height="24px"
                    borderRadius="full"
                    variant="outline"
                    borderColor="appBorderStrong"
                    onClick={onIdentityModalOpen}
                  />
                </HStack>
                <Switch
                  id="allow-posts-menu-switch"
                  isChecked={allowPosts}
                  onChange={handleToggleAllowPosts}
                  colorScheme="pink"
                />
              </FormControl>

              <FormControl display="flex" alignItems="center" width="100%">
                <HStack flex="1" spacing={2}>
                  <FormLabel
                    htmlFor="adaptive-learning-menu-switch"
                    mb="0"
                    color="appText"
                  >
                    {
                      translation[userLanguage][
                        "settings.button.adaptiveLearning"
                      ]
                    }
                  </FormLabel>
                  <Tooltip
                    label={
                      userLanguage?.includes("es")
                        ? "Muestra sugerencias y ejemplos personalizados según tu progreso después de cada ejercicio."
                        : "Shows personalized suggestions and examples based on your progress after each exercise."
                    }
                    hasArrow
                    placement="top"
                    closeOnClick={false}
                    px={3}
                    py={2}
                    borderRadius="lg"
                    bg="appSurfaceElevated"
                    color="appText"
                    borderWidth="2px"
                    borderStyle="solid"
                    borderColor={overlayBorderColor}
                    boxShadow="none"
                  >
                    <IconButton
                      aria-label={
                        userLanguage?.includes("es")
                          ? "Acerca del aprendizaje proactivo"
                          : "About proactive learning"
                      }
                      icon={
                        <Text as="span" fontSize="xs" fontWeight="bold">
                          ?
                        </Text>
                      }
                      size="xs"
                      minWidth="24px"
                      width="24px"
                      height="24px"
                      borderRadius="full"
                      variant="outline"
                      borderColor="appBorderStrong"
                    />
                  </Tooltip>
                </HStack>
                <Switch
                  id="adaptive-learning-menu-switch"
                  isChecked={isAdaptiveLearning}
                  onChange={handleToggleAdaptiveLearning}
                  colorScheme="pink"
                />
              </FormControl>

              <FormControl display="flex" alignItems="center" width="100%">
                <FormLabel
                  htmlFor="sound-effects-menu-switch"
                  mb="0"
                  flex="1"
                  color="appText"
                >
                  Sound effects
                </FormLabel>
                <Switch
                  id="sound-effects-menu-switch"
                  isChecked={soundEnabled}
                  onChange={handleToggleSound}
                  colorScheme="pink"
                />
              </FormControl>

              {onToggleSchool ? (
                <Button
                  {...secondaryMenuButtonProps}
                  p={1.5}
                  h="auto"
                  minH="48px"
                  overflow="hidden"
                  aria-label={
                    userLanguage?.includes("es")
                      ? schoolOn
                        ? "Cambiar a Versión clásica"
                        : "Cambiar a Versión juego"
                      : schoolOn
                        ? "Switch to Classic Version"
                        : "Switch to Game Version"
                  }
                  onClick={() => {
                    soundManager.resume();
                    soundManager.play("modeSwitch");
                    onToggleSchool();
                    onClose();
                  }}
                >
                  <Box
                    display="grid"
                    gridTemplateColumns="1fr auto 1fr"
                    alignItems="center"
                    gap={1}
                    width="100%"
                  >
                    <Text
                      as="span"
                      minW={0}
                      px={2}
                      py={2}
                      borderRadius="lg"
                      fontSize="xs"
                      lineHeight="1.2"
                      textAlign="center"
                      whiteSpace="nowrap"
                      overflow="hidden"
                      textOverflow="ellipsis"
                      fontWeight={!schoolOn ? "700" : "600"}
                      bg={!schoolOn ? primaryMenuButtonBg : "transparent"}
                      color={
                        !schoolOn ? primaryMenuButtonColor : "appTextMuted"
                      }
                      transition="all 150ms ease"
                    >
                      {userLanguage?.includes("es")
                        ? "Versión clásica"
                        : "Classic Version"}
                    </Text>
                    <Text
                      as="span"
                      color="appTextMuted"
                      fontSize="xs"
                      fontWeight="700"
                      px={0.5}
                      aria-hidden="true"
                    >
                      ↔
                    </Text>
                    <Text
                      as="span"
                      minW={0}
                      px={2}
                      py={2}
                      borderRadius="lg"
                      fontSize="xs"
                      lineHeight="1.2"
                      textAlign="center"
                      whiteSpace="nowrap"
                      overflow="hidden"
                      textOverflow="ellipsis"
                      fontWeight={schoolOn ? "700" : "600"}
                      bg={schoolOn ? primaryMenuButtonBg : "transparent"}
                      color={schoolOn ? primaryMenuButtonColor : "appTextMuted"}
                      transition="all 150ms ease"
                    >
                      {userLanguage?.includes("es")
                        ? "Versión juego"
                        : "Game Version"}
                    </Text>
                  </Box>
                </Button>
              ) : null}

              {/* <Button
                p={6}
                colorScheme="pink"
                background="pink.300"
                style={{ width: "100%" }}
                onMouseDown={onCareerAgentOpen}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onCareerAgentOpen();
                  }
                }}
              >
                Career Agent
              </Button> */}
              {/* <Button
                p={6}
                colorScheme="pink"
                background="pink.300"
                boxShadow="1px 1px 2px 0px rgba(207, 128, 197,0.75)"
                style={{ width: "100%" }}
                onMouseDown={onBitcoinModeOpen}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    handleCopyKeys();
                  }
                }}
              >
                <FaBitcoin />
                &nbsp;
                {translation[userLanguage]["settings.button.bitcoinMode"]}
              </Button> */}

              {PATREON_AUTH_ENABLED ? (
                <Button
                  {...secondaryMenuButtonProps}
                  borderWidth="3px"
                  borderColor="#e6d18c"
                  boxShadow="0 8px 18px rgba(184, 148, 44, 0.1)"
                  onClick={onSubscriptionOpen}
                >
                  {userLanguage === "es" ? "Suscripción" : "Subscription"}
                </Button>
              ) : localStorage.getItem("passcode") !==
                import.meta.env.VITE_PATREON_PASSCODE ? (
                <Button
                  {...secondaryMenuButtonProps}
                  color="#2e2200"
                  fontWeight="700"
                  bgGradient="linear(to-r, #f6e7b6 0%,rgb(248, 233, 137) 50%,rgb(248, 234, 108) 100%)"
                  border="1px solid #c4a035"
                  boxShadow="0 12px 24px rgba(161, 128, 36, 0.22)"
                  _hover={{ opacity: 0.98, transform: "translateY(-1px)" }}
                  _active={{ opacity: 0.95, transform: "translateY(0)" }}
                  onMouseDown={() =>
                    window.open("https://subscribe.piyali.app/membership")
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      window.open("https://subscribe.piyali.app/membership");
                    }
                  }}
                >
                  {translation[userLanguage]["settings.button.patreon"]}
                </Button>
              ) : null}

              <Button
                {...primaryMenuButtonProps}
                onClick={onLangOpen}
                ref={firstButtonRef}
              >
                {translation[userLanguage]["settings.button.changeLanguage"]}
              </Button>

              <Button {...primaryMenuButtonProps} onClick={onThemeOpen}>
                {userLanguage?.includes("es") ? "Cambiar tema" : "Change Theme"}
              </Button>

              <Button
                {...primaryMenuButtonProps}
                onMouseDown={onStudyGuideModalOpen}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onStudyGuideModalOpen();
                  }
                }}
              >
                {translation[userLanguage]["settings.button.studyGuide"]}
              </Button>
              {/* Analytics button temporarily hidden while the feature is in progress.
              <Button
                {...primaryMenuButtonProps}
                onClick={onAnalyticsOpen}
                onMouseDown={onAnalyticsOpen}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onAnalyticsOpen();
                  }
                }}
              >
                📊 {translation[userLanguage]?.["settings.button.analytics"] || "Analytics"}
              </Button>
              */}
              <Button
                {...primaryMenuButtonProps}
                onMouseDown={onTranscriptOpen}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onTranscriptOpen();
                  }
                }}
              >
                {translation[userLanguage]["settings.button.transcript"]}
              </Button>

              <Button
                {...primaryMenuButtonProps}
                onMouseDown={onInstallModalOpen}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onInstallModalOpen();
                  }
                }}
              >
                {translation[userLanguage]["installApp"]}
              </Button>
              <Button
                {...secondaryMenuButtonProps}
                onMouseDown={onSocialWalletOpen}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onSocialWalletOpen();
                  }
                }}
              >
                {translation[userLanguage]["settings.button.socialWallet"]}
              </Button>
              {/* Open Tutor (GPT) is outdated and no longer supported.
              <Button
                {...secondaryMenuButtonProps}
                // as="a"

                onClick={() => {
                  window.open(
                    "https://chatgpt.com/g/g-LPoMAiBoa-robots-building-education",
                  );
                }}
              >
                {translation[userLanguage]["settings.button.tutorGPT"]}
              </Button>
              */}

              <Button
                {...ghostMenuButtonProps}
                onMouseDown={() => {
                  onClose();
                  navigate("/about");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onClose();
                    navigate("/about");
                  }
                }}
              >
                {translation[userLanguage]["button.about"]}
              </Button>
              <Button
                {...ghostMenuButtonProps}
                onMouseDown={() => {
                  // walletService.stop();
                  resetState();
                  const translateValue = localStorage.getItem("userLanguage");
                  localStorage.removeItem("local_nsec");
                  localStorage.removeItem("local_npub");
                  localStorage.removeItem("displayName");
                  if (translateValue) {
                    localStorage.setItem("userLanguage", translateValue);
                  }
                  onClose();
                  setView("buttons");
                  navigate("/");
                  window.location.reload();
                }}
                onKeyDown={(e) => {
                  // walletService.stop();
                  resetState();
                  setIsSignedIn(false);
                  if (e.key === "Enter" || e.key === " ") {
                    const translateValue = localStorage.getItem("userLanguage");
                    localStorage.removeItem("local_nsec");
                    localStorage.removeItem("local_npub");
                    if (translateValue) {
                      localStorage.setItem("userLanguage", translateValue);
                    }
                    onClose();
                    setView("buttons");

                    navigate("/");
                    window.location.reload();
                  }
                }}
              >
                {translation[userLanguage]["settings.button.signOut"]}
              </Button>
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      {isBitcoinModeOpen ? (
        <BitcoinModeModal
          isOpen={isBitcoinModeOpen}
          onClose={onBitcoinModeClose}
          userLanguage={userLanguage}
        />
      ) : null}

      {/* I dont think this is in use anymore */}
      {isRoxModalOpen ? (
        <RoxModal
          isOpen={isRoxModalOpen}
          userLanguage={userLanguage}
          onClose={onRoxModalClose}
        />
      ) : null}

      {isSocialWalletOpen ? (
        <SocialWalletModal
          isOpen={isSocialWalletOpen}
          onClose={onSocialWalletClose}
          userLanguage={userLanguage}
        />
      ) : null}
      {isAlgorithmHelperOpen ? (
        <AlgorithmHelper
          userLanguage={userLanguage}
          isOpen={isAlgorithmHelperOpen}
          onClose={onAlgorithmHelperClose}
          steps={steps}
          currentStep={currentStep}
        />
      ) : null}

      {/* not in use anymore */}
      {isFeedbackOpen ? (
        <FeedbackModal
          userLanguage={userLanguage}
          isOpen={isFeedbackOpen}
          onClose={onFeedbackClose}
        />
      ) : null}

      {isTranscriptOpen ? (
        <TranscriptModal
          userLanguage={userLanguage}
          isOpen={isTranscriptOpen}
          onClose={onTranscriptClose}
          step={step}
        />
      ) : null}

      {isAnalyticsOpen ? (
        <AnalyticsModal
          userLanguage={userLanguage}
          isOpen={isAnalyticsOpen}
          onClose={onAnalyticsClose}
          steps={steps}
        />
      ) : null}

      {isInstallModalOpen ? (
        <InstallAppModal
          userLanguage={userLanguage}
          isOpen={isInstallModalOpen}
          onClose={onInstallModalClose}
        />
      ) : null}

      {isCareerAgentOpen ? (
        <CareerAgent
          userLanguage={userLanguage}
          isOpen={isCareerAgentOpen}
          onClose={onCareerAgentClose}
        />
      ) : null}

      {isStudyGuideModalOpen ? (
        <StudyGuideModal
          isOpen={isStudyGuideModalOpen}
          onClose={onStudyGuideModalClose}
          content={steps[userLanguage][0].question.metaData}
          userLanguage={userLanguage}
        />
      ) : null}

      {isLangOpen ? (
        <ChangeLanguageModal
          userLanguage={userLanguage}
          isOpen={isLangOpen}
          onClose={onLangClose}
          onSelect={handleLanguageSelect}
        />
      ) : null}

      {isThemeOpen ? (
        <ThemeModal
          userLanguage={userLanguage}
          isOpen={isThemeOpen}
          onClose={onThemeClose}
        />
      ) : null}

      {isIdentityModalOpen ? (
        <DecentralizedIdentityModal
          userLanguage={userLanguage}
          isOpen={isIdentityModalOpen}
          onClose={onIdentityModalClose}
        />
      ) : null}

      {isSubscriptionOpen ? (
        <PatreonSubscriptionSettingsModal
          isOpen={isSubscriptionOpen}
          onClose={handleSubscriptionClose}
          appLanguage={userLanguage}
          onAuthorized={onPatreonAuthorized}
          returnResult={patreonReturnResult}
          passes={passes}
        />
      ) : null}

      {isTeamsOpen ? (
        <SocialFeedModal
          isOpen={isTeamsOpen}
          onClose={closeTeams}
          currentStep={currentStep}
          userLanguage={userLanguage}
        />
      ) : null}
    </>
  );
};

export default React.memo(SettingsMenu);

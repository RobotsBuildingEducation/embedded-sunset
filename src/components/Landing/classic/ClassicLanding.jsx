import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Divider,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  IconButton,
  Input,
  Switch,
  Text,
  VStack,
  useColorMode,
  useColorModeValue,
  useToken,
} from "@chakra-ui/react";
import { motion, useReducedMotion } from "framer-motion";
import { FaMoon, FaSun } from "react-icons/fa";
import VoiceOrbNext from "../../VoiceOrbNext/VoiceOrbNext.jsx";
import VoiceOrbLoader from "../../VoiceOrbNext/VoiceOrbLoader.jsx";
import { translation } from "../../../utility/translation.jsx";
import { useSignupInviteCode } from "../../../hooks/useInviteCodeField.js";
import { INVITE_PASSES_ENABLED } from "../../../utils/invitePassConfig.js";
import { isNsecSecretKey } from "../../../utils/nostrKeyInput.js";
import SignupInviteCode from "../../GuestPasses/SignupInviteCode.jsx";
import ClassicLandingSections from "./ClassicLandingSections.jsx";
import ClassicSignupModal from "./ClassicSignupModal.jsx";

const hexToRgba = (hex, alpha = 1) => {
  if (!hex) return "";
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

const SecretKeyDetectedMessage = ({ userLanguage }) => (
  <Text role="alert" color="red.500" fontSize="sm" maxWidth="320px">
    {userLanguage === "es"
      ? "Clave secreta detectada. Usa "
      : "Secret key detected. Use "}
    <Text as="strong" fontWeight="bold">
      {translation[userLanguage]["landing.button.signIn"]}
    </Text>{" "}
    {userLanguage === "es" ? "en su lugar" : "instead"}
  </Text>
);

const ClassicThemeToggle = ({ colorMode, onToggle, fixed = false }) => {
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

const LandingHeader = ({
  brand,
  colorMode,
  colorScheme,
  createLabel,
  signInLabel,
  isScrolled,
  showActions,
  isCreatingAccount,
  onCreateAccount,
  onSignIn,
  onToggleTheme,
}) => (
  <Box
    as="header"
    position="fixed"
    top={0}
    left={0}
    right={0}
    zIndex="popover"
    px={{ base: 2.5, md: 5 }}
    py={{ base: 2, md: 2.5 }}
    bg={isScrolled ? "appBg" : "transparent"}
    borderBottom="1px solid"
    borderColor={isScrolled ? "appBorder" : "transparent"}
    boxShadow="none"
    sx={{
      backdropFilter: isScrolled ? "blur(18px)" : "none",
      WebkitBackdropFilter: isScrolled ? "blur(18px)" : "none",
      transition: "background-color 180ms ease, border-color 180ms ease",
    }}
  >
    <HStack minH={{ base: "40px", md: "44px" }} justify="space-between">
      <HStack spacing={{ base: 1.5, md: 2.5 }} minW={0} textAlign="left">
        <Box width="42px" height="42px" flex="0 0 auto" overflow="hidden">
          <VoiceOrbNext size={42} centered={false} force3D />
        </Box>
        <Text
          display={showActions ? { base: "none", md: "block" } : "block"}
          fontSize={{ base: "11px", sm: "13px", md: "14px" }}
          fontWeight="700"
          lineHeight="1.05"
          letterSpacing="-0.01em"
          whiteSpace="nowrap"
        >
          {brand === "Robots Building Education" ? (
            <>
              <Text as="span" display="block">
                Robots
              </Text>
              <Text as="span" display="block">
                Building
              </Text>
              <Text as="span" display="block">
                Education
              </Text>
            </>
          ) : (
            brand
          )}
        </Text>
      </HStack>

      <HStack spacing={{ base: 1, md: 2 }} justify="flex-end">
        {showActions ? (
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
          >
            <HStack spacing={{ base: 1, md: 2 }}>
              <Button
                size="sm"
                height="32px"
                minHeight="32px"
                colorScheme={colorScheme}
                onClick={onCreateAccount}
                isDisabled={isCreatingAccount}
                px={{ base: 2, sm: 3, md: 4 }}
                fontSize={{ base: "10px", sm: "xs", md: "sm" }}
                whiteSpace="nowrap"
              >
                {createLabel}
              </Button>
              <Button
                size="sm"
                height="32px"
                minHeight="32px"
                colorScheme="pink"
                variant="outline"
                bg="appAccentSoft"
                borderColor="appBorder"
                onClick={onSignIn}
                px={{ base: 2, sm: 3, md: 4 }}
                fontSize={{ base: "10px", sm: "xs", md: "sm" }}
                whiteSpace="nowrap"
              >
                {signInLabel}
              </Button>
            </HStack>
          </motion.div>
        ) : null}

        <ClassicThemeToggle colorMode={colorMode} onToggle={onToggleTheme} />
      </HStack>
    </HStack>
  </Box>
);

const CODING_BUILD_MODULES = [
  { x: 66, y: 104, width: 154, height: 64, delay: 0 },
  { x: 980, y: 100, width: 154, height: 64, delay: 0.7 },
  { x: 48, y: 574, width: 162, height: 66, delay: 1.4 },
  { x: 990, y: 570, width: 162, height: 66, delay: 0.4 },
];

const CODING_BUILD_ROUTES = [
  {
    d: "M220 136 H305 V78 H470",
    points: [
      ["18.3%", "17%"],
      ["25.4%", "17%"],
      ["25.4%", "9.75%"],
      ["39.2%", "9.75%"],
    ],
    duration: 7.5,
    delay: 0,
  },
  {
    d: "M980 132 H900 V74 H735",
    points: [
      ["81.7%", "16.5%"],
      ["75%", "16.5%"],
      ["75%", "9.25%"],
      ["61.25%", "9.25%"],
    ],
    duration: 8.5,
    delay: 1.1,
  },
  {
    d: "M210 607 H292 V720 H478",
    points: [
      ["17.5%", "75.9%"],
      ["24.3%", "75.9%"],
      ["24.3%", "90%"],
      ["39.8%", "90%"],
    ],
    duration: 9.5,
    delay: 0.6,
  },
  {
    d: "M990 603 H910 V716 H732",
    points: [
      ["82.5%", "75.4%"],
      ["75.8%", "75.4%"],
      ["75.8%", "89.5%"],
      ["61%", "89.5%"],
    ],
    duration: 8,
    delay: 1.7,
  },
  {
    d: "M142 168 V306 H62 V476 H210",
    points: [
      ["11.8%", "21%"],
      ["11.8%", "38.25%"],
      ["5.2%", "38.25%"],
      ["5.2%", "59.5%"],
      ["17.5%", "59.5%"],
    ],
    duration: 10,
    delay: 2.2,
  },
  {
    d: "M1058 164 V302 H1138 V470 H990",
    points: [
      ["88.2%", "20.5%"],
      ["88.2%", "37.75%"],
      ["94.8%", "37.75%"],
      ["94.8%", "58.75%"],
      ["82.5%", "58.75%"],
    ],
    duration: 9,
    delay: 0.9,
  },
];

const CODING_BUILD_NODES = [
  { cx: 305, cy: 78, delay: 0 },
  { cx: 430, cy: 78, delay: 0.8 },
  { cx: 900, cy: 74, delay: 1.4 },
  { cx: 765, cy: 74, delay: 0.4 },
  { cx: 292, cy: 720, delay: 1.8 },
  { cx: 450, cy: 720, delay: 1.1 },
  { cx: 910, cy: 716, delay: 0.5 },
  { cx: 755, cy: 716, delay: 1.6 },
  { cx: 62, cy: 306, delay: 1 },
  { cx: 1138, cy: 302, delay: 2 },
];

const CodingHeroBackdrop = ({ themeColor }) => {
  const prefersReducedMotion = useReducedMotion();
  const { colorMode } = useColorMode();
  const accentToken =
    colorMode === "dark" ? `${themeColor}.300` : `${themeColor}.500`;
  const [accentColor] = useToken("colors", [accentToken]);
  const gridColor = hexToRgba(accentColor, colorMode === "dark" ? 0.12 : 0.1);
  const pathColor = hexToRgba(accentColor, colorMode === "dark" ? 0.28 : 0.2);
  const moduleFill =
    colorMode === "dark" ? "rgba(8, 15, 32, 0.28)" : "rgba(255, 252, 247, 0.3)";

  return (
    <Box
      aria-hidden="true"
      position="absolute"
      inset={0}
      overflow="hidden"
      pointerEvents="none"
    >
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : { backgroundPosition: ["0px 0px", "72px 72px"] }
        }
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        style={{
          position: "absolute",
          inset: "-15%",
          backgroundImage: `linear-gradient(${gridColor} 1px, transparent 1px), linear-gradient(90deg, ${gridColor} 1px, transparent 1px)`,
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse 82% 72% at 50% 48%, black 30%, transparent 82%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 82% 72% at 50% 48%, black 30%, transparent 82%)",
        }}
      />

      <Box
        position="absolute"
        inset={0}
        background={`radial-gradient(circle at 50% 45%, ${hexToRgba(
          accentColor,
          colorMode === "dark" ? 0.09 : 0.07,
        )} 0%, transparent 42%)`}
      />

      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : { x: ["-5vw", "105vw"], opacity: [0, 0.36, 0] }
        }
        transition={{ duration: 11, repeat: Infinity, ease: "linear" }}
        style={{
          position: "absolute",
          top: "8%",
          bottom: "8%",
          width: "1px",
          background: `linear-gradient(to bottom, transparent, ${hexToRgba(
            accentColor,
            0.55,
          )}, transparent)`,
        }}
      />

      <Box
        as="svg"
        position="absolute"
        inset={0}
        width="100%"
        height="100%"
        viewBox="0 0 1200 800"
        preserveAspectRatio="none"
        display="block"
        opacity={{ base: 0.68, md: 1 }}
      >
        {CODING_BUILD_ROUTES.map((route) => (
          <path
            key={route.d}
            d={route.d}
            fill="none"
            stroke={pathColor}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {CODING_BUILD_MODULES.map((module) => (
          <motion.g
            key={`${module.x}-${module.y}`}
            animate={
              prefersReducedMotion ? undefined : { opacity: [0.28, 0.62, 0.28] }
            }
            transition={{
              duration: 4.5,
              delay: module.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <rect
              x={module.x}
              y={module.y}
              width={module.width}
              height={module.height}
              rx="14"
              fill={moduleFill}
              stroke={pathColor}
              strokeWidth="1.5"
            />
            {[0, 1, 2].map((index) => (
              <rect
                key={index}
                x={module.x + 16 + index * 22}
                y={module.y + 16}
                width="12"
                height="12"
                rx="3"
                fill={index === 1 ? accentColor : "transparent"}
                fillOpacity={index === 1 ? 0.45 : 0}
                stroke={pathColor}
              />
            ))}
            <line
              x1={module.x + 16}
              y1={module.y + 44}
              x2={module.x + module.width - 24}
              y2={module.y + 44}
              stroke={pathColor}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle
              cx={module.x}
              cy={module.y + module.height / 2}
              r="4"
              fill={accentColor}
              fillOpacity="0.7"
            />
          </motion.g>
        ))}
      </Box>

      {CODING_BUILD_NODES.map((node) => (
        <Box
          key={`${node.cx}-${node.cy}`}
          position="absolute"
          left={`${node.cx / 12}%`}
          top={`${node.cy / 8}%`}
          transform="translate(-50%, -50%)"
          width={{ base: "5px", md: "7px" }}
          height={{ base: "5px", md: "7px" }}
        >
          <motion.div
            animate={
              prefersReducedMotion
                ? { scale: 1, opacity: 0.3 }
                : { scale: [0.75, 1.25, 0.75], opacity: [0.2, 0.65, 0.2] }
            }
            transition={{
              duration: 3.6,
              delay: node.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "999px",
              background: accentColor,
            }}
          />
        </Box>
      ))}

      {!prefersReducedMotion
        ? CODING_BUILD_ROUTES.map((route) => (
            <motion.div
              key={`packet-${route.d}`}
              initial={{
                left: route.points[0][0],
                top: route.points[0][1],
              }}
              animate={{
                left: route.points.map(([left]) => left),
                top: route.points.map(([, top]) => top),
                opacity: [0, 0.9, 0.9, 0],
              }}
              transition={{
                duration: route.duration,
                delay: route.delay,
                repeat: Infinity,
                ease: "linear",
              }}
              style={{
                position: "absolute",
                width: 0,
                height: 0,
              }}
            >
              <Box
                width={{ base: "5px", md: "8px" }}
                height={{ base: "5px", md: "8px" }}
                borderRadius="full"
                background={accentColor}
                transform="translate(-50%, -50%)"
              />
            </motion.div>
          ))
        : null}
    </Box>
  );
};

export function ClassicLanding({
  brand,
  themeColor,
  userLanguage,
  onLanguageChange,
  colorMode,
  onToggleTheme,
  chapters,
  questionsAnswered,
  questionCountUnavailable,
  view,
  onViewChange,
  userName,
  setUserName,
  onCreateAccount,
  secretKey,
  setSecretKey,
  onSignIn,
  onExtensionSignIn,
  isCreatingAccount,
  isSigningIn,
  loadingMessage,
  errorMessage,
}) {
  const landingHeroRef = useRef(null);
  const inviteCode = useSignupInviteCode();
  const isSigningUp = view === "createAccount";
  const isPageShown = view === "buttons" || isSigningUp;
  const [isLandingHeaderScrolled, setIsLandingHeaderScrolled] = useState(false);
  const [showLandingHeaderActions, setShowLandingHeaderActions] =
    useState(false);
  const landingHeroAccentColor = useColorModeValue(
    `${themeColor}.600`,
    `${themeColor}.300`,
  );
  const secretKeyDetected = isNsecSecretKey(userName);
  const landingTranslationMap = translation[userLanguage] || translation.en;

  useEffect(() => {
    if (!isPageShown) {
      setIsLandingHeaderScrolled(false);
      setShowLandingHeaderActions(false);
      return undefined;
    }

    let frameId = 0;
    const updateLandingHeader = () => {
      frameId = 0;
      setIsLandingHeaderScrolled(window.scrollY > 4);
      const hero = landingHeroRef.current;
      if (!hero) {
        setShowLandingHeaderActions(false);
        return;
      }
      setShowLandingHeaderActions(hero.getBoundingClientRect().bottom <= 96);
    };
    const scheduleLandingHeaderUpdate = () => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(updateLandingHeader);
    };

    updateLandingHeader();
    window.addEventListener("scroll", scheduleLandingHeaderUpdate, {
      passive: true,
    });
    window.addEventListener("resize", scheduleLandingHeaderUpdate);

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", scheduleLandingHeaderUpdate);
      window.removeEventListener("resize", scheduleLandingHeaderUpdate);
    };
  }, [isPageShown]);

  const handleHeroCreate = () => onCreateAccount(userName);
  // Friends with an invite code need somewhere to enter it. Until invites are
  // on, the header still creates the account in one click.
  const handleHeaderCreate = () => {
    if (INVITE_PASSES_ENABLED) onViewChange("createAccount");
    else onCreateAccount("");
  };

  return (
    <div className="classic-landing">
      {isPageShown ? (
        <LandingHeader
          brand={brand}
          colorMode={colorMode}
          colorScheme={themeColor}
          createLabel={translation[userLanguage]["landing.button.telemetry"]}
          signInLabel={translation[userLanguage]["landing.button.signIn"]}
          isScrolled={isLandingHeaderScrolled}
          showActions={showLandingHeaderActions}
          isCreatingAccount={isCreatingAccount}
          onCreateAccount={handleHeaderCreate}
          onSignIn={() => onViewChange("signIn")}
          onToggleTheme={onToggleTheme}
        />
      ) : (
        <ClassicThemeToggle
          colorMode={colorMode}
          onToggle={onToggleTheme}
          fixed
        />
      )}

      {isPageShown && (
        <>
          <Box
            as="section"
            ref={landingHeroRef}
            minH={{ base: "92dvh", md: "88dvh" }}
            width="100%"
            display="flex"
            alignItems="center"
            justifyContent="center"
            px={{ base: 5, md: 8 }}
            pt={{ base: 24, md: 28 }}
            pb={{ base: 14, md: 16 }}
            position="relative"
            overflow="hidden"
          >
            <CodingHeroBackdrop themeColor={themeColor} />

            <VStack
              spacing={{ base: 5, md: 6 }}
              width="100%"
              maxWidth="780px"
              position="relative"
              zIndex={1}
            >
              {isCreatingAccount ? (
                <Text
                  fontSize="sm"
                  backgroundColor="appSurface"
                  color="appText"
                  fontWeight="bold"
                  borderRadius="12px"
                  px={4}
                  py={3}
                >
                  {loadingMessage}
                </Text>
              ) : null}

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
              >
                <Heading
                  as="h1"
                  fontSize="clamp(2.5rem, 7vw, 4.75rem)"
                  fontWeight="600"
                  lineHeight="1.04"
                  letterSpacing="-0.045em"
                >
                  {landingTranslationMap["landing.hero.title"] ||
                    "Your Personal"}
                  <br />
                  <Text as="span" color={landingHeroAccentColor}>
                    {landingTranslationMap["landing.hero.titleAccent"] ||
                      "Coding Tutor"}
                  </Text>
                </Heading>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 }}
              >
                <Text
                  fontSize={{ base: "md", md: "lg" }}
                  color="appTextMuted"
                  maxWidth="680px"
                  lineHeight="1.65"
                >
                  {landingTranslationMap["landing.hero.subtitle"] ||
                    "Learn the foundations of software engineering so you can build your ideas with coding agents quickly."}
                </Text>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2 }}
                style={{ width: "100%" }}
              >
                <VStack spacing={3} width="100%">
                  <Text fontSize="md" maxWidth="600px">
                    <b>
                      {translation[userLanguage]["createAccount.instructions"]}
                    </b>
                  </Text>

                  <Input
                    maxWidth="340px"
                    boxShadow="0.5px 0.5px 1px rgba(0,0,0,0.5)"
                    placeholder={
                      translation[userLanguage][
                        "createAccount.input.placeholder"
                      ]
                    }
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    backgroundColor="appSurface"
                  />

                  {secretKeyDetected ? (
                    <SecretKeyDetectedMessage userLanguage={userLanguage} />
                  ) : null}

                  <Button
                    onKeyDown={(e) =>
                      (e.key === "Enter" || e.key === " ") && handleHeroCreate()
                    }
                    onMouseDown={handleHeroCreate}
                    colorScheme={themeColor}
                    variant="outline"
                    isDisabled={userName.trim().length < 2 || secretKeyDetected}
                    width="150px"
                  >
                    {translation[userLanguage]["landing.button.telemetry"]}
                  </Button>
                  <Text fontSize="xs">{translation[userLanguage]["or"]}</Text>
                  <Button
                    colorScheme="pink"
                    backgroundColor="appAccentSoft"
                    variant="outline"
                    border="1px solid var(--chakra-colors-appBorder)"
                    minWidth="150px"
                    width="fit-content"
                    maxWidth="100%"
                    px={6}
                    onMouseDown={() => onViewChange("signIn")}
                    onKeyDown={(e) =>
                      (e.key === "Enter" || e.key === " ") &&
                      onViewChange("signIn")
                    }
                  >
                    {translation[userLanguage]["landing.button.signIn"]}
                  </Button>

                  {errorMessage && !isSigningUp ? (
                    <Text color="red.500" fontSize="sm" maxWidth="320px">
                      {errorMessage}
                    </Text>
                  ) : null}

                  <SignupInviteCode
                    invite={inviteCode}
                    userLanguage={userLanguage}
                  />

                  <FormControl
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    m={2}
                  >
                    <FormLabel htmlFor="classic-language-toggle" mb="0">
                      {
                        translation[userLanguage][
                          userLanguage === "en"
                            ? "languageToggle.english"
                            : "languageToggle.spanish"
                        ]
                      }
                    </FormLabel>
                    <Switch
                      colorScheme="pink"
                      id="classic-language-toggle"
                      isChecked={userLanguage === "es"}
                      onChange={onLanguageChange}
                      onKeyDown={(e) => e.key === "Enter" && onLanguageChange()}
                    />
                  </FormControl>
                </VStack>
              </motion.div>
            </VStack>
          </Box>

          <ClassicLandingSections
            userLanguage={userLanguage}
            chapters={chapters}
            questionsAnswered={questionsAnswered}
            questionCountUnavailable={questionCountUnavailable}
            userName={userName}
            setUserName={setUserName}
            onCreateAccount={handleHeroCreate}
            onSignIn={() => onViewChange("signIn")}
            isCreatingAccount={isCreatingAccount}
            errorMessage={isSigningUp ? "" : errorMessage}
            inviteCode={inviteCode}
          />
          {isSigningUp && (
            <ClassicSignupModal
              onClose={() => onViewChange("buttons")}
              userLanguage={userLanguage}
              colorScheme={themeColor}
              userName={userName}
              setUserName={setUserName}
              onCreateAccount={onCreateAccount}
              isCreatingAccount={isCreatingAccount}
              secretKeyWarning={
                secretKeyDetected ? (
                  <SecretKeyDetectedMessage userLanguage={userLanguage} />
                ) : null
              }
              errorMessage={errorMessage}
              inviteCode={inviteCode}
            />
          )}
        </>
      )}

      {view === "signIn" && (
        <VStack
          spacing={4}
          height="95vh"
          display="flex"
          flexDirection="column"
          justifyContent="center"
        >
          {isSigningIn ? (
            <VoiceOrbLoader
              size={96}
              label={translation[userLanguage]["loading"]}
            />
          ) : null}

          <Text fontSize="sm">
            {translation[userLanguage]["signIn.instructions"]}
          </Text>
          <Input
            backgroundColor="appSurface"
            placeholder={
              translation[userLanguage]["signIn.input.placeholder"]
            }
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            style={{
              maxWidth: 300,
              boxShadow: "0.5px 0.5px 1px 0px rgba(0,0,0,0.75)",
            }}
          />
          <HStack>
            <Button
              variant="outline"
              onMouseDown={() => onViewChange("buttons")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  onViewChange("buttons");
                }
              }}
            >
              {translation[userLanguage]["button.back"]}
            </Button>
            <Button
              onMouseDown={onSignIn}
              colorScheme="pink"
              backgroundColor="appAccentSoft"
              border="1px solid var(--chakra-colors-appBorder)"
              variant="outline"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  onSignIn();
                }
              }}
            >
              {translation[userLanguage]["landing.button.signIn"]}
            </Button>
          </HStack>

          <HStack width="100%" maxWidth="300px" alignItems="center" my={2}>
            <Divider borderColor="gray.400" />
            <Text fontSize="xs" color="gray.500" px={2} whiteSpace="nowrap">
              {translation[userLanguage]["signIn.or"] || "or"}
            </Text>
            <Divider borderColor="gray.400" />
          </HStack>

          <Button
            onMouseDown={onExtensionSignIn}
            colorScheme="purple"
            variant="solid"
            width="100%"
            maxWidth="300px"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                onExtensionSignIn();
              }
            }}
          >
            {translation[userLanguage]["signIn.nip07"] ||
              "Sign In With NIP-07 Extension"}
          </Button>

          {errorMessage ? (
            <Text color="red.500" fontSize="sm" maxWidth="320px">
              {errorMessage}
            </Text>
          ) : null}
        </VStack>
      )}
    </div>
  );
}

export default ClassicLanding;

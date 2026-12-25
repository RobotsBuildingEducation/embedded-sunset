/* eslint-disable react/prop-types */
import { useState } from "react";
import { Box, Center, useColorModeValue } from "@chakra-ui/react";
import { motion, useReducedMotion } from "framer-motion";
import { LuGift } from "react-icons/lu";
import RandomCharacter from "../../elements/RandomCharacter.jsx";
import { APP_SQUIRCLE_SHAPE } from "../../theme.js";
import { RobotPortrait } from "../Landing/RobotPortrait.jsx";
import CelebratingVoiceOrb from "./CelebratingVoiceOrb.jsx";

const MotionBox = motion(Box);

// Two round bites where the stub tears off. The gradients here are never seen:
// they only cut the shape, so a ticket works on any surface in both themes.
const notch = (axis, size) => {
  const bite = (x, y) =>
    `radial-gradient(circle ${size}px at ${x} ${y}, transparent 96%, #000)`;
  const image =
    axis === "x"
      ? `${bite("var(--tear)", "0%")}, ${bite("var(--tear)", "100%")}`
      : `${bite("0%", "var(--tear)")}, ${bite("100%", "var(--tear)")}`;
  return {
    WebkitMaskImage: image,
    maskImage: image,
    WebkitMaskComposite: "source-in",
    maskComposite: "intersect",
  };
};

const STUB_WIDTH = 54;
const COMPACT_STUB_WIDTH = 40;

// A Guest Pass as a list row: colored stub, tear line, then whatever it holds.
export default function GuestPassTicket({
  color = "purple.500",
  icon: Icon,
  isMuted = false,
  isCompact = false,
  children,
}) {
  const stubWidth = isCompact ? COMPACT_STUB_WIDTH : STUB_WIDTH;
  const edge = useColorModeValue("rgba(104,85,64,0.22)", "rgba(0,0,0,0.5)");
  return (
    <Box
      filter={`drop-shadow(0 3px 0 ${edge})`}
      opacity={isMuted ? 0.72 : 1}
      textAlign="left"
    >
      <Box
        display="flex"
        minH={isCompact ? "56px" : "68px"}
        borderRadius="20px"
        overflow="hidden"
        bg="appSurfaceMuted"
        style={{ cornerShape: APP_SQUIRCLE_SHAPE }}
        sx={{ "--tear": `${stubWidth}px`, ...notch("x", 7) }}
      >
        <Center w={`${stubWidth}px`} flexShrink={0} bg={color} color="white">
          <Icon size={22} aria-hidden="true" />
        </Center>
        <Box
          flex="1"
          minW={0}
          borderLeft="2px dashed"
          borderColor="appBorderStrong"
          px={isCompact ? { base: 3, sm: 3.5 } : 3.5}
          py={isCompact ? 1.5 : 2.5}
          display="flex"
          alignItems="center"
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}

// The site's characters, in their happy stickers only.
const STICKERS = [
  ["40", "38", "37", "24"], // Neko
  ["29", "32"], // Jiraiya
  ["33", "26", "25"], // Sheilfer
  ["31", "39"], // Yoruichi
];
// The build crew from the school (fleet letters, see school/cast.js).
const CREW = ["sprout", "student:0", "student:1", "student:2", "W", "I", "R", "C", "S", "V", "D"];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

const FAN = [
  { id: "robot", color: "#d6bcfa", x: -92, y: 16, rotate: -11 },
  { id: "sticker", color: "#7dd3fc", x: 92, y: 16, rotate: 11 },
  { id: "orb", color: "#14213d", x: 0, y: 0, rotate: 0 },
];
const FAN_SIZES = {
  side: { width: 92, art: 88, stub: 32 },
  front: { width: 112, art: 108, stub: 34 },
};

function FanTicket({ color, size, children }) {
  return (
    <Box filter="drop-shadow(0 4px 0 rgba(0,0,0,0.22))">
      <Box
        w={`${size.width}px`}
        borderRadius="20px"
        overflow="hidden"
        bg="#fffdf9"
        style={{ cornerShape: APP_SQUIRCLE_SHAPE }}
        sx={{ "--tear": `${size.art}px`, ...notch("y", 7) }}
      >
        <Center h={`${size.art}px`} bg={color} overflow="hidden">
          {children}
        </Center>
        <Center
          h={`${size.stub}px`}
          borderTop="2px dashed rgba(96, 77, 56, 0.28)"
          color="purple.500"
        >
          <LuGift size={17} aria-hidden="true" />
        </Center>
      </Box>
    </Box>
  );
}

// One of the school's robots, hopping from foot to foot.
function DancingRobot({ robot, reducedMotion }) {
  return (
    <MotionBox
      w="74px"
      h="74px"
      // Clear of the pass in front.
      mr="10px"
      transformOrigin="50% 100%"
      animate={
        reducedMotion
          ? undefined
          : {
              y: [0, -9, 0, -9, 0],
              rotate: [-7, 0, 7, 0, -7],
              scaleY: [0.94, 1.03, 0.94, 1.03, 0.94],
            }
      }
      transition={{ duration: 1.15, repeat: Infinity, ease: "easeInOut" }}
      sx={{
        ".robot-portrait": { display: "block", width: "100%", height: "100%" },
        ".robot-portrait img": {
          width: "100%",
          height: "100%",
          objectFit: "contain",
          objectPosition: "center bottom",
        },
      }}
    >
      <RobotPortrait cast={[robot]} aspect={1} height={74} />
    </MotionBox>
  );
}

// Three passes in a hand: the voice orb in front, a dancing robot from the crew
// on the left and one of the site's characters on the right.
export function GuestPassFan({ robot, sticker }) {
  const reducedMotion = Boolean(useReducedMotion());
  const [anyRobot] = useState(() => pick(CREW));
  const [anySticker] = useState(() => pick(pick(STICKERS)));
  return (
    <Box position="relative" h="152px" w="112px" mx="auto" aria-hidden="true">
      {FAN.map(({ id, color, x, y, rotate }, index) => {
        const size = id === "orb" ? FAN_SIZES.front : FAN_SIZES.side;
        return (
          <MotionBox
            key={id}
            position="absolute"
            top="4px"
            left={`${(FAN_SIZES.front.width - size.width) / 2}px`}
            initial={reducedMotion ? false : { x: 0, y: 26, rotate: 0, opacity: 0 }}
            animate={{ x, y, rotate, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 19,
              delay: 0.08 + index * 0.07,
            }}
          >
            <FanTicket color={color} size={size}>
              {id === "orb" ? (
                <CelebratingVoiceOrb
                  size={108}
                  palette="purple"
                  reducedMotion={reducedMotion}
                />
              ) : null}
              {id === "robot" ? (
                <DancingRobot
                  robot={robot || anyRobot}
                  reducedMotion={reducedMotion}
                />
              ) : null}
              {id === "sticker" ? (
                <RandomCharacter
                  notSoRandomCharacter={sticker || anySticker}
                  width="68px"
                />
              ) : null}
            </FanTicket>
          </MotionBox>
        );
      })}
    </Box>
  );
}

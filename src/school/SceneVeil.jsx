import React, { useEffect } from "react";
import { useColorMode } from "@chakra-ui/react";
import { useSceneVeilStore } from "../useSceneVeilStore.jsx";
import "./stage3d.css";

// Never leave a learner behind the veil if the stage cannot say it is ready.
const LONGEST_MS = 8000;

export default function SceneVeil() {
  const { colorMode } = useColorMode();
  const phase = useSceneVeilStore((s) => s.phase);
  const reveal = useSceneVeilStore((s) => s.reveal);
  const clear = useSceneVeilStore((s) => s.clear);

  useEffect(() => {
    if (phase !== "on") return undefined;
    const timer = setTimeout(reveal, LONGEST_MS);
    return () => clearTimeout(timer);
  }, [phase, reveal]);

  if (phase === "off") return null;
  return (
    <div
      className={`sk3-veil is-${phase}${colorMode === "dark" ? " is-dark" : ""}`}
      aria-hidden="true"
      onAnimationEnd={() => phase === "lifting" && clear()}
    />
  );
}

import React, { useEffect, useRef, useState } from "react";
import { Showcase } from "../../school/three/showcase.js";
import { supportsWebGL } from "../../school/three/engine.js";
import { steps } from "../../utility/content.jsx";

// Where the sign-in card sits over the scene, in the scene's own pixels.
function cardRect(host, card) {
  if (!host || !card) return null;
  const outer = host.getBoundingClientRect();
  const inner = card.getBoundingClientRect();
  return { x: inner.left - outer.left, y: inner.top - outer.top, w: inner.width, h: inner.height };
}

// The hero's live 3D scene: the crew building the school, job after job.
// Loaded on its own so three.js never delays the sign-in form. Without
// WebGL the hero keeps its plain sky.
export default function SchoolBackdrop({ language, dark, narrow, cardRef, cover = 0 }) {
  const hostRef = useRef(null);
  const showRef = useRef(null);
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);
  const painted = new URLSearchParams(globalThis.location?.search).get("hero") !== "classic";

  useEffect(() => {
    const host = hostRef.current;
    if (!host || failed) return undefined;
    if (!supportsWebGL()) {
      setFailed(true);
      return undefined;
    }
    let show;
    try {
      show = new Showcase(host, {
        painted,
        steps: steps[language] || steps.en,
        stepsEn: steps.en,
        language,
        dark,
        narrow,
        frame: () => (narrow ? null : cardRect(host, cardRef.current)),
        onFade: setOn,
      });
    } catch (error) {
      console.warn("The landing scene could not start.", error);
      setFailed(true);
      return undefined;
    }
    showRef.current = show;
    if (import.meta.env.DEV) window.__showcase = show;
    show.engine.inset = cover;
    show.start();

    // Draw only while the hero is on screen and the tab is visible.
    let onScreen = true;
    const sync = () => (onScreen && !document.hidden ? show.resume() : show.pause());
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            sync();
          });
    observer?.observe(host);
    document.addEventListener("visibilitychange", sync);
    const canvas = show.engine.renderer.domElement;
    const lost = (event) => {
      event.preventDefault();
      setFailed(true);
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", lost);
      show.dispose();
      showRef.current = null;
      setOn(false);
    };
    // Language is read once: only the workshop sign is translated, and
    // rebuilding the whole scene on every switch stalled the page (and the
    // click sound with it) for a second.
  }, [narrow, failed, painted]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    showRef.current?.setDark(dark);
  }, [dark]);

  useEffect(() => {
    if (showRef.current) showRef.current.engine.inset = cover;
  }, [cover]);

  if (failed) return null;
  return <div className={`lp-scene${painted ? " is-painted" : ""}${on ? " is-on" : ""}`} ref={hostRef} aria-hidden="true" />;
}

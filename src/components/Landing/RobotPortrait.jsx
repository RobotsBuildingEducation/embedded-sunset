import React, { useEffect, useRef, useState } from "react";

// A still of the game's own 3D robots. three.js and the painter load only
// once the picture is near the screen, so they never delay the page.

const readDark = () => document.documentElement.getAttribute("data-theme-mode") === "dark";

function useDarkTheme() {
  const [dark, setDark] = useState(readDark);
  useEffect(() => {
    const observer = new MutationObserver(() => setDark(readDark()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme-mode"] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

export function RobotPortrait({ cast, moods = [], aspect = 4 / 3, height = 120, className = "" }) {
  const ref = useRef(null);
  const dark = useDarkTheme();
  const [picture, setPicture] = useState(null);
  const key = [cast.join(","), moods.join(","), aspect, height, dark].join("|");

  useEffect(() => {
    let live = true;
    let observer = null;
    const draw = () =>
      import("../../school/three/portraits.js")
        .then(({ robotPortrait }) => robotPortrait({ cast, moods, aspect, height, dark }))
        .then((src) => live && src && setPicture({ key, src }))
        .catch(() => {});
    if (typeof IntersectionObserver === "undefined") draw();
    else {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          draw();
        },
        { rootMargin: "600px 0px" },
      );
      observer.observe(ref.current);
    }
    return () => {
      live = false;
      observer?.disconnect();
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span ref={ref} className={`robot-portrait ${className}`} aria-hidden="true">
      {picture && <img src={picture.src} alt="" draggable="false" className={picture.key === key ? "is-ready" : ""} />}
    </span>
  );
}

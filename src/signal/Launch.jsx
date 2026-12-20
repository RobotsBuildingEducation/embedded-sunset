import React, { lazy, Suspense, useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { FiPlay } from "react-icons/fi";
import { Pip } from "./Scene.jsx";
import { readProgress } from "./missions.js";
import "./launch.css";

const SignalRun = lazy(() => import("./SignalRun.jsx"));

function Journey({ language, close }) {
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  return createPortal(
    <dialog
      className="signal-dialog"
      aria-label="Signal Run"
      ref={dialog}
      onCancel={close}
    >
      <Suspense
        fallback={
          <button type="button" onClick={close}>
            Signal Run … ×
          </button>
        }
      >
        <SignalRun language={language} onClose={close} />
      </Suspense>
    </dialog>,
    document.body,
  );
}

export default function Launch({ language }) {
  const [open, setOpen] = useState(false);
  const es = language === "es";
  const progress = readProgress();
  const count = progress.length;
  return (
    <>
      <button
        type="button"
        className="signal-hero"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Pip portrait />
        <span>
          <small>{es ? "Práctica opcional" : "Optional practice"}</small>
          Signal Run
        </span>
        <strong>
          <FiPlay fill="currentColor" />
          {count > 0 && count < 7
            ? es
              ? "Continuar"
              : "Resume"
            : es
              ? "Jugar"
              : "Play"}
        </strong>
      </button>
      {open && <Journey language={language} close={() => setOpen(false)} />}
    </>
  );
}

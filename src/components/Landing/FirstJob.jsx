import React, { useState } from "react";
import { FiArrowRight, FiCheck } from "react-icons/fi";
import SchoolStage from "../../school/SchoolStage.jsx";
import { checkAnswer, isReady } from "../../school/devices.js";
import { steps } from "../../utility/content.jsx";
import { play } from "../../school/shared.jsx";

// Run the first workshop job with local grading, without touching a learner's record.
export default function FirstJob({ language, copy, onStart }) {
  const [value, setValue] = useState(null);
  const [correct, setCorrect] = useState(null);
  const [shot, setShot] = useState("arrive");
  const [briefing, setBriefing] = useState(null);
  const step = steps[language][1];

  const check = () => {
    const ok = checkAnswer(step, value);
    setCorrect(ok);
    play(ok ? "correct" : "incorrect");
  };

  return (
    <>
      <SchoolStage
        demo
        autoStart={false}
        onStoryAction={setBriefing}
        step={step}
        steps={steps[language]}
        stepsEn={steps.en}
        stepIndex={1}
        language={language}
        value={value}
        onChange={(next) => {
          setCorrect(null);
          setValue(next);
        }}
        isCorrect={correct}
        cloud={{ state: shot === "work" ? "ready" : "off", text: copy.note }}
        onShotChange={setShot}
      />
      {shot !== "map" && shot !== "scene" && (
        <div
          className="lp-job-actions"
          data-action-bar="true"
          data-state={
            correct === null ? "idle" : correct ? "correct" : "incorrect"
          }
        >
          {correct !== null && (
            <p role="status">{correct ? copy.correct : copy.hint}</p>
          )}
          <button
            type="button"
            className="lp-button lp-primary"
            data-bar="primary"
            disabled={
              !briefing &&
              !correct &&
              (shot !== "work" || !isReady(step, value))
            }
            onClick={briefing?.onClick ?? (correct ? onStart : check)}
          >
            {briefing?.label ?? (correct ? copy.start : copy.check)}
            {!briefing &&
              (correct ? (
                <FiArrowRight aria-hidden="true" />
              ) : (
                <FiCheck aria-hidden="true" />
              ))}
          </button>
        </div>
      )}
    </>
  );
}

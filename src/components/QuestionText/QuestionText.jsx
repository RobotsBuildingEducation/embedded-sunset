import React from "react";
import { splitInlineCode } from "../../utility/inlineCode.js";
import "./QuestionText.css";

// A question's text, with its `backtick` spans drawn as code.
export default function QuestionText({ text }) {
  return splitInlineCode(text).map((part, index) =>
    part.code ? (
      <code key={index} className="q-inline-code">
        {part.text}
      </code>
    ) : (
      <React.Fragment key={index}>{part.text}</React.Fragment>
    ),
  );
}

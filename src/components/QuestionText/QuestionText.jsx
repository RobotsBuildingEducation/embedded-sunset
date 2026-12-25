import React from "react";
import { markCode, splitInlineCode } from "../../utility/inlineCode.js";
import "../Code/code.css";
import "./QuestionText.css";

// Code inside a sentence.
export function InlineCode({ children }) {
  const text = [children].flat().join("");
  return <code className={"q-inline-code" + (text.length <= 18 ? " is-short" : "")}>{text}</code>;
}

// A question's or an answer's text, with its code drawn as code: the spans in
// backticks, or the names that can only be code when nobody marked them.
export default function QuestionText({ text }) {
  return splitInlineCode(markCode(text)).map((part, index) =>
    part.code ? (
      <InlineCode key={index}>{part.text}</InlineCode>
    ) : (
      <React.Fragment key={index}>{part.text}</React.Fragment>
    ),
  );
}

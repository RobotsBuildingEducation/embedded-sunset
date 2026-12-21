// CodeEditor.jsx
import React from "react";
import { useColorMode } from "@chakra-ui/react";
import Editor from "react-simple-code-editor";

// 1️⃣ pull in core + only the langs you need
import hljs from "highlight.js/lib/core";
import js from "highlight.js/lib/languages/javascript";
import java from "highlight.js/lib/languages/java";
import python from "highlight.js/lib/languages/python";
import swift from "highlight.js/lib/languages/swift";

// 2️⃣ register them
hljs.registerLanguage("javascript", js);
hljs.registerLanguage("java", java);
hljs.registerLanguage("python", python);
hljs.registerLanguage("swift", swift);

// 3️⃣ pick a style
import "highlight.js/styles/github.css";
import "./editor-scroll-fix.css";

export const CodeEditor = ({ value, onChange, height = 400, userLanguage }) => {
  const { colorMode } = useColorMode();
  const isMidnight = colorMode === "dark";
  const pick = {
    en: "javascript",
    es: "javascript",
    "swift-en": "swift",
    "android-en": "java",
    "py-en": "python",
    "compsci-en": "python",
  };
  const editorValue = typeof value === "string" ? value : "";
  const language = pick[userLanguage] || "javascript";

  return (
    <div
      className={`code-editor-shell ${isMidnight ? "code-editor-shell--midnight" : ""}`}
      style={{
        maxHeight: height,
        overflowX: "auto",
        overflowY: "auto",
      }}
    >
      <Editor
        className="editor-container"
        value={editorValue}
        onValueChange={(nextValue) => onChange?.(String(nextValue ?? ""))}
        highlight={(code) =>
          // hljs returns an object with `.value` = HTML string of <span>…</span>
          hljs.highlight(String(code ?? ""), { language }).value
        }
        padding={16}
        style={{
          fontFamily:
            'Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
          fontSize: 16,
          minHeight: height,
          backgroundColor: isMidnight ? "#0B1426" : "white",
          color: isMidnight ? "#ECF2FF" : "#201B16",
          boxShadow: isMidnight
            ? "0 20px 45px rgba(2, 6, 23, 0.45)"
            : "0.5px 0.5px 1px 0px rgba(0,0,0,0.75)",
          border: isMidnight
            ? "1px solid rgba(148,163,184,0.18)"
            : "1px solid rgba(104,85,64,0.12)",
          borderRadius: 8,
        }}
      />
    </div>
  );
};

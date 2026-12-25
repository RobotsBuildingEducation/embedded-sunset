import React, { useMemo } from "react";
import Prism from "prismjs/components/prism-core";
import "prismjs/components/prism-markup";
import "prismjs/components/prism-css";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-jsx";

export function useCodeLines(code, language = "javascript") {
  return useMemo(() => {
    const grammar = Prism.languages[language];
    const environment = {
      code,
      grammar,
      language,
      tokens: Prism.tokenize(code, grammar),
    };
    Prism.hooks.run("after-tokenize", environment);
    const highlightedLines = [[]];
    // Split token contents after parsing so multiline JSX keeps its syntax colors.
    const appendTokens = (tokens, classes = []) => {
      for (const token of Array.isArray(tokens) ? tokens : [tokens]) {
        if (typeof token !== "string") {
          appendTokens(token.content, [
            ...classes,
            token.type,
            ...(token.alias ? [token.alias].flat() : []),
          ]);
          continue;
        }
        token.split("\n").forEach((part, index) => {
          if (index > 0) highlightedLines.push([]);
          const line = highlightedLines[highlightedLines.length - 1];
          if (part) {
            line.push(
              classes.length ? (
                <span
                  className={`lp-syntax ${classes.join(" ")}`}
                  key={line.length}
                >
                  {part}
                </span>
              ) : (
                part
              ),
            );
          }
        });
      }
    };
    appendTokens(environment.tokens);
    return highlightedLines;
  }, [code, language]);
}

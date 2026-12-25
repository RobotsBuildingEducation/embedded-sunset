// Voice request for a short line of text. It describes what the learner is
// typing to the AI and turns the finished reply into that one line. Used with
// VoiceInput's `customInput`, as blankVoice.js is for fill-in-the-blank.

const LONGEST = 160;

const oneLine = (reply) => {
  const text = String(reply ?? "")
    .replace(/```[\w-]*/g, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join(" ")
    .replace(/^["'“”`]+|["'“”`]+$/g, "")
    .trim();
  return text ? text.slice(0, LONGEST).trim() : undefined;
};

const lineVoice = (task) => ({
  instructions: `${task}\nReply with that one line only, at most ${LONGEST} characters, in the language the learner is speaking. No quotes, no list, no code block. Absolutely no other text.`,
  parse: oneLine,
});

export const ideaVoice = lineVoice(
  "The learner is naming an app they want to build and saying what it does. Follow their spoken request above. If they describe the app, keep their own idea and words and only tidy them up. If they ask for ideas, suggest one small app.",
);

export const outputVoice = (code) =>
  lineVoice(
    `The learner is predicting what this code prints:\n${code || ""}\nWrite down the output they say. Do not work it out or correct it for them.`,
  );

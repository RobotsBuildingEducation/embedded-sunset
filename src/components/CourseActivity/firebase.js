// The lab models the course's finite snippets locally. No SDK, network or eval.
export function streamMode(snippet) {
  if (!snippet) return null;
  if (snippet.includes("setInterval")) return "timer";
  if (snippet.includes("getDocs")) return "once";
  return snippet.includes("unsubscribe()") ? "clean" : "leak";
}

export function accessMode(rule) {
  if (!rule) return null;
  if (rule.includes("request.auth.uid")) return "owner";
  if (rule.includes("request.time")) return "time";
  if (rule.includes("if true")) return "open";
  return "closed";
}
export function profileAccess(rule) {
  const mode = accessMode(rule);
  return ["pip", "nova", null].map(
    (uid) => mode === "open" || (mode === "owner" && uid === "pip"),
  );
}

export function authPatch(source, line) {
  return source.replace("\n}, []);", "\n  " + line + "\n}, []);");
}

export function authSlots(question, es) {
  return [
    ["onAuthStateChanged", "signOut", "getAuth"],
    [es ? "setUsuario" : "setUser", "console.log", "String"],
  ].map((options, i) => ({ ...question.blanks[i], options }));
}

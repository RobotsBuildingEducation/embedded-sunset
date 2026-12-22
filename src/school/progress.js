// What the school remembers on this device: whether the learner plays in
// the school or the classic view, and which parts needed more than one try.
// Parts that needed another try get tape on them; answering that question
// right on the first try later repairs them.

export const VIEW_KEY = "rbe.school.view";
const PATCH_KEY = "rbe.school.patches";

const storage = () => {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
};

export function readSchoolPreference() {
  const store = storage();
  return store ? store.getItem(VIEW_KEY) !== "classic" : true;
}

export function writeSchoolPreference(enabled) {
  try {
    storage()?.setItem(VIEW_KEY, enabled ? "school" : "classic");
  } catch {
    /* private mode */
  }
}

function readAll() {
  try {
    const parsed = JSON.parse(storage()?.getItem(PATCH_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeAll(value) {
  try {
    storage()?.setItem(PATCH_KEY, JSON.stringify(value));
  } catch {
    /* private mode */
  }
}

const course = (language) => (String(language || "").startsWith("es") ? "es" : "en");

export function readPatches(language) {
  const list = readAll()[course(language)] || [];
  return new Set(list.filter((n) => Number.isInteger(n)));
}

export function markMiss(language, index) {
  const all = readAll();
  const key = course(language);
  const list = new Set(all[key] || []);
  list.add(index);
  all[key] = [...list].sort((a, b) => a - b);
  writeAll(all);
  return new Set(all[key]);
}

// Returns true when a taped part was just repaired.
export function markRepaired(language, index) {
  const all = readAll();
  const key = course(language);
  const list = new Set(all[key] || []);
  if (!list.has(index)) return false;
  list.delete(index);
  all[key] = [...list];
  writeAll(all);
  return true;
}

// The look around the school shows the furthest completed job, whatever the
// point in the construction timeline the learner is currently visiting.
const FURTHEST_KEY = "rbe.school.furthest";

export function readFurthest(language) {
  try {
    const all = JSON.parse(storage()?.getItem(FURTHEST_KEY) || "{}");
    const value = all?.[course(language)];
    return Number.isInteger(value) ? value : -1;
  } catch {
    return -1;
  }
}

export function writeFurthest(language, index) {
  try {
    const all = JSON.parse(storage()?.getItem(FURTHEST_KEY) || "{}") || {};
    const key = course(language);
    if (!Number.isInteger(all[key]) || index > all[key]) {
      all[key] = index;
      storage()?.setItem(FURTHEST_KEY, JSON.stringify(all));
    }
  } catch {
    /* private mode */
  }
}

import create from "zustand";

// How long the veil takes to close over the page (sk3-veil-in in stage3d.css).
const COVER_MS = 640;

// The veil that carries a new account from the landing page into the school's
// opening scene. It lives above the routes, so it stays up while one page is
// swapped for the other and the 3D world is built behind it.
// "off" -> cover() -> "on" -> reveal() -> "lifting" -> clear() -> "off"
export const useSceneVeilStore = create((set, get) => ({
  phase: "off",
  // Resolves once the page underneath is completely hidden.
  cover: () => {
    set({ phase: "on" });
    return new Promise((resolve) => setTimeout(resolve, COVER_MS));
  },
  // The stage calls this whenever its first frame is drawn; it only does
  // something when a veil is up.
  reveal: () => {
    if (get().phase === "on") set({ phase: "lifting" });
  },
  clear: () => set({ phase: "off" }),
}));

/**
 * @module the-road-to-next-app\src\features\auth\window-session.ts
 * Short description of what this file does.
 */


export const WINDOW_MARKER_KEY = "active-app-window";

export function markWindowSessionActive() {
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(WINDOW_MARKER_KEY, "1");
  }
}

export function clearWindowSessionMarker() {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(WINDOW_MARKER_KEY);
  }
}
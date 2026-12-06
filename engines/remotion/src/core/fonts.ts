/**
 * Fonts are bundled with the project (not taken from the machine), so every render — CI, preview,
 * Docker — measures and draws Telugu text identically. Without this, auto-fit text measured with a
 * fallback font and then overflowed once the real font loaded.
 */
import "@fontsource/noto-sans-telugu/400.css";
import "@fontsource/noto-sans-telugu/600.css";
import "@fontsource/noto-sans-telugu/700.css";
import "@fontsource/noto-sans-telugu/800.css";
import "@fontsource/noto-sans-telugu/900.css";
import "@fontsource/noto-sans/400.css";
import "@fontsource/noto-sans/600.css";
import "@fontsource/noto-sans/700.css";
import "@fontsource/noto-sans/800.css";
import "@fontsource/noto-sans/900.css";
import { continueRender, delayRender } from "remotion";

let waited = false;
export function waitForFonts(): void {
  if (waited || typeof document === "undefined") return;
  waited = true;
  const handle = delayRender("Loading bundled Noto fonts");
  const weights = [400, 600, 700, 800, 900];
  const loads = weights.flatMap((w) => [
    document.fonts.load(`${w} 40px "Noto Sans Telugu"`, "తెలుగు"),
    document.fonts.load(`${w} 40px "Noto Sans"`, "Aa0"),
  ]);
  Promise.all(loads)
    .catch(() => undefined)
    .then(() => document.fonts.ready)
    .then(() => continueRender(handle));
}

import { useEffect, useState } from "react";

/** Re-renders the caller once fonts finish loading, so text measurement uses the real font. */
export function useFontsReady(): boolean {
  const initial = typeof document !== "undefined" && document.fonts.status === "loaded";
  const [ready, setReady] = useState(initial);
  useEffect(() => {
    if (ready || typeof document === "undefined") return;
    let alive = true;
    document.fonts.ready.then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [ready]);
  return ready;
}

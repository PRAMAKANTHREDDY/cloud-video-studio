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
// display faces for the creator-style templates (pro/CreatorStyles.tsx)
import "@fontsource/anton/400.css";
import "@fontsource/oswald/700.css";
import "@fontsource/special-elite/400.css";
import "@fontsource/permanent-marker/400.css";
// newsprint headlines for pro_newspaper (pro/NewspaperStyles.tsx)
import "@fontsource/noto-serif/700.css";
import "@fontsource/noto-serif/800.css";
import "@fontsource/noto-serif-telugu/700.css";
import "@fontsource/noto-serif-telugu/800.css";
// cinematic two-voice captions for pro_footage_story (pro/FootageStory.tsx)
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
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
  ]).concat([
    document.fonts.load(`400 40px "Anton"`, "Aa0"),
    document.fonts.load(`700 40px "Oswald"`, "Aa0"),
    document.fonts.load(`400 40px "Special Elite"`, "Aa0"),
    document.fonts.load(`400 40px "Permanent Marker"`, "Aa0"),
    document.fonts.load(`800 40px "Noto Serif"`, "Aa0"),
    document.fonts.load(`800 40px "Noto Serif Telugu"`, "తెలుగు"),
    document.fonts.load(`italic 400 40px "Instrument Serif"`, "Aa0"),
    document.fonts.load(`400 40px "Instrument Serif"`, "Aa0"),
    document.fonts.load(`700 40px "Inter"`, "Aa0"),
    document.fonts.load(`800 40px "Inter"`, "Aa0"),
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

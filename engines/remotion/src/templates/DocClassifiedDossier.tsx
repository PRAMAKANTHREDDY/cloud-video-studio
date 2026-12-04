import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

function resolveAsset(raw: unknown): string {
  if (typeof raw !== "string" || !raw.trim()) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  return staticFile(raw.replace(/^assets\//, "").replace(/^\/+/, ""));
}

interface DossierLine {
  text: string;
  redacted?: boolean;
  peel?: boolean;
  highlight?: boolean;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_LINES: DossierLine[] = [
  { text: "OPERATION NIGHTFALL // FILE 042", redacted: true, peel: true },
  { text: "CONFIDENTIAL SOURCE REPORT", redacted: true, peel: true },
  { text: "DATE: OCTOBER 14, 1984 — KEY RECORD", highlight: true },
  { text: "SUSPECT ROUTE VERIFIED BY FORENSICS", redacted: false },
  { text: "STATUS: UNRESOLVED AFTER 42 YEARS", redacted: true, peel: false },
];

/**
 * Ref 35 — Classified Redacted Dossier & Highlighter Reveal (LEMMiNO / NYT style).
 * Works cleanly in both 9:16 Shorts and 16:9 Long-Form.
 */
export const DocClassifiedDossier: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const caseCode = String(props.caseCode ?? "CASE FILE // 042");
  const stampText = String(props.stampText ?? "CLASSIFIED");
  const lensTarget = String(props.lensTarget ?? "1984");
  const footerStatus = String(props.footerStatus ?? "");
  const evidenceImage = resolveAsset(props.evidenceImage ?? props.image);
  const evidenceCaption = String(props.evidenceCaption ?? "");
  const rawLines = Array.isArray(props.lines) ? (props.lines as DossierLine[]) : DEFAULT_LINES;
  const lines = rawLines.length > 0 ? rawLines : DEFAULT_LINES;

  const pageIn = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const stampIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 10, stiffness: 180 } });
  const highlightSweep = interpolate(frame, [16, 42], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lensProgress = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 14, stiffness: 95 } });
  const deskFloat = interpolate(frame, [0, durationInFrames], [-1.2, 1.2]);

  const highlightIdx = Math.max(
    0,
    lines.findIndex((l) => l.highlight),
  );

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 42%, #291E17 0%, #140F0C 58%, #090706 100%)",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        paddingTop: isVertical ? 124 : 36,
        paddingBottom: isVertical ? 96 : 36,
        paddingLeft: isVertical ? 48 : 110,
        paddingRight: isVertical ? 48 : 110,
        overflow: "hidden",
      }}
    >
      {/* Subtle walnut desk grain lines */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.14,
          backgroundImage:
            "repeating-linear-gradient(6deg, rgba(255,214,170,0.08) 0px, rgba(255,214,170,0.08) 2px, transparent 2px, transparent 28px)",
        }}
      />

      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: isVertical ? 34 : 24,
        }}
      >
        {/* Optional Pinned Polaroid Crime-Scene / Subject Evidence Photo */}
        {evidenceImage ? (
          <div
            style={{
              width: isVertical ? "88%" : "56%",
              maxWidth: isVertical ? 860 : 780,
              backgroundColor: "#FAF7F0",
              padding: "16px 16px 22px",
              borderRadius: 6,
              boxShadow: "0 24px 60px rgba(0,0,0,0.75)",
              transform: `rotate(1.8deg) scale(${interpolate(pageIn, [0, 1], [0.92, 1])})`,
              opacity: pageIn,
            }}
          >
            <div style={{ width: "100%", height: isVertical ? 460 : 280, overflow: "hidden", borderRadius: 3 }}>
              <Img
                src={evidenceImage}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            {evidenceCaption ? (
              <div
                style={{
                  marginTop: 12,
                  fontFamily: `'Courier New', ${theme.fontFamily ?? "sans-serif"}`,
                  fontSize: isVertical ? 26 : 22,
                  fontWeight: 800,
                  color: "#1E293B",
                  textAlign: "center",
                  lineHeight: 1.26,
                }}
              >
                {evidenceCaption}
              </div>
            ) : null}
          </div>
        ) : null}

      {/* Dark desk blotter */}
      <div
        style={{
          position: "relative",
          width: isVertical ? "94%" : "76%",
          maxWidth: isVertical ? 940 : 1260,
          transform: `translateY(${interpolate(pageIn, [0, 1], [60, 0])}px) rotate(${
            (isVertical ? -1.4 : -2.2) + deskFloat * 0.35
          }deg) scale(${interpolate(pageIn, [0, 1], [0.94, 1])})`,
          opacity: pageIn,
          backgroundColor: "#EFE6CE",
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.45), transparent 60%), linear-gradient(180deg, #F3EBD6 0%, #E3D6B6 100%)",
          borderRadius: 6,
          padding: isVertical ? "54px 44px 60px" : "48px 64px 54px",
          boxShadow: "0 30px 90px rgba(0,0,0,0.72), 0 0 0 1px rgba(120,96,60,0.35)",
          color: "#1B1917",
        }}
      >
        {/* Top row: Case Code + CLASSIFIED stamp */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 32,
            marginBottom: isVertical ? 42 : 34,
          }}
        >
          <div
            style={{
              fontFamily: "'Courier New', 'Noto Sans Telugu', monospace",
              fontSize: isVertical ? 26 : 24,
              fontWeight: 700,
              letterSpacing: 1.5,
              color: "#3F3A34",
              lineHeight: 1.25,
              paddingTop: 10,
            }}
          >
            {caseCode}
          </div>

          <div
            style={{
              border: "4px solid #B91C1C",
              color: "#B91C1C",
              padding: "8px 20px",
              borderRadius: 6,
              fontSize: isVertical ? 32 : 30,
              fontWeight: 900,
              letterSpacing: 3,
              lineHeight: 1.24,
              transform: `rotate(7deg) scale(${interpolate(stampIn, [0, 1], [1.75, 1])})`,
              opacity: stampIn,
              boxShadow: "inset 0 0 0 1px rgba(185,28,28,0.25)",
              flexShrink: 0,
            }}
          >
            {stampText}
          </div>
        </div>

        {/* Document lines with animated redaction peel & yellow highlighter sweep */}
        <div style={{ display: "flex", flexDirection: "column", gap: isVertical ? 32 : 24 }}>
          {lines.slice(0, 6).map((line, idx) => {
            const peelSpring = spring({
              frame: Math.max(0, frame - (10 + idx * 5)),
              fps,
              config: { damping: 15, stiffness: 120 },
            });
            const barWidthPct = line.redacted
              ? line.peel
                ? interpolate(peelSpring, [0, 1], [100, 16])
                : 92
              : 0;

            return (
              <div
                key={idx}
                style={{
                  position: "relative",
                  fontFamily: `'Courier New', ${theme.fontFamily ?? "sans-serif"}`,
                  fontSize: isVertical ? 30 : 28,
                  lineHeight: 1.32,
                  fontWeight: line.highlight ? 800 : 700,
                  padding: "6px 10px",
                  borderBottom: "1px dashed rgba(63,58,52,0.18)",
                }}
              >
                <span
                  style={{
                    backgroundImage: line.highlight
                      ? "linear-gradient(120deg, rgba(250,204,21,0.92) 0%, rgba(250,204,21,0.92) 100%)"
                      : "none",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: `${line.highlight ? highlightSweep : 0}% 92%`,
                    backgroundPosition: "0 55%",
                    padding: line.highlight ? "2px 6px" : 0,
                    color: "#111318",
                  }}
                >
                  {line.text}
                </span>

                {line.redacted && (
                  <div
                    style={{
                      position: "absolute",
                      top: 4,
                      bottom: 4,
                      left: 6,
                      width: `${barWidthPct}%`,
                      backgroundColor: "#111318",
                      borderRadius: 2,
                      boxShadow: line.peel ? "6px 4px 12px rgba(0,0,0,0.35)" : "none",
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {footerStatus ? (
          <div
            style={{
              marginTop: 32,
              fontSize: isVertical ? 26 : 22,
              lineHeight: 1.28,
              fontWeight: 700,
              color: "#B91C1C",
            }}
          >
            {footerStatus}
          </div>
        ) : null}

        {/* Year / Evidence Stamp Pill in bottom-right footer (never overlapping line text!) */}
        {lensTarget ? (
          <div
            style={{
              marginTop: 18,
              alignSelf: "flex-end",
              padding: "8px 22px",
              borderRadius: 8,
              border: "3px solid #1E293B",
              backgroundColor: "rgba(250,204,21,0.35)",
              fontFamily: `'Courier New', ${theme.fontFamily ?? "sans-serif"}`,
              fontSize: isVertical ? 30 : 28,
              fontWeight: 900,
              color: "#0F172A",
              transform: `scale(${interpolate(lensProgress, [0, 1], [0.85, 1])}) rotate(-3deg)`,
              opacity: lensProgress,
            }}
          >
            FILE REF // {lensTarget}
          </div>
        ) : null}
      </div>
      </div>
    </AbsoluteFill>
  );
};

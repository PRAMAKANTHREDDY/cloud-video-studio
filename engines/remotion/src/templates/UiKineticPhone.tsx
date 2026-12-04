import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface ChatMessage {
  sender?: string;
  text: string;
  side?: "left" | "right";
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

function resolveAsset(raw: unknown): string {
  if (typeof raw !== "string" || !raw.trim()) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  return staticFile(raw.replace(/^assets\//, "").replace(/^\/+/, ""));
}

const DEFAULT_MESSAGES: ChatMessage[] = [
  { sender: "SOURCE", text: "ఎవరికీ తెలియని కీలక ఆధారం ఇదే...", side: "left" },
  { sender: "ALERT", text: "అర్ధరాత్రి ఫోన్ లొకేషన్ ట్రేస్ అయింది", side: "left" },
];

/**
 * Ref 37 — 3D Floating Smartphone with Live Photo/EXIF Evidence Screen & Kinetic Alert Cards.
 */
export const UiKineticPhone: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const breakingTag = String(props.breakingTag ?? "BREAKING");
  const breakingTitle = String(props.breakingTitle ?? "కొత్త ఆధారం బయటపడింది!");
  const quoteHighlight = String(props.quoteHighlight ?? "“ఒక్క మెసేజ్ మొత్తం కేసును తిప్పేసింది!”");
  const accentColor = String(props.accentColor ?? "#38BDF8");
  const screenImage = resolveAsset(props.screenImage ?? props.image);
  const exifLines = Array.isArray(props.exifLines)
    ? (props.exifLines as unknown[]).map((s) => String(s))
    : [];
  const rawMessages = Array.isArray(props.messages) ? (props.messages as ChatMessage[]) : DEFAULT_MESSAGES;
  const messages = rawMessages.length > 0 ? rawMessages : DEFAULT_MESSAGES;

  const phoneIn = spring({ frame, fps, config: { damping: 16, stiffness: 105 } });
  const pushIn = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 135 } });
  const quoteIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 13, stiffness: 140 } });
  const pulseDot = 0.55 + 0.45 * Math.sin(frame * 0.25);
  const floatY = Math.sin(frame * 0.06) * 6;
  const imgZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.08]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#061018",
        backgroundImage:
          "radial-gradient(circle at 30% 30%, rgba(56,189,248,0.22), transparent 52%), radial-gradient(circle at 75% 72%, rgba(239,68,68,0.16), transparent 52%)",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "96px 48px 96px" : "56px 96px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Top Breaking Alert Banner */}
      <div
        style={{
          width: "100%",
          maxWidth: isVertical ? 940 : 880,
          padding: "20px 28px",
          borderRadius: 20,
          backgroundColor: "rgba(12, 24, 38, 0.92)",
          border: `2px solid ${accentColor}88`,
          boxShadow: "0 20px 50px rgba(0,0,0,0.65)",
          opacity: pushIn,
          transform: `translateY(${interpolate(pushIn, [0, 1], [-40, 0])}px)`,
          zIndex: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2, color: accentColor }}>
            {breakingTag}
          </span>
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: "50%",
              backgroundColor: "#EF4444",
              boxShadow: `0 0 ${16 * pulseDot}px #EF4444`,
              opacity: pulseDot,
            }}
          />
        </div>
        <div style={{ fontSize: isVertical ? 36 : 32, lineHeight: 1.26, fontWeight: 900, color: "#F8FAFC" }}>
          {breakingTitle}
        </div>
      </div>

      {/* Center 3D Smartphone Displaying Real Evidence Photo + EXIF Inspector */}
      <div
        style={{
          position: "relative",
          width: isVertical ? 760 : 620,
          height: isVertical ? 1040 : 620,
          borderRadius: 44,
          border: "5px solid rgba(148,163,184,0.5)",
          background: "linear-gradient(160deg, #0E1B2A 0%, #050910 100%)",
          boxShadow: "0 36px 90px rgba(0,0,0,0.85), 0 0 55px rgba(56,189,248,0.18)",
          transform: `perspective(1200px) rotateY(-6deg) rotateX(3deg) translateY(${
            interpolate(phoneIn, [0, 1], [60, 0]) + floatY
          }px)`,
          opacity: phoneIn,
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          overflow: "hidden",
          zIndex: 4,
        }}
      >
        <div style={{ width: 130, height: 18, borderRadius: 12, backgroundColor: "#02050A", margin: "0 auto" }} />

        {/* Screen Content */}
        <div
          style={{
            position: "relative",
            flex: 1,
            borderRadius: 28,
            overflow: "hidden",
            backgroundColor: "#09111C",
            border: "1px solid rgba(255,255,255,0.12)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {screenImage ? (
            <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
              <Img
                src={screenImage}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `scale(${imgZoom})`,
                }}
              />
              {exifLines.length > 0 ? (
                <div
                  style={{
                    position: "absolute",
                    left: 16,
                    right: 16,
                    bottom: 16,
                    padding: "14px 18px",
                    borderRadius: 14,
                    backgroundColor: "rgba(5, 10, 18, 0.88)",
                    border: `1.5px solid ${accentColor}`,
                    fontFamily: "'Courier New', monospace",
                    fontSize: 21,
                    fontWeight: 800,
                    color: "#38BDF8",
                    lineHeight: 1.38,
                  }}
                >
                  {exifLines.map((ln, idx) => (
                    <div key={idx}>{ln}</div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <div style={{ flex: 1, padding: 26, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22 }}>
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "20px 24px",
                    borderRadius: 18,
                    backgroundColor: "rgba(15, 32, 48, 0.9)",
                    border: `1.5px solid ${accentColor}77`,
                    color: "#F8FAFC",
                    fontSize: 28,
                    fontWeight: 700,
                    lineHeight: 1.3,
                  }}
                >
                  <div style={{ fontSize: 18, color: accentColor, fontWeight: 900, marginBottom: 6 }}>
                    {msg.sender ?? "ALERT"}
                  </div>
                  {msg.text}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Luminous GPS / Evidence Callout Pill */}
      <div
        style={{
          width: "100%",
          maxWidth: isVertical ? 940 : 880,
          padding: isVertical ? "24px 32px" : "20px 32px",
          borderRadius: 22,
          background: "linear-gradient(135deg, #FEF08A 0%, #FACC15 100%)",
          color: "#0B0E14",
          boxShadow: "0 24px 65px rgba(0,0,0,0.75)",
          opacity: quoteIn,
          transform: `scale(${interpolate(quoteIn, [0, 1], [0.88, 1])})`,
          textAlign: "center",
          zIndex: 9,
        }}
      >
        <div style={{ fontSize: isVertical ? 36 : 34, fontWeight: 900, lineHeight: 1.26 }}>
          {quoteHighlight}
        </div>
      </div>
    </AbsoluteFill>
  );
};

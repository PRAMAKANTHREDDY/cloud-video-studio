import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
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

const DEFAULT_MESSAGES: ChatMessage[] = [
  { sender: "SOURCE", text: "ఎవరికీ తెలియని కీలక ఆధారం ఇదే...", side: "left" },
  { sender: "ALERT", text: "అర్ధరాత్రి ఫోన్ లొకేషన్ ట్రేస్ అయింది", side: "left" },
];

/**
 * Ref 37 — 3D Floating Smartphone & Kinetic Chat/Alert Cards (Modern Crime & Viral Tech Doc).
 */
export const UiKineticPhone: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const breakingTag = String(props.breakingTag ?? "BREAKING");
  const breakingTitle = String(props.breakingTitle ?? "కొత్త ఆధారం బయటపడింది!");
  const quoteHighlight = String(props.quoteHighlight ?? "“ఒక్క మెసేజ్ మొత్తం కేసును తిప్పేసింది!”");
  const accentColor = String(props.accentColor ?? "#38BDF8");
  const rawMessages = Array.isArray(props.messages) ? (props.messages as ChatMessage[]) : DEFAULT_MESSAGES;
  const messages = rawMessages.length > 0 ? rawMessages : DEFAULT_MESSAGES;

  const phoneIn = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });
  const pushIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 135 } });
  const quoteIn = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 12, stiffness: 140 } });
  const pulseDot = 0.55 + 0.45 * Math.sin(frame * 0.25);

  const floatY = Math.sin(frame * 0.06) * 7;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#061018",
        backgroundImage: `radial-gradient(circle at 28% 35%, rgba(56,189,248,0.18), transparent 48%), radial-gradient(circle at 75% 70%, rgba(14,165,233,0.14), transparent 50%)`,
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Center 3D-tilted smartphone chassis */}
      <div
        style={{
          position: "relative",
          width: isVertical ? 540 : 460,
          height: isVertical ? 980 : 760,
          borderRadius: 54,
          border: `5px solid rgba(148,163,184,0.45)`,
          background: "linear-gradient(160deg, #0E1B2A 0%, #050910 100%)",
          boxShadow: `0 40px 100px rgba(0,0,0,0.85), 0 0 55px rgba(56,189,248,0.16)`,
          transform: `perspective(1200px) rotateY(${isVertical ? -14 : -18}deg) rotateX(6deg) translateY(${
            interpolate(phoneIn, [0, 1], [80, 0]) + floatY
          }px)`,
          opacity: phoneIn,
          padding: 34,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Top notch */}
        <div
          style={{
            width: 150,
            height: 22,
            borderRadius: 14,
            backgroundColor: "#02050A",
            margin: "0 auto",
          }}
        />
        {/* Subtle inner UI placeholder rows */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22, opacity: 0.24 }}>
          <div style={{ width: "68%", height: 22, borderRadius: 10, backgroundColor: "#64748B" }} />
          <div style={{ width: "92%", height: 18, borderRadius: 10, backgroundColor: "#475569" }} />
          <div style={{ width: "80%", height: 18, borderRadius: 10, backgroundColor: "#475569" }} />
          <div style={{ width: "62%", height: 18, borderRadius: 10, backgroundColor: "#475569" }} />
        </div>
        <div style={{ width: "44%", height: 10, borderRadius: 8, backgroundColor: "#334155", margin: "0 auto" }} />
      </div>

      {/* Left floating frosted-glass chat bubbles */}
      <div
        style={{
          position: "absolute",
          left: isVertical ? 54 : 160,
          top: isVertical ? 260 : 210,
          width: isVertical ? 650 : 620,
          display: "flex",
          flexDirection: "column",
          gap: 32,
        }}
      >
        {messages.slice(0, 2).map((msg, idx) => {
          const msgSpring = spring({
            frame: Math.max(0, frame - (6 + idx * 7)),
            fps,
            config: { damping: 14, stiffness: 130 },
          });
          return (
            <div
              key={idx}
              style={{
                padding: isVertical ? "22px 28px" : "22px 30px",
                borderRadius: 22,
                backgroundColor: "rgba(15, 32, 48, 0.78)",
                border: `2px solid ${accentColor}77`,
                boxShadow: "0 18px 46px rgba(0,0,0,0.55)",
                backdropFilter: "blur(10px)",
                display: "flex",
                alignItems: "center",
                gap: 22,
                opacity: msgSpring,
                transform: `translateX(${interpolate(msgSpring, [0, 1], [-80, idx * 24])}px) translateY(${
                  floatY * 0.7
                }px)`,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  backgroundColor: "rgba(56,189,248,0.22)",
                  border: `2px solid ${accentColor}`,
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#E0F2FE",
                  fontWeight: 900,
                  fontSize: 22,
                }}
              >
                {(msg.sender ?? "U").slice(0, 1)}
              </div>
              <div
                style={{
                  fontSize: isVertical ? 30 : 28,
                  lineHeight: 1.28,
                  fontWeight: 700,
                  color: "#E2E8F0",
                }}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
      </div>

      {/* Top-right Breaking Alert Card with pulsing red dot */}
      <div
        style={{
          position: "absolute",
          right: isVertical ? 54 : 150,
          top: isVertical ? 140 : 180,
          width: isVertical ? 540 : 540,
          padding: "22px 28px",
          borderRadius: 22,
          backgroundColor: "rgba(12, 24, 38, 0.88)",
          border: "2px solid rgba(148,163,184,0.45)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
          backdropFilter: "blur(12px)",
          opacity: pushIn,
          transform: `translateX(${interpolate(pushIn, [0, 1], [70, 0])}px) translateY(${-floatY * 0.6}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, marginBottom: 12 }}>
          <span
            style={{
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: 2,
              color: "#E2E8F0",
              lineHeight: 1.24,
            }}
          >
            {breakingTag}
          </span>
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: "50%",
              backgroundColor: "#EF4444",
              boxShadow: `0 0 ${16 * pulseDot}px #EF4444`,
              opacity: pulseDot,
            }}
          />
        </div>
        <div
          style={{
            fontSize: isVertical ? 30 : 28,
            lineHeight: 1.28,
            fontWeight: 800,
            color: "#F8FAFC",
          }}
        >
          {breakingTitle}
        </div>
      </div>

      {/* Luminous foreground Quote Highlight Card popping closest to camera */}
      <div
        style={{
          position: "absolute",
          right: isVertical ? 56 : 165,
          bottom: isVertical ? 220 : 150,
          width: isVertical ? 820 : 660,
          padding: isVertical ? "32px 36px" : "30px 38px",
          borderRadius: 24,
          background: "linear-gradient(135deg, #F0F9FF 0%, #BAE6FD 100%)",
          color: "#0F172A",
          boxShadow: `0 30px 80px rgba(0,0,0,0.72), 0 0 42px ${accentColor}66`,
          opacity: quoteIn,
          transform: `scale(${interpolate(quoteIn, [0, 1], [0.82, 1])}) translateY(${floatY * 0.9}px)`,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 38 : 36,
            fontWeight: 900,
            lineHeight: 1.3,
            paddingTop: 6,
          }}
        >
          {quoteHighlight}
        </div>
      </div>
    </AbsoluteFill>
  );
};

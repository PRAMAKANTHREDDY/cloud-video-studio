import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { TELUGU_FONT_STACK, useLayout } from "../core/layout";
import { resolveAsset } from "../core/Media";
import { EASE_OUT } from "../core/motion";
import { ProScene } from "../core/ProScene";
import { Sticker } from "./EditorialStyles";
import { list, num, ProTemplateProps, str } from "./shared";

/*
 * Phone / scam-awareness styles: an animated phone (incoming call, answered, call ended, redial),
 * a voice waveform that gets recorded and cloned by "AI", a generic payment screen, a padlock
 * "secret code word" and a share-to-family animation. Generic UI only: no real app branding.
 */

const sp = (frame: number, fps: number, at: number, cfg = { damping: 14, mass: 0.7, stiffness: 150 }) => spring({ frame: frame - at, fps, config: cfg });
const sec = (p: Record<string, unknown>, k: string, d: number, fps: number) => Math.round(num(p, k, d) * fps);

/** Blurred photo bed (or a dark gradient when no photo). */
const PhotoBed: React.FC<{ src: string; dim?: number }> = ({ src, dim = 0.38 }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const url = resolveAsset(src);
  const s = interpolate(frame, [0, L.durationInFrames], [1.15, 1.25]);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #1E293B 0%, #05070B 75%)", overflow: "hidden" }}>
      {url ? (
        <AbsoluteFill style={{ transform: `scale(${s})`, filter: `blur(${6 * L.u}px) brightness(${1 - dim}) saturate(1.15)` }}>
          <Img src={url} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/** A phone body. Slides up from the bottom; `shake` makes it buzz (incoming ring). */
const PhoneBody: React.FC<{ at?: number; shake?: boolean; children: React.ReactNode; tint?: string }> = ({ at = 0, shake = false, children, tint = "#0B1220" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const p = sp(frame, fps, at, { damping: 16, mass: 0.8, stiffness: 120 });
  const w = 560 * L.u;
  const h = 1060 * L.u;
  const buzz = shake ? Math.sin(frame * 2.4) * 7 * L.u * (Math.floor(frame / 12) % 2 === 0 ? 1 : 0.15) : 0;
  return (
    <div
      style={{
        position: "absolute", left: (L.width - w) / 2, top: L.safe.top - 10 * L.u, width: w, height: h,
        transform: `translate(${buzz}px, ${interpolate(p, [0, 1], [L.height * 0.6, 0])}px) rotate(${buzz * 0.08}deg)`,
        borderRadius: 70 * L.u, background: "#0A0A0A", padding: 16 * L.u, boxSizing: "border-box",
        boxShadow: `0 ${40 * L.u}px ${90 * L.u}px rgba(0,0,0,0.7), inset 0 0 0 ${3 * L.u}px #333`,
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 56 * L.u, overflow: "hidden", background: `linear-gradient(180deg, ${tint} 0%, #020409 100%)` }}>
        <div style={{ position: "absolute", left: "50%", top: 18 * L.u, width: 150 * L.u, height: 38 * L.u, marginLeft: -75 * L.u, borderRadius: 20 * L.u, background: "#000", zIndex: 5 }} />
        {children}
      </div>
    </div>
  );
};

const T: React.FC<{ size: number; weight?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, weight = 700, color = "#fff", children, style }) => (
  <div style={{ fontFamily: TELUGU_FONT_STACK, fontWeight: weight, fontSize: size, lineHeight: 1.25, color, textAlign: "center", ...style }}>{children}</div>
);

const CallButton: React.FC<{ color: string; icon: "accept" | "decline"; pulse?: number; pressed?: number }> = ({ color, icon, pulse = 0, pressed = 0 }) => {
  const L = useLayout();
  const d = 120 * L.u;
  return (
    <div style={{ position: "relative", width: d, height: d }}>
      {pulse > 0 ? <div style={{ position: "absolute", inset: -pulse * 30 * L.u, borderRadius: "50%", background: color, opacity: 0.35 * (1 - pulse) }} /> : null}
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: color, transform: `scale(${1 - pressed * 0.15})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={d * 0.5} height={d * 0.5} viewBox="0 0 24 24" style={{ transform: icon === "decline" ? "rotate(135deg)" : "none" }}>
          <path fill="#fff" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" />
        </svg>
      </div>
    </div>
  );
};

/** Speech bubble that slides in from a side. */
const Bubble: React.FC<{ text: string; at: number; side?: "left" | "right"; top: number; color?: string }> = ({ text, at, side = "left", top, color = "#FFFFFF" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  if (!text || frame < at) return null;
  const p = sp(frame, fps, at);
  const dir = side === "left" ? -1 : 1;
  return (
    <div style={{
      position: "absolute", top, [side]: L.safe.left * 0.6, maxWidth: L.width * 0.72,
      transform: `translateX(${interpolate(p, [0, 1], [dir * L.width * 0.6, 0])}px) scale(${interpolate(p, [0, 1], [0.8, 1])})`,
      background: color, color: "#0B0E14", borderRadius: 34 * L.u, padding: `${22 * L.u}px ${34 * L.u}px`,
      fontFamily: TELUGU_FONT_STACK, fontWeight: 800, fontSize: L.type.h2 * 0.62, lineHeight: 1.3,
      boxShadow: `0 ${18 * L.u}px ${50 * L.u}px rgba(0,0,0,0.55)`, zIndex: 10,
    }}>{text}</div>
  );
};

/**
 * pro_phone — animated phone call.
 * props: caller, number, bg (photo), answerAtSec?, hangupAtSec?, redialAtSec?, redialName?,
 *        bubble?, bubbleAtSec?, bubbleSide?, sticker?, stickerAtSec?, tint?
 */
export const ProPhone: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const answerAt = props.answerAtSec !== undefined ? sec(props, "answerAtSec", 0, fps) : Infinity;
  const hangAt = props.hangupAtSec !== undefined ? sec(props, "hangupAtSec", 0, fps) : Infinity;
  const redialAt = props.redialAtSec !== undefined ? sec(props, "redialAtSec", 0, fps) : Infinity;
  const ringing = frame < answerAt && frame < hangAt && frame < redialAt;
  const inCall = frame >= answerAt && frame < hangAt && frame < redialAt;
  const ended = frame >= hangAt && frame < redialAt;
  const redial = frame >= redialAt;
  const callSecs = Math.max(0, Math.floor((frame - answerAt) / fps));
  const pulse = ((frame % 30) / 30);
  const bigName = redial ? str(props, "redialName") || "అమ్మ ❤️" : str(props, "caller") || "Unknown Number";
  const sub = redial ? "Calling..." : ringing ? str(props, "number") || "+91 7••••• ••412" : inCall ? `00:0${Math.min(9, callSecs)}` : "Call ended";
  const endedP = sp(frame, fps, hangAt === Infinity ? 99999 : hangAt);
  const checkP = sp(frame, fps, redialAt === Infinity ? 99999 : redialAt + Math.round(0.8 * fps));
  const sideH = 1060 * L.u - 32 * L.u;
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<PhotoBed src={str(props, "bg")} />}>
      <PhoneBody shake={ringing} tint={ended ? "#2A0A0E" : redial ? "#062A1A" : str(props, "tint") || "#0B1530"}>
        <div style={{ position: "absolute", top: 130 * L.u, left: 0, right: 0 }}>
          <div style={{ margin: "0 auto", width: 170 * L.u, height: 170 * L.u, borderRadius: "50%", background: redial ? "#16A34A" : "#334155", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90 * L.u, transform: `scale(${ringing ? 1 + 0.05 * Math.sin(frame / 3) : 1})` }}>
            {redial ? "👩" : "?"}
          </div>
          <T size={58 * L.u} weight={800} style={{ marginTop: 30 * L.u }}>{bigName}</T>
          <T size={38 * L.u} weight={600} color={ended ? "#F87171" : "rgba(255,255,255,0.75)"} style={{ marginTop: 10 * L.u }}>{sub}</T>
          {ringing ? <T size={32 * L.u} weight={600} color="rgba(255,255,255,0.55)" style={{ marginTop: 8 * L.u }}>Incoming call</T> : null}
        </div>
        {inCall ? (
          <div style={{ position: "absolute", top: sideH * 0.48, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 10 * L.u, height: 120 * L.u, alignItems: "center" }}>
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} style={{ width: 12 * L.u, borderRadius: 6 * L.u, background: "#94A3B8", height: (str(props, "silent") ? 6 : 10 + 60 * Math.abs(Math.sin(frame / 4 + i))) * L.u }} />
            ))}
          </div>
        ) : null}
        {ended ? (
          <div style={{ position: "absolute", top: sideH * 0.5, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${interpolate(endedP, [0, 1], [0.3, 1])})` }}>
            <div style={{ background: "#DC2626", color: "#fff", fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: 44 * L.u, padding: `${12 * L.u}px ${30 * L.u}px`, borderRadius: 16 * L.u }}>CALL ENDED</div>
          </div>
        ) : null}
        {redial ? (
          <div style={{ position: "absolute", top: sideH * 0.5, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${interpolate(checkP, [0, 1], [0, 1])})` }}>
            <div style={{ background: "#16A34A", color: "#fff", fontFamily: TELUGU_FONT_STACK, fontWeight: 900, fontSize: 46 * L.u, padding: `${12 * L.u}px ${30 * L.u}px`, borderRadius: 16 * L.u }}>{str(props, "confirmText") || "✅ కన్ఫర్మ్"}</div>
          </div>
        ) : null}
        <div style={{ position: "absolute", bottom: 110 * L.u, left: 0, right: 0, display: "flex", justifyContent: ringing ? "space-around" : "center" }}>
          {ringing ? (
            <>
              <CallButton color="#DC2626" icon="decline" />
              <CallButton color="#16A34A" icon="accept" pulse={pulse} />
            </>
          ) : (
            <CallButton color="#DC2626" icon="decline" pressed={ended ? 1 : 0} />
          )}
        </div>
      </PhoneBody>
      <Bubble text={str(props, "bubble")} at={sec(props, "bubbleAtSec", 0.6, fps)} side={(str(props, "bubbleSide") as "left") || "left"} top={L.height * 0.36} />
      {str(props, "sticker") ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: L.captionBand.top - 170 * L.u, textAlign: "center", zIndex: 12 }}>
          <Sticker text={str(props, "sticker")} bg={theme.accent} at={sec(props, "stickerAtSec", 0.4, fps)} rotate={-2} />
        </div>
      ) : null}
    </ProScene>
  );
};

const Wave: React.FC<{ x: number; y: number; w: number; h: number; color: string; seed?: number; amp?: number; bars?: number; reveal?: number }> = ({ x, y, w, h, color, seed = 0, amp = 1, bars = 28, reveal = 1 }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const bw = w / bars;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, display: "flex", alignItems: "center" }}>
      {Array.from({ length: bars }).map((_, i) => {
        const v = Math.abs(Math.sin(frame / 3.2 + i * 0.7 + seed) * Math.sin(i * 0.37 + seed * 2)) * amp;
        const on = i / bars <= reveal;
        return <div key={i} style={{ width: bw * 0.62, marginRight: bw * 0.38, height: Math.max(6 * L.u, h * (0.12 + 0.88 * v)), borderRadius: bw, background: color, opacity: on ? 1 : 0.15, boxShadow: on ? `0 0 ${14 * L.u}px ${color}` : "none" }} />;
      })}
    </div>
  );
};

/**
 * pro_voiceclone — mode "record": a voice wave turns red with REC + 00:03 counter;
 * mode "clone": the wave flies into an "AI" laptop and an identical wave comes out the other side.
 * props: mode, redAtSec?, labelIn?, labelOut?, sticker?, stickerAtSec?, bg?
 */
export const ProVoiceClone: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const mode = str(props, "mode") || "record";
  const W = L.width;
  const midY = L.height * 0.36;
  const sticker = str(props, "sticker") ? (
    <div style={{ position: "absolute", left: 0, right: 0, top: L.captionBand.top - 170 * L.u, textAlign: "center", zIndex: 12 }}>
      <Sticker text={str(props, "sticker")} bg={theme.accent} at={sec(props, "stickerAtSec", 0.5, fps)} rotate={-2} />
    </div>
  ) : null;
  if (mode === "record") {
    const redAt = sec(props, "redAtSec", 0.8, fps);
    const red = interpolate(frame, [redAt, redAt + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const color = red > 0.5 ? "#EF4444" : "#38BDF8";
    const secs = Math.min(3, Math.floor(Math.max(0, frame - redAt) / fps) + (frame >= redAt ? 1 : 0));
    return (
      <ProScene theme={theme} move="push_in" beats={beats} debugSafe={debugSafe} background={<PhotoBed src={str(props, "bg")} dim={0.5} />}>
        <Wave x={W * 0.08} y={midY - 160 * L.u} w={W * 0.84} h={320 * L.u} color={color} amp={1.1} />
        {red > 0 ? (
          <div style={{ position: "absolute", left: W * 0.08, top: midY - 290 * L.u, display: "flex", alignItems: "center", gap: 16 * L.u, opacity: red }}>
            <div style={{ width: 34 * L.u, height: 34 * L.u, borderRadius: "50%", background: "#EF4444", opacity: frame % 20 < 12 ? 1 : 0.3 }} />
            <div style={{ fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: 54 * L.u, color: "#fff", letterSpacing: "0.05em" }}>REC 00:0{secs}</div>
          </div>
        ) : null}
        {red > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(220,38,38,0) 40%, rgba(220,38,38,0.35) 100%)", opacity: red }} /> : null}
        {sticker}
      </ProScene>
    );
  }
  // clone
  const travel = interpolate(frame, [4, 4 + fps * 1.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const outRev = interpolate(frame, [fps * 1.1, fps * 2.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lap = sp(frame, fps, 0);
  const glow = 0.5 + 0.5 * Math.sin(frame / 4);
  const lw = 420 * L.u;
  const lx = (W - lw) / 2;
  const ly = midY + 40 * L.u;
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<PhotoBed src={str(props, "bg")} dim={0.5} />}>
      <div style={{ position: "absolute", left: 0, top: midY - 330 * L.u, width: W, opacity: 1 - travel * 0.6, transform: `translateY(${travel * 200 * L.u}px) scale(${1 - travel * 0.55})` }}>
        <Wave x={W * 0.12} y={0} w={W * 0.76} h={200 * L.u} color="#38BDF8" seed={1} />
        <div style={{ position: "absolute", left: 0, right: 0, top: -70 * L.u, textAlign: "center" }}><Sticker text={str(props, "labelIn") || "మీ గొంతు"} bg="#38BDF8" at={2} rotate={0} size={L.type.label} /></div>
      </div>
      <div style={{ position: "absolute", left: lx, top: ly, width: lw, transform: `scale(${interpolate(lap, [0, 1], [0.6, 1])})` }}>
        <div style={{ height: lw * 0.62, borderRadius: 22 * L.u, background: "#0F172A", border: `${8 * L.u}px solid #CBD5E1`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${60 * L.u * glow}px rgba(168,85,247,0.9)` }}>
          <div style={{ fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: 120 * L.u, color: "#C084FC", textShadow: `0 0 ${30 * L.u}px #A855F7` }}>AI</div>
        </div>
        <div style={{ height: 26 * L.u, margin: `0 -${40 * L.u}px`, borderRadius: `0 0 ${20 * L.u}px ${20 * L.u}px`, background: "#94A3B8" }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: ly + lw * 0.62 + 110 * L.u, width: W, opacity: outRev }}>
        <Wave x={W * 0.12} y={0} w={W * 0.76} h={200 * L.u} color="#EF4444" seed={1} reveal={outRev} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 210 * L.u, textAlign: "center" }}><Sticker text={str(props, "labelOut") || "AI గొంతు = మీ గొంతు"} bg="#EF4444" color="#fff" at={Math.round(fps * 1.4)} rotate={0} size={L.type.label} /></div>
      </div>
      {sticker}
    </ProScene>
  );
};

/**
 * pro_payment — a generic money-transfer screen on a phone: amount counts up, PIN dots fill,
 * then a red SCAM warning stamps on it. props: amount, payee?, bg?, warnAtSec?, warnText?, sticker?
 */
export const ProPayment: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const amount = num(props, "amount", 20000);
  const count = interpolate(frame, [6, 6 + fps * 0.8], [0, amount], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const dots = Math.min(4, Math.max(0, Math.floor((frame - fps * 1.0) / (fps * 0.18))));
  const warnAt = sec(props, "warnAtSec", 1.9, fps);
  const warn = sp(frame, fps, warnAt, { damping: 9, mass: 0.6, stiffness: 200 });
  const flash = frame >= warnAt && frame < warnAt + 4 ? 0.35 : 0;
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<PhotoBed src={str(props, "bg")} />}>
      <PhoneBody tint="#0B1F3A">
        <div style={{ position: "absolute", top: 120 * L.u, left: 0, right: 0 }}>
          <T size={36 * L.u} weight={600} color="rgba(255,255,255,0.7)">Paying to</T>
          <T size={50 * L.u} weight={800} style={{ marginTop: 8 * L.u }}>{str(props, "payee") || "Unknown • 98•••••210"}</T>
          <div style={{ marginTop: 60 * L.u, fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: 130 * L.u, color: "#fff", textAlign: "center" }}>₹{Math.round(count).toLocaleString("en-IN")}</div>
          <div style={{ marginTop: 50 * L.u, display: "flex", justifyContent: "center", gap: 30 * L.u }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} style={{ width: 36 * L.u, height: 36 * L.u, borderRadius: "50%", border: `${4 * L.u}px solid #fff`, background: i < dots ? "#fff" : "transparent" }} />
            ))}
          </div>
          <T size={32 * L.u} weight={600} color="rgba(255,255,255,0.6)" style={{ marginTop: 20 * L.u }}>Enter PIN</T>
        </div>
        <div style={{ position: "absolute", bottom: 110 * L.u, left: 60 * L.u, right: 60 * L.u, height: 110 * L.u, borderRadius: 55 * L.u, background: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <T size={46 * L.u} weight={800}>PAY</T>
        </div>
      </PhoneBody>
      {frame >= warnAt ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: L.height * 0.3, display: "flex", justifyContent: "center", zIndex: 10 }}>
          <div style={{
            transform: `scale(${interpolate(warn, [0, 1], [2.4, 1])}) rotate(-8deg)`, opacity: Math.min(1, warn * 2),
            border: `${10 * L.u}px solid #EF4444`, color: "#EF4444", background: "rgba(0,0,0,0.55)", borderRadius: 20 * L.u,
            fontFamily: "'Noto Sans', 'Noto Sans Telugu', sans-serif", fontWeight: 900, fontSize: 110 * L.u, padding: `${6 * L.u}px ${40 * L.u}px`, letterSpacing: "0.06em",
          }}>{str(props, "warnText") || "SCAM ⚠️"}</div>
        </div>
      ) : null}
      <AbsoluteFill style={{ background: "#EF4444", opacity: flash, pointerEvents: "none" }} />
      {str(props, "sticker") ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: L.captionBand.top - 170 * L.u, textAlign: "center", zIndex: 12 }}>
          <Sticker text={str(props, "sticker")} bg={theme.accent} at={sec(props, "stickerAtSec", 0.4, fps)} rotate={-2} />
        </div>
      ) : null}
    </ProScene>
  );
};

/**
 * pro_codeword — a padlock pops in and locks, the key phrase lands under it, optional steps slide in.
 * props: title (key phrase), steps[] (max 3), stepTimes[]?, bg?
 */
export const ProCodeWord: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const p = sp(frame, fps, 0, { damping: 10, mass: 0.6, stiffness: 160 });
  const lock = interpolate(frame, [10, 18], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const steps = list(props, "steps").slice(0, 3);
  const times = Array.isArray(props.stepTimes) ? (props.stepTimes as unknown[]).map(Number) : [];
  const size = 300 * L.u;
  const top = L.safe.top + 60 * L.u;
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<PhotoBed src={str(props, "bg")} dim={0.42} />}>
      <div style={{ position: "absolute", left: (L.width - size) / 2, top, width: size, height: size * 1.15, transform: `scale(${p})` }}>
        <svg viewBox="0 0 100 115" width={size} height={size * 1.15}>
          <path d="M28 52 V34 a22 22 0 0 1 44 0 V52" fill="none" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" transform={`translate(0 ${-lock * 14})`} />
          <rect x="14" y="50" width="72" height="60" rx="12" fill={theme.accent} />
          <circle cx="50" cy="76" r="8" fill="#0B0E14" />
          <rect x="46" y="80" width="8" height="16" rx="3" fill="#0B0E14" />
        </svg>
        {lock === 0 ? <div style={{ position: "absolute", inset: -40 * L.u, borderRadius: "50%", border: `${6 * L.u}px solid ${theme.accent}`, opacity: interpolate(frame, [18, 34], [0.9, 0], { extrapolateRight: "clamp" }), transform: `scale(${interpolate(frame, [18, 34], [0.8, 1.5], { extrapolateRight: "clamp" })})` }} /> : null}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: top + size * 1.2 + 20 * L.u, textAlign: "center" }}>
        <Sticker text={str(props, "title") || "సీక్రెట్ కోడ్ వర్డ్ 🔐"} bg={theme.accent} at={14} rotate={-1.5} size={L.type.h2 * 0.8} />
      </div>
      {steps.map((s, i) => {
        const at = Math.round((times[i] ?? 0.9 + i * 0.9) * fps);
        const q = sp(frame, fps, at);
        if (frame < at) return null;
        return (
          <div key={i} style={{
            position: "absolute", left: L.safe.left, right: L.width - L.safe.right, top: top + size * 1.2 + (140 + i * 115) * L.u,
            transform: `translateX(${interpolate(q, [0, 1], [(i % 2 ? 1 : -1) * L.width, 0])}px)`,
            display: "flex", alignItems: "center", gap: 18 * L.u, background: "rgba(10,12,18,0.78)", borderRadius: 18 * L.u, padding: `${14 * L.u}px ${22 * L.u}px`,
            border: `${3 * L.u}px solid rgba(255,255,255,0.18)`,
          }}>
            <div style={{ minWidth: 60 * L.u, height: 60 * L.u, borderRadius: "50%", background: theme.accent2, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: 36 * L.u }}>{i + 1}</div>
            <div style={{ fontFamily: TELUGU_FONT_STACK, fontWeight: 800, fontSize: L.type.body * 0.95, color: "#fff", lineHeight: 1.3 }}>{s}</div>
          </div>
        );
      })}
    </ProScene>
  );
};

/**
 * pro_share — a generic family chat: the video card gets forwarded (curved arrow), "sent" ticks,
 * hearts float up. props: group?, sticker?, bg?
 */
export const ProShare: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const card = sp(frame, fps, 4);
  const arrow = interpolate(frame, [10, 10 + fps * 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const sent = sp(frame, fps, Math.round(fps * 1.1));
  const W = L.width;
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<PhotoBed src={str(props, "bg")} dim={0.42} />}>
      <PhoneBody tint="#0B1F17">
        <div style={{ position: "absolute", top: 70 * L.u, left: 0, right: 0, height: 110 * L.u, background: "#14532D", display: "flex", alignItems: "center", paddingLeft: 40 * L.u, gap: 20 * L.u }}>
          <div style={{ width: 70 * L.u, height: 70 * L.u, borderRadius: "50%", background: "#22C55E", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 * L.u }}>👨‍👩‍👧</div>
          <div style={{ fontFamily: TELUGU_FONT_STACK, fontWeight: 800, fontSize: 40 * L.u, color: "#fff" }}>{str(props, "group") || "Family ❤️"}</div>
        </div>
        <div style={{ position: "absolute", right: 30 * L.u, top: 260 * L.u, width: 380 * L.u, transform: `translateX(${interpolate(card, [0, 1], [500 * L.u, 0])}px)`, background: "#166534", borderRadius: 22 * L.u, padding: 14 * L.u }}>
          <div style={{ height: 230 * L.u, borderRadius: 14 * L.u, background: "linear-gradient(135deg, #DC2626, #7C3AED)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90 * L.u }}>▶️</div>
          <div style={{ fontFamily: TELUGU_FONT_STACK, fontWeight: 700, fontSize: 30 * L.u, color: "#fff", marginTop: 10 * L.u }}>{str(props, "cardText") || "⚠️ AI వాయిస్ స్కామ్ - జాగ్రత్త!"}</div>
          <div style={{ textAlign: "right", fontSize: 30 * L.u, color: sent > 0.5 ? "#38BDF8" : "#94A3B8" }}>✓✓</div>
        </div>
      </PhoneBody>
      <svg width={W} height={L.height} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <path d={`M ${W * 0.2} ${L.height * 0.62} C ${W * 0.2} ${L.height * 0.35}, ${W * 0.55} ${L.height * 0.28}, ${W * 0.78} ${L.height * 0.3}`} fill="none" stroke={theme.accent} strokeWidth={22 * L.u} strokeLinecap="round" strokeDasharray={1400 * L.u} strokeDashoffset={1400 * L.u * (1 - arrow)} />
        {arrow > 0.95 ? <path d={`M ${W * 0.74} ${L.height * 0.26} L ${W * 0.82} ${L.height * 0.3} L ${W * 0.75} ${L.height * 0.35}`} fill="none" stroke={theme.accent} strokeWidth={22 * L.u} strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      {Array.from({ length: 6 }).map((_, i) => {
        const t0 = fps * (1.2 + i * 0.25);
        if (frame < t0) return null;
        const k = (frame - t0) / fps;
        return <div key={i} style={{ position: "absolute", left: W * (0.2 + 0.12 * i), top: L.height * 0.62 - k * 260 * L.u, fontSize: 70 * L.u, opacity: Math.max(0, 1 - k / 1.6) }}>{i % 2 ? "❤️" : "👍"}</div>;
      })}
      {str(props, "sticker") ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: L.captionBand.top - 170 * L.u, textAlign: "center", zIndex: 12 }}>
          <Sticker text={str(props, "sticker")} bg={theme.accent} at={sec(props, "stickerAtSec", 0.6, fps)} rotate={-2} />
        </div>
      ) : null}
    </ProScene>
  );
};

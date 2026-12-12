import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useLayout } from "../core/layout";
import { EASE_OUT } from "../core/motion";
import { useFontsReady } from "../core/fonts";
import { list, move, num, objs, ProTemplateProps, str } from "./shared";
import { clamp, color, SANS, sp, Stage } from "./StudioStyles";

/* ------------------------------------------------------------------------------------------------
 * pro_post_stack — real social posts, rebuilt as clean brand-free cards that stack up.
 * Use it for "people on X are saying..." beats. ONLY real, dated, verbatim posts (fact-check them and
 * put the links in the editing guide). No platform logos, no fake engagement numbers.
 * props: kicker?, title?, highlight[] (words marked yellow in every post), posts[]{name, handle, date,
 *        text, initials?, color?, kind? ("post" | "blog" | "podcast" | "interview"; anything but post gets a square avatar and a purple tag)}, atSec (0.25), gapSec (1.0), source?,
 *        paper? (#EEF1F6), accent? (#2563EB)
 * Each new card slides up from below; the earlier cards ease back, shrink and dim, so the newest
 * post is always the one focal point.
 * ---------------------------------------------------------------------------------------------- */
export const ProPostStack: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const posts = objs(props, "posts");
  const hl = list(props, "highlight").map((h) => h.toLowerCase());
  const paper = color(props, "paper", "#EEF1F6");
  const accent = color(props, "accent", "#2563EB");
  const at = Math.round(num(props, "atSec", 0.25) * fps);
  const gap = Math.round(num(props, "gapSec", 1.0) * fps);
  const W = L.safe.right - L.safe.left;
  const cardW = Math.min(W, 940 * L.u);
  const textSize = 60 * L.u;

  const bg = (
    <AbsoluteFill style={{ background: paper }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(rgba(15,23,42,0.10) ${2.2 * L.u}px, transparent ${2.4 * L.u}px)`, backgroundSize: `${44 * L.u}px ${44 * L.u}px`, backgroundPosition: `0 ${-frame * 0.6}px` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, ${accent}22 0%, transparent 60%)` }} />
    </AbsoluteFill>
  );

  const markWords = (text: string, p: number) =>
    text.split(/(\s+)/).map((w, i) => {
      const clean = w.toLowerCase().replace(/[^a-z0-9]/g, "");
      const on = clean && hl.some((h) => clean.includes(h.replace(/[^a-z0-9]/g, "")));
      return on ? (
        <span key={i} style={{ backgroundImage: "linear-gradient(#FFD60A, #FFD60A)", backgroundRepeat: "no-repeat", backgroundSize: `${p * 100}% 78%`, backgroundPosition: "0 75%", padding: `0 ${4 * L.u}px`, fontWeight: 900 }}>{w}</span>
      ) : <span key={i}>{w}</span>;
    });

  const n = posts.length;
  const kicker = str(props, "kicker");
  const title = str(props, "title");
  return (
    <Stage bg={bg} move={move(props, "push_in")} intensity={0.5} debugSafe={debugSafe}>
      {kicker || title ? (
        <div style={{ position: "absolute", left: L.safe.left, right: L.width - L.safe.right, top: L.safe.top + 10 * L.u, textAlign: "center", opacity: sp(frame, fps, 0) }}>
          {kicker ? <div style={{ display: "inline-block", fontFamily: SANS, fontWeight: 800, fontSize: L.type.label, color: "#fff", background: accent, borderRadius: 999, padding: `${8 * L.u}px ${26 * L.u}px`, letterSpacing: "0.08em" }}>{kicker}</div> : null}
          {title ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: L.type.h1 * 0.95, color: "#0F172A", marginTop: 18 * L.u, letterSpacing: "-0.03em", lineHeight: 1.05 }}>{title}</div> : null}
        </div>
      ) : null}
      {posts.map((p, i) => {
        const start = at + i * gap;
        const inP = interpolate(frame, [start, start + 14], [0, 1], { ...clamp, easing: EASE_OUT });
        if (inP <= 0) return null;
        // how many cards arrived after this one (fractional while the next is sliding in)
        let after = 0;
        for (let j = i + 1; j < n; j++) after += interpolate(frame, [at + j * gap, at + j * gap + 14], [0, 1], { ...clamp, easing: EASE_OUT });
        const baseY = L.height * 0.56 - after * 135 * L.u;
        const y = baseY + (1 - inP) * L.height * 0.5;
        const s = 1 - after * 0.07;
        const tilt = (i % 2 ? 1.2 : -1.2) * (1 - inP) * 4 + (i % 2 ? 0.6 : -0.6);
        const dim = 1 - Math.min(0.45, after * 0.22);
        const mark = interpolate(frame, [start + 12, start + 24], [0, 1], { ...clamp, easing: EASE_OUT });
        const c = color(p, "color", ["#0EA5E9", "#111827", "#7C3AED"][i % 3]);
        const kind = str(p, "kind", "post").toUpperCase();
        const blog = kind !== "POST";
        return (
          <div key={i} style={{
            position: "absolute", left: (L.width - cardW) / 2, width: cardW, top: y, transform: `translateY(-50%) scale(${s}) rotate(${tilt}deg)`,
            background: "#fff", borderRadius: 34 * L.u, padding: `${40 * L.u}px ${46 * L.u}px ${36 * L.u}px`,
            boxShadow: `0 ${30 * L.u}px ${70 * L.u}px rgba(15,23,42,${0.16 + 0.06 * inP}), 0 ${4 * L.u}px ${12 * L.u}px rgba(15,23,42,0.08)`,
            filter: `brightness(${dim})`, zIndex: i,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 22 * L.u }}>
              <div style={{ width: 96 * L.u, height: 96 * L.u, borderRadius: blog ? 22 * L.u : 999, background: c, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 38 * L.u }}>
                {str(p, "initials", str(p, "name").split(/\s+/).map((x) => x[0]).join("").slice(0, 2))}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40 * L.u, color: "#0F172A", lineHeight: 1.1 }}>{str(p, "name")}</div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30 * L.u, color: "#64748B", marginTop: 4 * L.u }}>{str(p, "handle")}</div>
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26 * L.u, color: blog ? "#7C3AED" : accent, border: `${3 * L.u}px solid currentColor`, borderRadius: 999, padding: `${4 * L.u}px ${16 * L.u}px`, letterSpacing: "0.06em" }}>{kind}</div>
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: textSize, color: "#0F172A", lineHeight: 1.22, marginTop: 28 * L.u, letterSpacing: "-0.015em" }}>
              {"“"}{markWords(str(p, "text"), mark)}{"”"}
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30 * L.u, color: "#64748B", marginTop: 24 * L.u }}>{str(p, "date")}</div>
          </div>
        );
      })}
      {str(props, "source") ? (
        <div style={{ position: "absolute", left: L.safe.left, right: L.width - L.safe.right, top: L.safe.bottom - 40 * L.u, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 24 * L.u, color: "#64748B", opacity: sp(frame, fps, at + 6) }}>{str(props, "source")}</div>
      ) : null}
    </Stage>
  );
};

#!/usr/bin/env node
/**
 * Zero-dependency storyboard validator designed to run in <50ms on an 8 GB laptop.
 * Usage: node scripts/validate_storyboard.mjs [path/to/storyboard.json]
 */

import fs from "node:fs";
import path from "node:path";

// Core templates built on engines/remotion/src/core. Everything else is "legacy".
const PRO_TYPES = [
  "pro_hook",
  "pro_phone",
  "pro_voiceclone",
  "pro_payment",
  "pro_codeword",
  "pro_share",
  "pro_cards",
  "pro_window",
  "pro_versus",
  "pro_fullbleed",
  "pro_popout",
  "pro_mystery",
  "pro_rank",
  "pro_slider",
  "pro_ticker",
  "pro_typed",
  "pro_map",
  "pro_vox",
  "pro_cold_open",
  "pro_proof_headline",
  "pro_atlas_zoom",
  "pro_stat_slam",
  "pro_then_now",
  "pro_marker_spotlight",
  "pro_archive_collage",
  "pro_poll_ender",
  "pro_freeze_intro",
  "pro_timeline_scrub",
  "pro_redacted",
  "pro_grid_pick",
  "pro_stat_card",
  "pro_broll",
  "pro_cutout",
  "pro_kinetic",
  "pro_stat",
  "pro_compare",
  "pro_news",
  "pro_quote",
  "pro_timeline",
  "pro_list",
  "pro_chapter",
  "pro_cta",
  "pro_montage",
  "pro_callout",
  "pro_glitch",
  "pro_split_reveal",
  "pro_zoom_through",
  "pro_supercut",
  "pro_text_match_cut",
  "pro_newspaper",
  // studio styles (docs/STUDIO_STYLES.md)
  "pro_studio_white",
  "pro_benchmark",
  "pro_terminal",
  "pro_app_flow",
  "pro_paper_diorama",
  "pro_pixel",
  "pro_node_flow",
  "pro_editorial_serif",
  "pro_number_stack",
  "pro_keynote_glow",
  "pro_particle_network",
  "pro_ai_chat",
  "pro_vox_isotype",
  "pro_vox_stack",
  "pro_vox_line",
  "pro_vox_receipt",
  "pro_vox_rank",
  "pro_vox_strike",
  "pro_vox_stage",
  "pro_vox_flagmap",
  "pro_post_stack",
  "pro_cutout_stage",
  "pro_footage_story",
  "pro_editorial_collage",
  // viral documentary reel collage (docs/STUDIO_STYLES.md, round 5)
  "pro_reel_portal",
  "pro_reel_offer",
  "pro_reel_clippings",
  "pro_reel_ground_punch",
  "pro_reel_lamp",
  "pro_match_cut",
  "pro_bento_grid",
  "pro_xray_scan",
  "pro_text_portal",
  "pro_scroll_number",
  "pro_vox_article",
  "pro_faceless_hero",
  "pro_minimal_reel",
  "pro_minimal_char",
  "pro_minimal_text",
  "pro_reel_fan",
  "pro_minimal_bullets",
  "pro_glow_chapter",
  "pro_iman_grid_card",
  "pro_iman_arc_word",
  "pro_case_file",
  "pro_liar_file",
  "pro_ab_protocol",
  "pro_ab_orbital",
  "pro_ab_carousel",
  "pro_ab_split_pill",
  "pro_ab_matrix",
  "pro_zh_desk_collage",
  "pro_zh_split_portrait",
  "pro_zh_dual_chart",
  "pro_zh_torn_clipping",
  "pro_zh_sliced_diagram",
  "pro_zh_two_careers",
  "pro_zha_split_flag_map",
  "pro_zha_night_outline",
  "pro_zha_signal_lock",
  "pro_zha_dot_atlas",
  "pro_zha_night_route",
  "pro_zha_island_hop",
  "pro_zha_indigo_relief",
  "pro_zha_synoptic_weather",
  "pro_zha_relief_diorama",
  "pro_zha_gold_peninsula",
];
const MULTI_BEAT_TYPES = new Set(["pro_cutout_stage", "pro_footage_story", "pro_post_stack", "pro_timeline_scrub", "pro_redacted", "pro_archive_collage", "pro_map", "pro_mystery", "pro_slider", "pro_ticker", "pro_typed", "pro_phone", "pro_voiceclone", "pro_payment", "pro_codeword", "pro_share", "pro_cards", "pro_window", "pro_versus", "pro_stat_card", "pro_timeline", "pro_list", "pro_kinetic", "pro_compare", "pro_montage", "pro_callout", "pro_zoom_through", "pro_supercut", "pro_text_match_cut", "pro_newspaper", "pro_studio_white", "pro_benchmark", "pro_terminal", "pro_app_flow", "pro_paper_diorama", "pro_pixel", "pro_node_flow", "pro_editorial_serif", "pro_number_stack", "pro_keynote_glow", "pro_particle_network", "pro_ai_chat", "pro_vox_isotype", "pro_vox_stack", "pro_vox_line", "pro_vox_receipt", "pro_vox_rank", "pro_vox_strike", "pro_vox_stage", "pro_vox_flagmap", "pro_reel_portal", "pro_reel_offer", "pro_reel_clippings", "pro_reel_ground_punch", "pro_reel_lamp", "pro_match_cut", "pro_bento_grid", "pro_xray_scan", "pro_text_portal", "pro_scroll_number", "pro_vox_article", "pro_faceless_hero", "pro_minimal_reel", "pro_minimal_char", "pro_minimal_text", "pro_reel_fan", "pro_minimal_bullets", "pro_glow_chapter", "pro_iman_grid_card", "pro_iman_arc_word", "pro_case_file", "pro_liar_file", "pro_ab_protocol", "pro_ab_orbital", "pro_ab_carousel", "pro_ab_split_pill", "pro_ab_matrix", "pro_zh_desk_collage", "pro_zh_split_portrait", "pro_zh_dual_chart", "pro_zh_torn_clipping", "pro_zh_sliced_diagram", "pro_zh_two_careers", "pro_zha_split_flag_map", "pro_zha_night_outline", "pro_zha_signal_lock", "pro_zha_dot_atlas", "pro_zha_night_route", "pro_zha_island_hop", "pro_zha_indigo_relief", "pro_zha_synoptic_weather", "pro_zha_relief_diorama", "pro_zha_gold_peninsula"]);
const VALID_ENGINES = new Set(["remotion", "manim", "map", "ffmpeg"]);
const VALID_REMOTION_TYPES = new Set([
  "industrial_documentary",
  "hook_title",
  "editorial_headline",
  "metric_counter",
  "parallax_showcase",
  "quote_card",
  "split_compare",
  "spotlight_evidence",
  "vox_collage",
  "vox_lung_autopsy",
  "vox_detective_board",
  "vox_fast_flash",
  "vox_color_band",
  "vox_grid_portrait",
  "vox_data_chart",
  "vox_red_circle_news",
  "vox_sticker_collage",
  "vox_timeline_scroll",
  "vox_population_grid",
  "vox_concentric_hierarchy",
  "vox_comparison_matrix",
  "iman_orbit_pills",
  "iman_icon_vs_grid",
  "iman_glass_network",
  "iman_3d_stage",
  "vox_org_tree",
  "vox_geo_battle_map",
  "vox_parchment_explainer",
  "doc_classified_dossier",
  "fin_crash_terminal",
  "ui_kinetic_phone",
  "tech_blueprint_cutaway",
  "swiss_kinetic_stamp",
  "riso_halftone_collage",
  "iso_money_flow",
  "flat_vector_orbital",
  "kinetic_text_wall_cutout",
  "macro_portal_match_cut",
  "blue_hub_verified_nodes",
  "crimson_puppeteer_noir",
  "text_behind_subject_accused",
  "cctv_target_hud",
  "chalkboard_sketch",
  "vhs_crt_broadcast",
  "split_wipe_slider",
  "wiretap_audio_wave",
  "card_deck_3d",
  "editorial_magazine_cover",
  "cinema_boxoffice_marquee",
  "comic_action_panels",
  "music_vinyl_player",
  "arcade_gaming_hud",
  "pastel_bento_showcase",
  "sports_versus_clash",
  "travel_boarding_postcard",
  "comedy_reaction_burst",
  "pol_parliament_hemicycle",
  "pol_election_swing",
  "pol_sanctions_embargo",
  "pol_policy_gazette",
  "pol_approval_tracker",
  "pol_diplomatic_summit",
  "pol_budget_treemap",
  "pol_breaking_newsroom",
  "pol_ideology_compass",
  "pol_alliance_radar",
  "sci_hologram_hud",
  "sci_cyberpunk_glitch",
  "sci_starship_orbit",
  "sci_neural_synapse",
  "sci_quantum_bloch",
  "sci_dna_crispr",
  "sci_spacetime_well",
  "sci_amber_mainframe",
  "sci_multiverse_nexus",
  "sci_mecha_visor",
  "doc_territory_glow_map",
  "doc_constitution_dark_article",
  "vox_clay_platform_ratio",
  "vox_split_lock_vs_bars",
  "doc_gazette_popout_clauses",
  "doc_dark_news_quote_inset",
  "pol_state_constituency_map",
  "doc_torn_paper_scroll_reveal",
  "doc_redhead_money_collage",
  "vox_dark_glow_curve",
  "ui_dark_phase_roadmap",
  "vox_cream_state_figures",
  "doc_web_footage_card",
  // core "pro" set (shared type scale, safe areas, always-moving camera) — prefer these
  ...PRO_TYPES,
]);
const VALID_MEDIA_KINDS = new Set([
  "image_url",
  "image_search",
  "video_url",
  "video_search",
  "web_screenshot",
]);
const VALID_MANIM_CLASSES = new Set([
  "DataBarChartScene",
  "NetworkFlowScene",
  "TimelineRevealScene",
  "KeyTakeawayScene",
  "ForensicLungSootScene",
]);
const VALID_FFMPEG_TYPES = new Set(["raw_clip", "photo_pan", "color_card"]);
const VALID_TRANSITIONS = new Set([
  "cut",
  "fade",
  "fadeblack",
  "wipeleft",
  "wiperight",
  "slideleft",
  "smoothleft",
  "zoomin",
  "dissolve",
  "fadewhite",
  "smoothright",
  "smoothup",
  "smoothdown",
  "slideup",
  "slidedown",
  "hblur",
  "circleopen",
  "radial",
  "pixelize",
  "squeezeh",
  // aliases
  "whip",
  "whip_left",
  "whip_right",
  "whip_up",
  "flash",
  "blur",
  "zoom",
  "glitch",
  "slideright",
  "swipe",
  "swipe_right",
  "swipe_up",
]);

/**
 * Guards against the recurring problems seen in past renders. Each rule names the problem it stops.
 */

// ---- Voice-timing estimate (same method as scripts/script_captions.py, no audio needed) ----
const TELUGU_BASE_RE = /[\u0C05-\u0C14\u0C15-\u0C39\u0C58-\u0C5A\u0C60\u0C61]/;
function syllables(word) {
  let n = 0;
  const ch = [...word];
  ch.forEach((c, i) => {
    if (TELUGU_BASE_RE.test(c) && !(i > 0 && ch[i - 1] === "\u0C4D")) n += 1;
  });
  const latin = word.replace(/[^A-Za-z0-9]/g, "");
  if (latin) n += /^\d+$/.test(latin) ? latin.length * 1.2 : Math.max(1, Math.round(latin.length / 2.6));
  return Math.max(1, n);
}
const normTok = (t) => t.toLowerCase().replace(/\u200c/g, "").replace(/[^\p{L}\p{M}\p{N}]+/gu, "");
function estimateAnchors(sb) {
  const script = (sb.meta?.captions?.script || sb.meta?.tts?.script || "").replace(/\u200c/g, "");
  if (!script.trim()) return null;
  const words = script.split(/[\s—–…]+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  const w = words.map(syllables);
  const total = w.reduce((a, b) => a + b, 0);
  const secPerSyl = Number(sb.meta?.captions?.secondsPerSyllable) || 0.119 / (Number(sb.meta?.voiceSpeed) || 1);
  const starts = [];
  let acc = 0;
  for (const x of w) {
    starts.push(acc * secPerSyl);
    acc += x;
  }
  const norm = words.map(normTok);
  const res = [];
  let from = 0;
  for (const [i, sc] of (sb.scenes || []).entries()) {
    if (i === 0) { res.push({ i, t: 0, found: true }); continue; }
    if (!sc.anchorText) { res.push({ i, t: null, found: null }); continue; }
    const toks = sc.anchorText.split(/[\s—–…]+/).map(normTok).filter(Boolean);
    let pos = -1;
    for (let p = from; p <= norm.length - toks.length; p += 1) {
      if (toks.every((t, j) => norm[p + j] === t)) { pos = p; break; }
    }
    if (pos >= 0) from = pos + 1;
    res.push({ i, t: pos >= 0 ? starts[pos] : null, found: pos >= 0 });
  }
  return { res, total: total * secPerSyl };
}

function lintQuality(sb, errors, warnings, plannedOutputs) {
  const meta = sb.meta || {};
  const vertical = Number(meta.height) > Number(meta.width);
  const scenes = sb.scenes || [];
  const total = scenes.reduce((a, s) => a + (Number(s.durationSec) || 0), 0);

  // R1 stale/ambiguous voiceover (McAfee narration reused for the Zhuhai script)
  const partsDir = meta.voicePartsDir || "assets/voice_parts";
  const hasParts = fs.existsSync(partsDir) && fs.readdirSync(partsDir).some((f) => /\.(wav|mp3|m4a|flac)$/i.test(f));
  const ttsReady = Boolean(meta.tts && meta.tts.enabled && meta.tts.script);
  if (hasParts && ttsReady && !meta.voiceSource) {
    errors.push(
      `[R1 stale voice] ${partsDir} has audio files AND meta.tts has a script. Set meta.voiceSource to "tts" or "parts" (or move the old files) so an old voiceover can't replace the new script.`,
    );
  }
  if (meta.voiceSource && !["tts", "parts", "file"].includes(meta.voiceSource)) {
    errors.push('`meta.voiceSource` must be "tts", "parts" or "file".');
  }

  // R2 Telugu captions: never Whisper; use script-timed captions
  if (meta.language === "te" && meta.burnCaptions === true && !(meta.captions && meta.captions.enabled)) {
    errors.push('[R2 captions] burnCaptions uses Whisper, which writes Hindi for Telugu speech. Use "captions": { "enabled": true } (script-timed) instead.');
  }
  if (vertical && !(meta.captions && meta.captions.enabled)) {
    warnings.push("[R2 captions] Shorts without captions lose viewers who watch muted. Add \"captions\": { \"enabled\": true }.");
  }
  if (meta.captions && meta.captions.enabled && !(meta.captions.script || (meta.tts && meta.tts.script))) {
    errors.push("[R2 captions] captions.enabled needs the spoken text in meta.tts.script or meta.captions.script.");
  }

  // R3 pacing: frozen / slow scenes
  if (vertical) {
    if (total > 180) errors.push(`[R3 pacing] Shorts must be <= 180s; storyboard is ${total.toFixed(1)}s.`);
    const first = scenes[0] || {};
    // a supercut hook changes picture every <=0.5 s, so it may run up to ~5 s
    if ((Number(first.durationSec) || 0) > (first.type === "pro_supercut" ? 5.2 : 3.2)) {
      warnings.push(`[R3 hook] First scene is ${first.durationSec}s. Keep the hook under ~3s and change the picture fast.`);
    }
    scenes.forEach((s, i) => {
      const d = Number(s.durationSec) || 0;
      const limit = MULTI_BEAT_TYPES.has(s.type) ? 6 : 4;
      if (d > limit) {
        warnings.push(`[R3 pacing] scenes[${i}] (${s.id}) holds one picture for ${d}s. Shorts need a visual change every 1-3s; split it or use a multi-beat template.`);
      }
    });
    const avg = total / Math.max(1, scenes.length);
    // meta.pacing: "fast" (default, ~2s shots) or "calm" (~3-4s shots, easier to follow)
    const avgLimit = meta.pacing === "calm" ? 4.2 : 3.2;
    if (avg > avgLimit) warnings.push(`[R3 pacing] Average shot length is ${avg.toFixed(1)}s; ${meta.pacing === "calm" ? "even calm pacing should cut every ~3-4s" : "trending Shorts cut every ~1.5-2.5s (set meta.pacing: \"calm\" for a slower edit)"}.`);
  }

  // R11 audio/video sync: every anchorText must exist in the script, in order; estimate real scene lengths
  const est = estimateAnchors(sb);
  if (est) {
    const showTiming = process.argv.includes("--timing");
    const rows = [];
    est.res.forEach((r, k) => {
      const sc = scenes[r.i];
      if (r.found === false) {
        errors.push(`[R11 sync] scenes[${r.i}] (${sc.id}) anchorText '${sc.anchorText}' is not in the script (or is out of order). That scene would drift off the voice.`);
      }
      const next = est.res.slice(k + 1).find((x) => x.t !== null);
      const len = r.t !== null ? (next ? next.t : est.total) - r.t : null;
      rows.push({ id: sc.id, start: r.t, len });
      if (vertical && len !== null && len > (MULTI_BEAT_TYPES.has(sc.type) ? 6.5 : 4.5)) {
        warnings.push(`[R11 sync] scenes[${r.i}] (${sc.id}) will last ~${len.toFixed(1)}s once synced to the voice. Add another scene/anchor inside it.`);
      }
    });
    const anchored = est.res.filter((r) => r.found).length;
    if (scenes.length > 3 && anchored < scenes.length * 0.6) {
      warnings.push(`[R11 sync] Only ${anchored}/${scenes.length} scenes have anchorText. Unanchored scenes are stretched evenly and drift from the voice.`);
    }
    if (showTiming) {
      console.log(`Estimated voice length ~${est.total.toFixed(1)}s. Scene timing after sync (estimate):`);
      for (const r of rows) console.log(`  ${r.start === null ? "  ?  " : r.start.toFixed(1).padStart(5)}s  ${r.len === null ? " ? " : r.len.toFixed(1).padStart(4)}s  ${r.id}`);
    }
  }

  // R12 fair use: copyrighted footage only as short, credited, commentary clips
  const fu = meta.fairUse || {};
  const maxClip = Number(fu.maxClipSec) || 5;
  const maxShare = Number(fu.maxSharePct) || 30;
  let thirdSec = 0;
  (meta.media || []).forEach((m, i) => {
    const prov = String(m.provider || "auto").toLowerCase();
    // hand-picked items with a stated licence (CC / public domain / Pixabay) are not third-party fair use
    if (m.pinned && m.usage === "licensed" && m.license) return;
    const third = m.kind === "video_url" || m.kind === "web_screenshot" || (m.kind === "image_url" && !m.license) || prov.includes("youtube");
    if (!third) return;
    const where = `meta.media[${i}] (${m.out})`;
    if (!m.fairUse || !String(m.fairUse.purpose || "").trim()) {
      errors.push(`[R12 fair use] ${where}: copyrighted source needs "fairUse": { "purpose": "commentary|news reporting", "credit": "Channel / Site" }.`);
    }
    if (m.kind === "video_url" || m.kind === "video_search") {
      const d = Number(m.durationSec) || maxClip;
      if (d > maxClip) errors.push(`[R12 fair use] ${where}: clip is ${d}s; keep third-party clips <= ${maxClip}s.`);
      thirdSec += Math.min(d, maxClip);
      if (m.keepAudio && !(m.fairUse && m.fairUse.allowAudio)) warnings.push(`[R12 fair use] ${where}: keepAudio uses the owner's audio; the narration should carry the video.`);
    }
    if (!m.fallback) warnings.push(`[R12 fair use] ${where}: add "optional": true and a "fallback" image/clip so the render still works if the site blocks the download.`);
  });
  if (total > 0 && (thirdSec / total) * 100 > maxShare) {
    warnings.push(`[R12 fair use] Third-party footage is ~${Math.round((thirdSec / total) * 100)}% of the video (limit ${maxShare}%). Use more original graphics/commentary.`);
  }

  // R4 legacy templates (hard-coded small text, freeze after intro)
  const legacy = scenes.filter((s) => s.engine === "remotion" && s.type && !PRO_TYPES.includes(s.type));
  if (legacy.length) {
    warnings.push(`[R4 legacy] ${legacy.length} scene(s) use legacy templates (${[...new Set(legacy.map((s) => s.type))].slice(0, 5).join(", ")}). These have tiny fixed text sizes and freeze after the intro; prefer pro_* templates.`);
  }

  // R5 text length that cannot fit a phone screen
  scenes.forEach((s, i) => {
    if (!String(s.type || "").startsWith("pro_")) return;
    const p = s.props || {};
    for (const k of ["title", "headline", "question", "label"]) {
      const v = typeof p[k] === "string" ? p[k] : "";
      const max = vertical ? (k === "label" ? 60 : 48) : 80;
      if (v.length > max) warnings.push(`[R5 text] scenes[${i}] (${s.id}) props.${k} is ${v.length} characters; keep it under ${max} so it stays big on a phone.`);
    }
  });

  // R6 missing pictures (scene would render empty)
  const assetOk = (v) => {
    if (typeof v !== "string" || !v.trim() || /^https?:\/\//i.test(v)) return true;
    const n = v.trim().replace(/\\/g, "/");
    if (!/\.(png|jpe?g|webp|gif|mp4|mov|webm|m4v)$/i.test(n)) return true;
    return fs.existsSync(n) || plannedOutputs.has(n);
  };
  const walk = (v, where) => {
    if (typeof v === "string") {
      if (!assetOk(v)) errors.push(`[R6 missing media] ${where}: '${v}' does not exist and is not produced by meta.media or meta.cutouts.`);
    } else if (Array.isArray(v)) v.forEach((x, j) => walk(x, `${where}[${j}]`));
    else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => walk(x, `${where}.${k}`));
  };
  scenes.forEach((s, i) => {
    if (s.engine === "remotion" && String(s.type || "").startsWith("pro_")) walk(s.props || {}, `scenes[${i}] (${s.id}).props`);
  });

  // R14 supercut: every clip <= 0.5 s, enough clips to read as a supercut, all of them fit, title gets time
  const fps = Number(meta.fps) || 30;
  scenes.forEach((s, i) => {
    if (s.type !== "pro_supercut") return;
    const p = s.props || {};
    const where = `scenes[${i}] (${s.id})`;
    const clips = Array.isArray(p.clips) ? p.clips : [];
    const n = clips.length || Math.max(3, Math.round(Number(p.count) || 12));
    const slots = supercutSlots(n, fps, Math.round((Number(s.durationSec) || 0) * fps), p);
    if (n < 6) warnings.push(`[R14 supercut] ${where}: only ${n} clips. A supercut needs 6+ different people/cards to read as one.`);
    const asked = Number(p.bpm) > 0 ? (60 / Number(p.bpm)) * (Number(p.beatsPerClip) || 0.5) : Number(p.clipSec) || 0.32;
    if (!Array.isArray(p.beats) && asked > 0.5) warnings.push(`[R14 supercut] ${where}: clip length ${asked.toFixed(2)}s is over 0.5 s; it is clamped to 0.5 s. Use shorter clips or a faster bpm.`);
    if (Array.isArray(p.beats)) {
      for (let k = 1; k < p.beats.length; k++) if (p.beats[k] - p.beats[k - 1] > 0.5) { warnings.push(`[R14 supercut] ${where}: beats ${p.beats[k - 1]}-${p.beats[k]} leave a ${(p.beats[k] - p.beats[k - 1]).toFixed(2)}s clip; keep every clip <= 0.5 s.`); break; }
    }
    if (slots.length < n) warnings.push(`[R14 supercut] ${where}: only ${slots.length}/${n} clips fit in ${s.durationSec}s. Lengthen the scene or shorten clipSec.`);
    const lastEnd = slots.length ? slots[slots.length - 1].end / fps : 0;
    const tail = (Number(s.durationSec) || 0) - lastEnd;
    if (p.title && tail < 0.7) warnings.push(`[R14 supercut] ${where}: the title card gets ${tail.toFixed(2)}s after the last clip; give it >= 0.7 s (lengthen durationSec).`);
    if (!p.title && tail > 0.4) warnings.push(`[R14 supercut] ${where}: ${tail.toFixed(2)}s of end card with no title. Add props.title or shorten the scene.`);
    if (p.clipAudio && !clips.some((c) => (typeof c === "string" ? c : c && c.src))) warnings.push(`[R14 supercut] ${where}: clipAudio is on but no clip has a src; the illustrated fallback has no audio (sound design adds ticks instead).`);
    clips.forEach((c, k) => {
      const src = typeof c === "string" ? c : c && c.src;
      if (src && !/\.(mp4|mov|webm|m4v)$/i.test(String(src))) warnings.push(`[R14 supercut] ${where}.clips[${k}]: '${src}' is a still. Supercut clips should be video of someone saying the word.`);
    });
  });

  // R15 text match cut: both words present, A is readable before the match, B holds after it
  scenes.forEach((s, i) => {
    if (s.type !== "pro_text_match_cut") return;
    const p = s.props || {};
    const where = `scenes[${i}] (${s.id})`;
    if (p.mode === "pages") {
      const phrase = typeof p.phrase === "string" ? p.phrase : "";
      if (!phrase) { errors.push(`[R15 match cut] ${where}: mode "pages" needs props.phrase (the words that stay locked on screen).`); return; }
      const pages = Array.isArray(p.pages) ? p.pages : [];
      const n = Math.max(pages.length, Number(p.count) || pages.length || 12);
      const ps = Number.isFinite(Number(p.pageSec)) ? Number(p.pageSec) : 0.2;
      if (n < 6) warnings.push(`[R15 match cut] ${where}: ${n} pages; the pages effect needs 6+ different pages to read.`);
      if (ps > 0.35) warnings.push(`[R15 match cut] ${where}: pageSec ${ps}s; the trend swaps pages every 0.1-0.3 s.`);
      if (phrase.length > 28) warnings.push(`[R15 match cut] ${where}: phrase is ${phrase.length} chars; keep it to a name or 1-3 words so it stays big.`);
      if (pages.length && pages.length < n) warnings.push(`[R15 match cut] ${where}: ${pages.length} pages cycled to ${n}; repeated pages are noticeable, add more.`);
      pages.forEach((pg, k) => {
        if (pg && typeof pg === "object" && pg.image && !(Array.isArray(pg.focus) && pg.focus.length === 4)) warnings.push(`[R15 match cut] ${where}.pages[${k}]: screenshot without focus [x,y,w,h]; the phrase won't line up. Mark where the phrase is in the picture.`);
        const t = typeof pg === "string" ? pg : pg && pg.text;
        if (t && !String(t).includes(phrase)) warnings.push(`[R15 match cut] ${where}.pages[${k}]: text does not contain the phrase '${phrase}'; filler is used instead.`);
      });
      return;
    }
    const a = p.from && typeof p.from.text === "string" ? p.from.text : "";
    const b = p.to && typeof p.to.text === "string" ? p.to.text : "";
    if (!a || !b) { errors.push(`[R15 match cut] ${where}: props.from.text and props.to.text are both required.`); return; }
    const d = Number(s.durationSec) || 0;
    const mode = p.mode || "morph";
    const at = Number.isFinite(Number(p.matchAtSec)) ? Number(p.matchAtSec) : d * 0.4;
    const len = Number.isFinite(Number(p.matchSec)) ? Number(p.matchSec) : mode === "align" ? 0.35 : 0.45;
    if (at < 0.5) warnings.push(`[R15 match cut] ${where}: matchAtSec ${at}s; show word A for >= 0.5 s so the viewer reads it before it changes.`);
    if (d - (at + len) < 0.6) warnings.push(`[R15 match cut] ${where}: word B holds ${(d - at - len).toFixed(2)}s after the match; give it >= 0.6 s.`);
    if (len < 0.2 || len > 0.8) warnings.push(`[R15 match cut] ${where}: matchSec ${len}s; keep the match 0.2-0.8 s (snappy, but long enough to see the letters move).`);
    if (mode === "morph") {
      const la = new Set([...a.toLowerCase()].filter((c) => c.trim()));
      const shared = [...b.toLowerCase()].filter((c) => la.has(c)).length;
      if (!shared) warnings.push(`[R15 match cut] ${where}: '${a}' and '${b}' share no letters, so "morph" just crossfades. Use mode "align" or "shape", or pick words that share letters.`);
    }
    if (mode === "shape" && !p.to.shape) warnings.push(`[R15 match cut] ${where}: mode "shape" without props.to.shape; defaulting to "box".`);
    if (!["morph", "align", "shape"].includes(mode)) errors.push(`[R15 match cut] ${where}: mode must be morph | align | shape | pages.`);
    for (const [k, t] of [["from", a], ["to", b]]) if (t.length > 16) warnings.push(`[R15 match cut] ${where}: ${k}.text is ${t.length} chars; a match cut reads best with one short word or number (<= 16 chars).`);
  });
}

// R17 hook + on-screen language (tech channel, docs/TECH_SHORTS_PLAYBOOK.md)
// R18 sound: key beats only, one alarm max
const TELUGU_RE = /[ఀ-౿]/;
const VOICE_ONLY_KEYS = new Set(["anchorText", "notes", "note", "comment", "say", "voiceLine", "script", "spoken", "alt"]);
const DARK_TRANSITIONS = new Set(["fade", "fadeblack", "fadegrays", "dip", "dipblack", "dip_to_black", "iris", "circleclose", "circleopen", "fade_from_black"]);
const ALERT_RE = /(alarm|siren|alert)/i;

function hexLuma(c) {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(c || "").trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split("").map((x) => x + x).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function teluguStrings(obj, path, out) {
  if (out.length >= 3 || obj == null) return out;
  if (typeof obj === "string") {
    if (TELUGU_RE.test(obj)) out.push(`${path}='${obj.slice(0, 24)}'`);
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => teluguStrings(v, `${path}[${i}]`, out));
  } else if (typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) if (!VOICE_ONLY_KEYS.has(k)) teluguStrings(v, `${path}.${k}`, out);
  }
  return out;
}

function lintTechRules(sb, errors, warnings) {
  const meta = sb.meta || {};
  const scenes = sb.scenes || [];
  const vertical = Number(meta.height) > Number(meta.width);
  // meta.legacy: true marks an already-shipped storyboard made before these rules; they only warn there.
  const fail = meta.legacy ? warnings : errors;

  // --- on-screen language: no Telugu script, big English / Tenglish keywords
  scenes.forEach((s, i) => {
    const hits = teluguStrings(s.props, "props", []);
    if (hits.length) fail.push(`[R17 on-screen text] scenes[${i}] (${s.id}): Telugu script on screen (${hits.join(", ")}). Use big English or Tenglish keywords (Latin letters); the Telugu stays in the voice.`);
  });
  const cap = meta.captions || {};
  const spoken = String(cap.script || (meta.tts && meta.tts.script) || "");
  if (cap.enabled) {
    const mode = String(cap.mode || "script").toLowerCase();
    if (mode === "keywords") {
      const kws = Array.isArray(cap.keywords) ? cap.keywords : [];
      const running = String(cap.style || "").toLowerCase() === "running"; // small full-voice captions (docs/GROWTH_RULES.md)
      const maxWords = running ? 5 : 3;
      if (!kws.length) errors.push('[R17 captions] mode "keywords" needs meta.captions.keywords: [{ "text": "10 LAKH satellites", "key": "10 LAKH", "anchor": "<spoken word>" }].');
      kws.forEach((k, j) => {
        const t = String(typeof k === "string" ? k : (k && k.text) || "");
        if (TELUGU_RE.test(t)) errors.push(`[R17 captions] keywords[${j}] '${t}' is Telugu script; write it in English or Tenglish.`);
        const n = t.split(/\s+/).filter(Boolean).length;
        if (n > maxWords) warnings.push(`[R17 captions] keywords[${j}] '${t}' has ${n} words; keep at most ${maxWords}.`);
        if (k && typeof k === "object" && k.anchor == null && k.atSec == null) warnings.push(`[R17 captions] keywords[${j}] '${t}' has no anchor (spoken word) or atSec; it will follow the previous keyword.`);
      });
      const px = Number(cap.fontPx || 92);
      const [minPx, maxPx] = running ? [48, 64] : [80, 100];
      if (vertical && (px < minPx || px > maxPx)) warnings.push(`[R17 captions] keyword fontPx ${px}; the channel size is ${minPx}-${maxPx} px${running ? " for running captions" : ""}.`);
    } else if (TELUGU_RE.test(spoken) && !cap.allowTeluguScript) {
      fail.push('[R17 captions] captions would put the Telugu script on screen. Use "mode": "keywords" with 2-3 word English / Tenglish pages (bold, ~92 px, outlined, key word in yellow).');
    }
  }

  // --- hook: payoff on the first frame, bright, no black / fade frames in the first 3 s
  if (vertical && scenes.length) {
    const first = scenes[0];
    const fp = first.props || {};
    if (!meta.hook || !meta.hook.payoff) warnings.push('[R17 hook] Add meta.hook.payoff: the shock / payoff in one English line. The first spoken line and the first frame must both say it (not the problem).');
    const hasText = ["title", "text", "lines", "headline", "claim", "hook", "kicker", "stat", "number", "value", "big", "strips", "masked", "words"].some((k) => fp[k] != null && fp[k] !== "");
    if (!hasText) warnings.push(`[R17 hook] scenes[0] (${first.id}) has no on-screen claim (title / text / lines / stat). Frame 1 must show the payoff in big words.`);
    const bgs = ["bg", "background", "bgColor", "backgroundColor", "paper"].map((k) => fp[k]).filter((v) => typeof v === "string");
    if (!bgs.length && meta.theme && typeof meta.theme.bg === "string") bgs.push(meta.theme.bg);
    for (const c of bgs) {
      const l = hexLuma(c);
      if (l != null && l < 0.3) fail.push(`[R17 hook] scenes[0] (${first.id}) background ${c} is dark (luma ${l.toFixed(2)}). The first frame must be bright (luma >= 0.3); dark-space looks lose 55% of viewers in 3 s.`);
    }
    if (fp.fadeIn || fp.fadeFromBlack || DARK_TRANSITIONS.has(String(first.transition || "").toLowerCase())) fail.push(`[R17 hook] scenes[0] (${first.id}) fades in. Frame 1 must be a full, bright picture (no fade from black).`);
    let t = 0;
    scenes.forEach((s, i) => {
      if (i > 0 && t < 3.0 && DARK_TRANSITIONS.has(String(s.transition || "").toLowerCase())) {
        fail.push(`[R17 hook] scenes[${i}] (${s.id}) uses '${s.transition}' at ~${t.toFixed(1)}s. No black or fade frames in the first 3 s (SpaceX Short: a black frame at 2.9 s). Use a hard cut, a whip or a match cut.`);
      }
      t += Number(s.durationSec) || 0;
    });
  }

  // --- sound: key beats only, curated palette, one alarm max
  const snd = meta.sound && typeof meta.sound === "object" ? meta.sound : null;
  let alerts = 0;
  const alertAt = [];
  scenes.forEach((s, i) => {
    for (const c of Array.isArray(s.sfxCues) ? s.sfxCues : []) if (c && ALERT_RE.test(String(c.name || ""))) { alerts++; alertAt.push(`scenes[${i}]`); }
    if (s.sfx && ALERT_RE.test(String(s.sfx))) { alerts++; alertAt.push(`scenes[${i}].sfx`); }
  });
  if (alerts > 1) errors.push(`[R18 sound] ${alerts} alarm / alert sounds (${alertAt.join(", ")}). Use an alarm at most ONCE per video; give the other moments a slam, sub drop or chime.`);
  if (snd && String(snd.cutSfx || "beats").toLowerCase() === "all") warnings.push('[R18 sound] meta.sound.cutSfx "all" plays a sound on every slide change. Use "beats" and mark the 3-6 key scenes with "beat": true.');
  if (snd && snd.palette && !["auto", "pleasant", "intense"].includes(String(snd.palette))) errors.push('[R18 sound] meta.sound.palette must be "auto", "pleasant" or "intense".');
  if (meta.transitionSfx && !(snd && snd.cutSfx === "all") && !scenes.some((s) => s.beat)) warnings.push("[R18 sound] meta.transitionSfx is set but no scene has \"beat\": true, so it will never play (sounds only play on key beats).");
  const nBeats = scenes.filter((s, i) => i > 0 && s.beat).length;
  if (vertical && snd && scenes.length > 6) {
    if (nBeats === 0) warnings.push('[R18 sound] No scene is marked "beat": true. Mark the 3-6 key moments (big number, twist, payoff) so they get a sound; every other cut stays silent.');
    else if (nBeats > Math.max(6, Math.ceil(scenes.length * 0.35))) warnings.push(`[R18 sound] ${nBeats}/${scenes.length - 1} cuts are marked "beat". Sound on every other slide reads as noise; keep it to the 3-6 key moments.`);
  }
  const perScene = scenes.filter((s) => s.sfx).length;
  if (scenes.length > 6 && perScene > scenes.length * 0.4) warnings.push(`[R18 sound] ${perScene}/${scenes.length} scenes carry their own sfx file. Keep sounds for the key beats only.`);
}

// R19 visuals: no plain text slides (Ramakanth, 12 Dec 2026: "plain, no images, boring")
// Every Short scene must carry a real picture, cut-out or footage. Text-only template scenes are allowed
// only as short punctuation (<= 1.2 s) and never two in a row.
const VISUAL_KEYS = /\.(png|jpe?g|webp|gif|mp4|mov|webm|m4v|svg)$/i;
function hasVisual(v) {
  if (typeof v === "string") return VISUAL_KEYS.test(v);
  if (Array.isArray(v)) return v.some(hasVisual);
  if (v && typeof v === "object") return Object.values(v).some(hasVisual);
  return false;
}
// drawn-world templates that are full pictures by themselves (maps, dioramas) count as visual
const VISUAL_TYPES = new Set(["pro_map", "pro_atlas_zoom", "pro_vox_flagmap", "pro_paper_diorama", "pro_ab_protocol", "pro_ab_orbital", "pro_ab_matrix", "pro_zh_desk_collage", "pro_zh_dual_chart", "pro_zh_torn_clipping", "pro_zh_sliced_diagram", "pro_zh_two_careers", "pro_zha_split_flag_map", "pro_zha_night_outline", "pro_zha_signal_lock", "pro_zha_dot_atlas", "pro_zha_night_route", "pro_zha_island_hop", "pro_zha_indigo_relief", "pro_zha_synoptic_weather", "pro_zha_relief_diorama", "pro_zha_gold_peninsula", "map"]);
function lintVisuals(sb, errors, warnings) {
  const meta = sb.meta || {};
  const vertical = Number(meta.height || 1920) > Number(meta.width || 1080);
  if (!vertical || meta.allowTextSlides === true) return;
  const scenes = sb.scenes || [];
  let run = 0;
  const plain = [];
  scenes.forEach((s, i) => {
    const visual = hasVisual(s.props || {}) || hasVisual(s.media || {}) || s.engine !== "remotion" || VISUAL_TYPES.has(s.type);
    if (visual) { run = 0; return; }
    run += 1;
    plain.push(`${s.id || i}`);
    const d = Number(s.durationSec || 0);
    if (d > 1.2) errors.push(`[R19 visuals] scenes[${i}] (${s.id}) is ${d}s of text / template with no picture, cut-out or footage. Use real cut-outs (pro_cutout_stage, pro_cutout, pro_popout) or photos; plain text slides read as boring.`);
    if (run >= 2) errors.push(`[R19 visuals] scenes[${i}] (${s.id}) is the 2nd text-only scene in a row. Never two plain slides back to back.`);
  });
  if (scenes.length && plain.length / scenes.length > 0.2) errors.push(`[R19 visuals] ${plain.length}/${scenes.length} scenes have no picture (${plain.slice(0, 6).join(", ")}). At least 80% of a Short's scenes need real images, cut-outs or footage.`);
}

// R20 publish keywords (Ramakanth, 12 Dec 2026): the AI singularity Short had a Telugu-only title and no English
// tech keywords in the description, so YouTube search sent non-tech viewers. Every new video declares its English
// search keywords up front; scripts/check_publish_text.py uses them to check title_and_description.txt.
const TELUGU_ANY = /[\u0C00-\u0C7F]/;
function lintPublish(sb, errors, warnings) {
  const meta = sb.meta || {};
  const fail = meta.legacy ? warnings : errors;
  const kws = meta.publish && Array.isArray(meta.publish.keywords) ? meta.publish.keywords.map((k) => String(k).trim()).filter(Boolean) : [];
  if (!kws.length) {
    fail.push('[R20 publish] Set meta.publish.keywords: the English tech keywords people search, primary first (e.g. ["AI Singularity", "Elon Musk", "Sam Altman"]). The one title starts with keywords[0]; check with scripts/check_publish_text.py.');
    return;
  }
  kws.forEach((k, j) => {
    if (TELUGU_ANY.test(k) || !/^[A-Za-z0-9]/.test(k)) errors.push(`[R20 publish] meta.publish.keywords[${j}] '${k}' must be English (what people type in YouTube search).`);
  });
  if (kws.length > 6) warnings.push(`[R20 publish] ${kws.length} keywords; keep 2-5 (the description's first line has to carry all of them).`);
}

// R21 monetization & YPP Green-$ guard (mirrors scripts/gate/monetization.py in <5ms)
const REPOST_URL_RE = /https?:\/\/(?:www\.|m\.|vm\.)?(?:tiktok\.com\/|instagram\.com\/(?:reel|reels)\/|youtube\.com\/shorts\/|facebook\.com\/reel\/|mojapp\.in\/|sharechat\.com\/|douyin\.com\/)/i;
const THIRD_PARTY_VID_RE = /https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch|youtu\.be\/|x\.com\/|twitter\.com\/|reddit\.com\/|vimeo\.com\/|dailymotion\.com\/)/i;
const WATERMARK_RE = /(?:^|[/\\_\-.])(tiktok|capcut|inshot|kinemaster|filmora|veed[_-]?io|shutterstock|gettyimages|getty[_-]?preview|istock(?:photo)?|pond5|123rf|alamy|depositphotos|storyblocks[_-]?preview|watermarked)(?:[/\\_\-.]|$)/i;
const RISKY_MUSIC_RE = /(?:^|[/\\_\-.])(spotify|ytmp3|mp3skull|pagalworld|naasongs|sensongs|bollywood|tollywood|kollywood|official[_-]?audio|full[_-]?song|movie[_-]?bgm|ost[_-]?track)(?:[/\\_\-.]|$)/i;
const SYNTHETIC_RE = /(?:^|[/\\_\-.])(flow[_-]|veo[_-]?[23]?|kling|runway|midjourney|sora|nanobanana|[_-]nb[_-]|synthetic[_-]|ai[_-]?gen)/i;
const HARD_AD_RE = /\b(fuck(?:ing|ed|er|s)?|motherfuck\w*|shit(?:ty)?|bitch(?:es)?|asshole|bastard|cunt|wtf|stfu|commit\s+suicide|how\s+to\s+kill\s+yourself|how\s+to\s+make\s+a\s+bomb|bomb[\s-]?making|porn(?:hub|ography)?|xxx\s+video|nude\s+leak|sex\s+tape|1xbet|melbet|parimatch|stake\.com|rummy\s+earning\s+app)\b|(?:లవడా|బూతులు|దెంగు|ఆత్మహత్య\s+ఎలా|బాంబు\s+తయారీ\s+ఎలా|బెట్టింగ్\s+యాప్\s+లింక్)/i;
const DANGEROUS_TECH_RE = /\b(how\s+to\s+hack\s+(?:wifi|instagram|whatsapp|gmail|bank|password|account)|hack\s+any\s+(?:phone|password|account)|ddos\s+attack\s+tutorial|phishing\s+kit|mod\s+apk\s+download|cracked\s+(?:software|apk|version)|keygen\s+download|free\s+netflix\s+(?:account|cookies|hack)|pirated\s+movie\s+download|ibomma\s+link|movierulz\s+link|carding\s+tutorial)\b|(?:పాస్‌?వర్డ్\s+ఎలా\s+హ్యాక్|వైఫై\s+హ్యాక్\s+చేయడం\s+ఎలా|మోడ్\s+ఏపీకే\s+డౌన్‌?లోడ్)/i;
const EARLY_SENSITIVE_RE = /\b(suicide|murder(?:ed)?|massacre|terrorist|rape|dead\s+bodies|bloodshed|gunshot)\b|(?:ఆత్మహత్య|హత్య|రక్తపాతం|ఉగ్రవాది|రేప్|శవాలు)/i;

function collectStrings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => collectStrings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => collectStrings(x, out));
  return out;
}

function lintMonetization(sb, errors, warnings) {
  const meta = sb.meta || {};
  const fail = meta.legacy ? warnings : errors;
  const scenes = sb.scenes || [];
  const vertical = Number(meta.height || 1920) > Number(meta.width || 1080);
  const maxClip = vertical ? 5.0 : 8.0;

  const bgm = String(meta.bgMusic || "").trim();
  if (bgm && RISKY_MUSIC_RE.test(bgm) && !meta.musicLicense) {
    fail.push(`[R21 monetization] meta.bgMusic '${bgm}' looks like commercial / non-royalty-free music. Use royalty-free studio stems or set meta.musicLicense to prevent Content ID demonetization.`);
  }

  const thirdPartyOuts = new Set();
  let syntheticDetected = false;
  (Array.isArray(meta.media) ? meta.media : []).forEach((m, idx) => {
    if (!m || typeof m !== "object") return;
    const w = `meta.media[${idx}]`;
    const url = String(m.url || "").trim();
    const out = String(m.out || "").trim().replace(/\\/g, "/");
    const prov = String(m.provider || "").toLowerCase();
    if (url && REPOST_URL_RE.test(url)) {
      fail.push(`[R21 monetization] ${w} pulls from a short-form repost URL ('${url.slice(0, 70)}'). TikTok/Reels/Shorts re-uploads trigger YPP Reused Content rejection.`);
    }
    for (const [lbl, val] of [["url", url], ["out", out], ["query", String(m.query || "")]]) {
      const wm = WATERMARK_RE.exec(val);
      if (wm) fail.push(`[R21 monetization] ${w} ${lbl} references watermarked/competitor source '${wm[1]}'.`);
    }
    const isThirdPartyVid = (url && THIRD_PARTY_VID_RE.test(url)) || (m.kind === "video_search" && prov.includes("youtube"));
    if (isThirdPartyVid) {
      if (out) thirdPartyOuts.add(out);
      const fu = m.fairUse;
      if (!fu || typeof fu !== "object" || !String(fu.purpose || "").trim() || !String(fu.credit || "").trim()) {
        fail.push(`[R21 monetization] ${w} fetches third-party video without fairUse: { purpose, credit } attribution.`);
      }
      if (Number(m.durationSec || 0) > maxClip) {
        fail.push(`[R21 monetization] ${w} trims ${m.durationSec}s of continuous third-party video (max ${maxClip}s per clip).`);
      }
      if (m.keepAudio || m.audio === true) {
        fail.push(`[R21 monetization] ${w} keeps third-party video audio, risking Content ID claims.`);
      }
    }
    if (SYNTHETIC_RE.test(out)) syntheticDetected = true;
  });

  const totalDur = scenes.reduce((a, s) => a + (Number(s.durationSec) || 0), 0) || 1;
  let thirdPartyDur = 0;
  let placeholderDur = 0;

  scenes.forEach((s, i) => {
    const dur = Number(s.durationSec) || 0;
    const props = s.props || {};
    const strs = collectStrings(props);
    strs.forEach((st) => {
      const wm = WATERMARK_RE.exec(st);
      if (wm) fail.push(`[R21 monetization] scenes[${i}] (${s.id}) uses watermarked/competitor asset '${st.slice(0, 60)}'.`);
      if (SYNTHETIC_RE.test(st)) syntheticDetected = true;
      const norm = st.replace(/\\/g, "/");
      if (thirdPartyOuts.has(norm)) {
        thirdPartyDur += dur;
        if (dur > maxClip) fail.push(`[R21 monetization] scenes[${i}] (${s.id}) holds third-party clip '${norm}' for ${dur}s (max ${maxClip}s).`);
      }
    });
    if (props.keepClipAudio || (props.clipVolume != null && props.clipVolume !== 0 && props.clipVolume !== false)) {
      fail.push(`[R21 monetization] scenes[${i}] (${s.id}) unmutes raw clip audio.`);
    }
    if (strs.some((st) => st.includes("bg_dark.png")) && strs.filter((st) => /\.[a-z0-9]{2,4}$/i.test(st)).length <= 1) {
      placeholderDur += dur;
    }
    const visText = Object.entries(props)
      .filter(([k]) => !["media", "bg", "image", "video", "cutout", "alts", "anchorText"].includes(k))
      .flatMap(([, v]) => collectStrings(v))
      .join(" ");
    const badAd = HARD_AD_RE.exec(visText);
    if (badAd) fail.push(`[R21 monetization] scenes[${i}] (${s.id}) on-screen text has advertiser-blocked term '${badAd[0]}'.`);
    const badTech = DANGEROUS_TECH_RE.exec(visText);
    if (badTech) fail.push(`[R21 monetization] scenes[${i}] (${s.id}) on-screen text has prohibited tech/piracy phrase '${badTech[0]}'.`);
    if (i === 0) {
      const sens = EARLY_SENSITIVE_RE.exec(visText);
      if (sens) warnings.push(`[R21 monetization] scenes[0] hook text uses ad-sensitive word '${sens[0]}' in opening frame (risks Yellow $).`);
    }
  });

  if (thirdPartyDur / totalDur > 0.45) {
    fail.push(`[R21 monetization] Third-party clips cover ${Math.round((thirdPartyDur / totalDur) * 100)}% of video runtime (max 45% before Reused Content demonetization).`);
  }
  if (scenes.length >= 4 && placeholderDur / totalDur > 0.5) {
    fail.push(`[R21 monetization] Placeholder bg_dark.png covers ${Math.round((placeholderDur / totalDur) * 100)}% of video (fails YPP Inauthentic/Mass-Produced review).`);
  }

  const spoken = String((meta.tts && meta.tts.script) || (meta.captions && meta.captions.script) || "");
  if (spoken) {
    const badAd = HARD_AD_RE.exec(spoken);
    if (badAd) fail.push(`[R21 monetization] Spoken script contains advertiser-blocked term '${badAd[0]}'.`);
    const badTech = DANGEROUS_TECH_RE.exec(spoken);
    if (badTech) fail.push(`[R21 monetization] Spoken script contains prohibited tech/piracy phrase '${badTech[0]}'.`);
  }

  if (syntheticDetected && meta.syntheticDisclosure !== true) {
    warnings.push("[R21 monetization] Realistic AI media detected without meta.syntheticDisclosure: true. Remember to tick 'Altered content: Yes' in YouTube Studio.");
  }
}

// R16 newspaper: headline short enough to stay big, every clipping gets time for its edit beats
function lintNewspaper(sb, errors, warnings) {
  (sb.scenes || []).forEach((s, i) => {
    if (s.type !== "pro_newspaper") return;
    const p = s.props || {};
    const where = `scenes[${i}] (${s.id})`;
    const clips = Array.isArray(p.clippings) && p.clippings.length ? p.clippings : [p];
    const d = Number(s.durationSec) || 0;
    const starts = clips.map((c, k) => (Number.isFinite(Number(c.atSec)) ? Number(c.atSec) : (k * d) / clips.length));
    clips.forEach((c, k) => {
      const w = `${where}${clips === p.clippings ? `.clippings[${k}]` : ""}`;
      if (!c.headline) errors.push(`[R16 newspaper] ${w}: headline is required.`);
      if (c.headline && String(c.headline).length > 70) warnings.push(`[R16 newspaper] ${w}: headline is ${String(c.headline).length} chars; keep it under ~70 so it stays big (it is your own summary, not the full article title).`);
      if (c.headline && !(Array.isArray(c.highlight) && c.highlight.length)) warnings.push(`[R16 newspaper] ${w}: no highlight[] words. The marker wipe on the key words is what makes the shot read.`);
      if (c.deck && String(c.deck).length > 140) warnings.push(`[R16 newspaper] ${w}: deck is ${String(c.deck).length} chars; 1-2 short lines read best.`);
      const end = k + 1 < clips.length ? starts[k + 1] : d;
      const typeSec = String(c.headline || "").length / (Number(c.cps) || 24);
      const need = typeSec + (c.deck ? 1.4 : 0.6) + 0.6;
      if (end - starts[k] < need) warnings.push(`[R16 newspaper] ${w}: on screen ${(end - starts[k]).toFixed(2)}s; typing the headline takes ~${typeSec.toFixed(1)}s, so give it >= ${need.toFixed(1)}s (or raise cps) so the marker, deck and focus pull finish.`);
      if (c.image && !/\.png$/i.test(String(c.image))) warnings.push(`[R16 newspaper] ${w}: image should be a transparent cut-out PNG (meta.cutouts), not a rectangle photo.`);
    });
  });
}

/** Mirrors supercutSlots() in engines/remotion/src/pro/CutStyles.tsx and scripts/supercut_timing.py. */
function supercutSlots(n, fps, totalFrames, p) {
  const beats = Array.isArray(p.beats) ? p.beats.map(Number).filter((t) => Number.isFinite(t) && t >= 0) : [];
  const starts = [];
  if (beats.length >= n) {
    for (let i = 0; i < n; i++) starts.push(beats[i]);
    starts.push(beats.length > n ? beats[n] : beats[n - 1] + Math.min(0.5, beats[n - 1] - (beats[n - 2] ?? 0) || 0.32));
  } else {
    const bpm = Number(p.bpm) || 0;
    const base = bpm > 0 ? (60 / bpm) * (Number.isFinite(Number(p.beatsPerClip)) && p.beatsPerClip !== undefined ? Number(p.beatsPerClip) : 0.5) : Number.isFinite(Number(p.clipSec)) && p.clipSec !== undefined ? Number(p.clipSec) : 0.32;
    const clamped = Math.max(0.12, Math.min(0.5, base));
    const accel = p.accelerate ? 0.92 : 1;
    let t = Number(p.startSec) || 0;
    for (let i = 0; i < n; i++) { starts.push(t); t += Math.max(0.12, clamped * Math.pow(accel, i)); }
    starts.push(t);
  }
  const slots = [];
  for (let i = 0; i < n; i++) {
    const s = Math.round(starts[i] * fps);
    const e = Math.round(starts[i + 1] * fps);
    if (s >= totalFrames) break;
    slots.push({ start: s, end: Math.max(s + 1, Math.min(totalFrames, e)) });
  }
  return slots;
}

function main() {
  const target = process.argv[2] || "storyboard.json";
  const absPath = path.resolve(target);

  if (!fs.existsSync(absPath)) {
    console.error(`ERROR: Storyboard file not found: ${absPath}`);
    process.exit(1);
  }

  let sb;
  try {
    sb = JSON.parse(fs.readFileSync(absPath, "utf8"));
  } catch (err) {
    console.error(`ERROR: Invalid JSON in ${target}: ${err.message}`);
    process.exit(1);
  }

  const errors = [];
  const warnings = [];
  const plannedOutputs = new Set();

  if (!sb.meta || typeof sb.meta !== "object") {
    errors.push("Missing top-level `meta` object.");
  } else {
    const { title, width, height, fps, voiceover, bgMusic } = sb.meta;
    if (!title || typeof title !== "string") errors.push("`meta.title` must be a non-empty string.");
    if (!Number.isInteger(width) || width < 320) errors.push("`meta.width` must be an integer >= 320.");
    if (!Number.isInteger(height) || height < 320) errors.push("`meta.height` must be an integer >= 320.");
    if (!Number.isInteger(fps) || fps < 12 || fps > 60) errors.push("`meta.fps` must be an integer between 12 and 60.");
    if (voiceover && !fs.existsSync(voiceover)) {
      warnings.push(`meta.voiceover '${voiceover}' does not exist locally (CI TTS will be used if enabled).`);
    }
    if (bgMusic && !fs.existsSync(bgMusic)) {
      warnings.push(`meta.bgMusic '${bgMusic}' does not exist locally.`);
    }
    if (sb.meta.voiceSpeed !== undefined) {
      if (typeof sb.meta.voiceSpeed !== "number" || !Number.isFinite(sb.meta.voiceSpeed) || sb.meta.voiceSpeed < 0.5 || sb.meta.voiceSpeed > 2.0) {
        errors.push("`meta.voiceSpeed` must be a finite number between 0.5 and 2.0.");
      }
    }

    if (sb.meta.media !== undefined) {
      if (!Array.isArray(sb.meta.media)) {
        errors.push("`meta.media` must be an array.");
      } else {
        const seenOut = new Set();
        sb.meta.media.forEach((m, idx) => {
          const mp = `meta.media[${idx}]`;
          if (!m || typeof m !== "object") {
            errors.push(`${mp}: entry must be an object.`);
            return;
          }
          const outNorm = typeof m.out === "string" ? m.out.trim().replace(/\\/g, "/") : "";
          const segments = outNorm.split("/").filter(Boolean);
          if (
            !outNorm ||
            !outNorm.startsWith("assets/fetched/") ||
            outNorm.length <= "assets/fetched/".length ||
            segments.includes("..")
          ) {
            errors.push(`${mp}: \`out\` must be a safe path under 'assets/fetched/' (got '${m.out ?? ""}').`);
          } else if (seenOut.has(outNorm)) {
            errors.push(`${mp}: duplicate \`out\` path '${outNorm}'.`);
          } else {
            seenOut.add(outNorm);
            plannedOutputs.add(outNorm);
          }

          if (!VALID_MEDIA_KINDS.has(m.kind)) {
            errors.push(`${mp}: invalid \`kind\` '${m.kind}'. Expected one of ${[...VALID_MEDIA_KINDS].join(", ")}.`);
          } else if (m.kind === "image_url" || m.kind === "video_url" || m.kind === "web_screenshot") {
            if (typeof m.url !== "string" || !/^https?:\/\//i.test(m.url.trim())) {
              errors.push(`${mp}: \`${m.kind}\` requires an http(s) \`url\`.`);
            }
          } else if (m.kind === "image_search" || m.kind === "video_search") {
            if (typeof m.query !== "string" || !m.query.trim()) {
              errors.push(`${mp}: \`${m.kind}\` requires a non-empty \`query\`.`);
            }
          }

          if (m.startSec !== undefined && (typeof m.startSec !== "number" || !Number.isFinite(m.startSec) || m.startSec < 0)) {
            errors.push(`${mp}: \`startSec\` must be a finite number >= 0.`);
          }
          if (
            m.durationSec !== undefined &&
            (typeof m.durationSec !== "number" || !Number.isFinite(m.durationSec) || m.durationSec <= 0)
          ) {
            errors.push(`${mp}: \`durationSec\` must be a finite number > 0.`);
          }
        });
      }
    }

    if (Array.isArray(sb.meta.cutouts)) {
      for (const c of sb.meta.cutouts) {
        if (c && typeof c.out === "string" && c.out.trim()) {
          plannedOutputs.add(c.out.trim().replace(/\\/g, "/"));
        }
      }
    }

    // Telangana Telugu TTS Script Linter (Step 2 & Step 3 rules)
    const tts = sb.meta.tts || {};
    if (sb.meta.language === "te" && tts.enabled && typeof tts.script === "string" && tts.script.trim()) {
      const rawDigits = tts.script.match(/[0-9₹$%]+/g);
      if (rawDigits) {
        warnings.push(
          `Telugu TTS script contains raw digits/symbols (${[...new Set(rawDigits)].slice(0, 6).join(", ")}). Spell numbers phonetically in Telugu script to prevent robotic accent switches.`,
        );
      }
      const rawEnglish = tts.script.match(/[A-Za-z]{2,}/g);
      if (rawEnglish) {
        warnings.push(
          `Telugu TTS script contains raw English words/acronyms (${[...new Set(rawEnglish)].slice(0, 6).join(", ")}). Spell them phonetically in Telugu script (e.g. హెచ్‌ఎంఆర్‌ఎల్, ఓపెన్ ఏఐ).`,
        );
      }
      const wordCount = tts.script.trim().split(/\s+/).length;
      if (wordCount > 550 && typeof tts.temperature === "number" && tts.temperature > 0.95) {
        warnings.push(
          `Script has ${wordCount} words (>550 multi-part threshold) with temperature=${tts.temperature}. Use 0.8-0.9 so Parts 1-3 keep consistent vocal pitch.`,
        );
      }
      if (typeof tts.style === "string") {
        // Check for positive use of forbidden stiff terms (ignoring "ZERO stiff news-anchor or robotic narrator")
        const cleanedStyle = tts.style.replace(/zero[^,.:;]*/gi, "");
        for (const banned of ["documentary voiceover", "dramatic pauses", "news anchor", "narrator"]) {
          if (cleanedStyle.toLowerCase().includes(banned)) {
            warnings.push(
              `meta.tts.style contains '${banned}', which triggers a stiff robotic cadence. Describe a warm Telangana creator talking to a friend instead.`,
            );
          }
        }
      }
    }
  }

  if (!Array.isArray(sb.scenes) || sb.scenes.length === 0) {
    errors.push("`scenes` must be a non-empty array.");
  } else {
    if (sb.scenes.length > 256) {
      errors.push(`GitHub Actions matrix supports up to 256 jobs; found ${sb.scenes.length} scenes.`);
    }

    const seenIds = new Set();
    let totalDuration = 0;

    sb.scenes.forEach((s, idx) => {
      const prefix = `scenes[${idx}] (${s?.id ?? "unnamed"})`;
      if (!s || typeof s !== "object") {
        errors.push(`${prefix}: scene must be an object.`);
        return;
      }
      if (!s.id || !/^[a-zA-Z0-9_-]+$/.test(s.id)) {
        errors.push(`${prefix}: \`id\` must match /^[a-zA-Z0-9_-]+$/.`);
      } else if (seenIds.has(s.id)) {
        errors.push(`${prefix}: duplicate scene id '${s.id}'.`);
      } else {
        seenIds.add(s.id);
      }

      if (!VALID_ENGINES.has(s.engine)) {
        errors.push(`${prefix}: invalid engine '${s.engine}'. Expected one of ${[...VALID_ENGINES].join(", ")}.`);
      }

      if (typeof s.durationSec !== "number" || !Number.isFinite(s.durationSec) || s.durationSec <= 0) {
        errors.push(`${prefix}: \`durationSec\` must be a positive number.`);
      } else {
        totalDuration += s.durationSec;
      }

      if (s.transition && !VALID_TRANSITIONS.has(s.transition)) {
        errors.push(`${prefix}: invalid transition '${s.transition}'.`);
      }

      if (s.engine === "remotion") {
        if (!s.type || !VALID_REMOTION_TYPES.has(s.type)) {
          errors.push(
            `${prefix}: Remotion scene requires valid \`type\` (${[...VALID_REMOTION_TYPES].join(", ")}).`,
          );
        }
      } else if (s.engine === "manim") {
        if (!s.sceneClass || !VALID_MANIM_CLASSES.has(s.sceneClass)) {
          errors.push(
            `${prefix}: Manim scene requires valid \`sceneClass\` (${[...VALID_MANIM_CLASSES].join(", ")}).`,
          );
        }
      } else if (s.engine === "ffmpeg") {
        const fType = s.type || "photo_pan";
        if (!VALID_FFMPEG_TYPES.has(fType)) {
          errors.push(`${prefix}: FFmpeg scene requires valid \`type\` (${[...VALID_FFMPEG_TYPES].join(", ")}).`);
        }
        const normalizedInput = typeof s.input === "string" ? s.input.trim().replace(/\\/g, "/") : "";
        if (fType === "raw_clip" && (!normalizedInput || (!fs.existsSync(normalizedInput) && !plannedOutputs.has(normalizedInput)))) {
          warnings.push(`${prefix}: raw_clip input '${s.input || ""}' does not exist locally.`);
        }
      } else if (s.engine === "map") {
        const props = s.props || {};
        if (!Array.isArray(props.from) || props.from.length < 2) {
          errors.push(`${prefix}: map scene requires \`props.from: [lng, lat, zoom]\`.`);
        }
      }

      if (s.sfx && !fs.existsSync(s.sfx)) {
        warnings.push(`${prefix}: sfx file '${s.sfx}' does not exist locally.`);
      }
    });

    lintQuality(sb, errors, warnings, plannedOutputs);
    lintNewspaper(sb, errors, warnings);
    lintVisuals(sb, errors, warnings);
    lintTechRules(sb, errors, warnings);
    lintPublish(sb, errors, warnings);
    lintMonetization(sb, errors, warnings);

    if (errors.length === 0) {
      const counts = sb.scenes.reduce((acc, s) => {
        acc[s.engine] = (acc[s.engine] || 0) + 1;
        return acc;
      }, {});
      console.log(
        `OK: ${target} is valid (${sb.scenes.length} scenes, ~${totalDuration.toFixed(1)}s raw duration, engines: ${JSON.stringify(counts)}).`,
      );
    }
  }

  for (const w of warnings) console.warn(`WARN: ${w}`);
  if (errors.length > 0) {
    for (const e of errors) console.error(`ERROR: ${e}`);
    process.exit(1);
  }
}

main();

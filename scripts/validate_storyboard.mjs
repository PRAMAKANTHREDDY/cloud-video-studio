#!/usr/bin/env node
/**
 * Zero-dependency storyboard validator designed to run in <50ms on an 8 GB laptop.
 * Usage: node scripts/validate_storyboard.mjs [path/to/storyboard.json]
 */

import fs from "node:fs";
import path from "node:path";

const VALID_ENGINES = new Set(["remotion", "manim", "map", "ffmpeg"]);
const VALID_REMOTION_TYPES = new Set([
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
]);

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

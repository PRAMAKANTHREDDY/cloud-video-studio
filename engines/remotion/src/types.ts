export type EngineType = "remotion" | "manim" | "map" | "ffmpeg";

export type RemotionSceneType =
  | "hook_title"
  | "editorial_headline"
  | "metric_counter"
  | "parallax_showcase"
  | "quote_card"
  | "split_compare"
  | "spotlight_evidence"
  | "vox_collage"
  | "vox_lung_autopsy"
  | "vox_detective_board"
  | "vox_fast_flash"
  | "vox_color_band"
  | "vox_grid_portrait"
  | "vox_data_chart"
  | "vox_red_circle_news"
  | "vox_sticker_collage"
  | "vox_timeline_scroll"
  | "vox_population_grid"
  | "vox_concentric_hierarchy"
  | "vox_comparison_matrix"
  | "iman_orbit_pills"
  | "iman_icon_vs_grid"
  | "iman_glass_network"
  | "iman_3d_stage"
  | "vox_org_tree"
  | "vox_geo_battle_map"
  | "vox_parchment_explainer"
  | "doc_classified_dossier"
  | "fin_crash_terminal"
  | "ui_kinetic_phone"
  | "tech_blueprint_cutaway"
  | "swiss_kinetic_stamp"
  | "riso_halftone_collage"
  | "iso_money_flow"
  | "flat_vector_orbital"
  | "kinetic_text_wall_cutout"
  | "macro_portal_match_cut"
  | "blue_hub_verified_nodes"
  | "crimson_puppeteer_noir"
  | "text_behind_subject_accused"
  | "cctv_target_hud"
  | "chalkboard_sketch"
  | "vhs_crt_broadcast"
  | "split_wipe_slider"
  | "wiretap_audio_wave"
  | "card_deck_3d"
  | "editorial_magazine_cover"
  | "cinema_boxoffice_marquee"
  | "comic_action_panels"
  | "music_vinyl_player"
  | "arcade_gaming_hud"
  | "pastel_bento_showcase"
  | "sports_versus_clash"
  | "travel_boarding_postcard"
  | "comedy_reaction_burst"
  | "pol_parliament_hemicycle"
  | "pol_election_swing"
  | "pol_sanctions_embargo"
  | "pol_policy_gazette"
  | "pol_approval_tracker"
  | "pol_diplomatic_summit"
  | "pol_budget_treemap"
  | "pol_breaking_newsroom"
  | "pol_ideology_compass"
  | "pol_alliance_radar"
  | "sci_hologram_hud"
  | "sci_cyberpunk_glitch"
  | "sci_starship_orbit"
  | "sci_neural_synapse"
  | "sci_quantum_bloch"
  | "sci_dna_crispr"
  | "sci_spacetime_well"
  | "sci_amber_mainframe"
  | "sci_multiverse_nexus"
  | "sci_mecha_visor"
  | "doc_territory_glow_map"
  | "doc_constitution_dark_article"
  | "vox_clay_platform_ratio"
  | "vox_split_lock_vs_bars"
  | "doc_gazette_popout_clauses"
  | "doc_dark_news_quote_inset"
  | "pol_state_constituency_map"
  | "doc_torn_paper_scroll_reveal"
  | "doc_redhead_money_collage"
  | "vox_dark_glow_curve"
  | "ui_dark_phase_roadmap"
  | "vox_cream_state_figures"
  | "doc_web_footage_card";

export type TransitionType =
  | "cut"
  | "fade"
  | "fadeblack"
  | "wipeleft"
  | "wiperight"
  | "slideleft"
  | "smoothleft"
  | "zoomin"
  | "dissolve";

export interface StoryboardTheme {
  background?: string;
  surface?: string;
  accent?: string;
  accentSecondary?: string;
  textPrimary?: string;
  textMuted?: string;
  fontFamily?: string;
  filmGrain?: boolean;
}

export interface StoryboardMeta {
  title: string;
  width: number;
  height: number;
  fps: number;
  voiceover?: string;
  bgMusic?: string;
  bgMusicVolume?: number;
  transitionSfx?: string;
  transitionSfxVolume?: number;
  theme?: StoryboardTheme;
}

export interface SceneItem {
  id: string;
  engine: EngineType;
  type?: string;
  sceneClass?: string;
  durationSec: number;
  anchorText?: string;
  input?: string;
  startTime?: number;
  sfx?: string;
  sfxVolume?: number;
  transition?: TransitionType;
  transitionDurationSec?: number;
  props?: Record<string, unknown>;
}

export interface ClipInputProps extends Record<string, unknown> {
  meta: StoryboardMeta;
  scene: SceneItem;
}

export const DEFAULT_CLIP_PROPS: ClipInputProps = {
  meta: {
    title: "Cloud Video Studio Preview",
    width: 1920,
    height: 1080,
    fps: 30,
    theme: {
      background: "#0B0E14",
      surface: "#151B26",
      accent: "#FACC15",
      accentSecondary: "#38BDF8",
      textPrimary: "#F8FAFC",
      textMuted: "#94A3B8",
      fontFamily: "'Noto Sans Telugu', 'Noto Sans', 'Noto Sans Devanagari', system-ui, sans-serif",
      filmGrain: true,
    },
  },
  scene: {
    id: "preview_hook",
    engine: "remotion",
    type: "hook_title",
    durationSec: 4,
    props: {
      eyebrow: "CLOUD VIDEO STUDIO",
      title: "Parallel Cloud Rendering",
      subtitle: "Zero load on your 8 GB laptop",
      highlightWord: "Parallel",
    },
  },
};

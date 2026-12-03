# VOX_MOTION_BIBLE.md — Mixed-Media Vox / Paper-Cutout Animation System

This document permanently defines the visual language, animation choreography, typography rules, and Remotion template selection for **Cloud Video Studio** across BOTH **9:16 YouTube Shorts (`1080×1920`)** and **16:9 Long-Form Documentaries (`1920×1080`)**.

Visual references are archived in `docs/style_references/`.

---

## 1. Core Visual DNA (What Makes It True Vox / Mixed-Media Editorial)

1. **Monochrome / Halftone Cutout Subjects + Bold Color-Blocking:**
   - Never drop flat unstyled rectangular photos onto a plain black screen.
   - Extract transparent PNG subject cutouts in CI (`scripts/prepare_cutouts.py` using free `rembg`) and grade cutouts into crisp monochrome/high-contrast archival tone (`grayscale(100%) contrast(1.15)`), layered in **2.5D depth** against warm paper (`#E5DEC9` / `#DFDDD8`) and bold graphic color accents:
     - **Vox Signature Yellow:** `#F5C518`
     - **Editorial Burnt Orange:** `#E85002`
     - **Crimson Red:** `#C82822` / `#DC2626`
     - **Vintage Documentary Teal:** `#64B5AA`
     - **Ink Black:** `#111318`
2. **Tactile Paper & Stop-Motion Boil (8 fps):**
   - Animate subtle paper grain, halftone dot overlays, and `8 fps` micro-jitter (`posterizeTime` feel) so frames feel handcrafted like After Effects mixed-media motion graphics rather than sterile CSS slides.
3. **White Sticker Outlines & Solid Color Drop-Shadows:**
   - Cutout subjects either carry a **crisp white paper-sticker border** (multi-directional `drop-shadow` white ring) OR a **hard editorial color shadow** (e.g. `drop-shadow(-14px 10px 0 #E85002)`).
4. **Never Burn Hallucinated ASR Captions on Telugu:**
   - `faster-whisper` (`small`/`base`) frequently hallucinates Devanagari Hindi or broken spellings on spoken Telugu.
   - **Rule:** Keep `meta.burnCaptions: false` (and `generate_captions: false`) by default for Telugu episodes. Use crisp, hand-written Telugu editorial typography inside the Remotion templates instead!
5. **Telugu Typography & Ascender Clearance (Zero Touching Text):**
   - Telugu glyphs (`ఏ`, `ఓ`, `ౌ`, subscript `ొ` / `్త`) require taller vertical breathing room than Latin text.
   - **Mandatory rule:** Always use `lineHeight >= 1.24`, `gap >= 32px` between badges and headlines, and `paddingTop >= 10px` on oversized display numerals/stats so boxes and Telugu vowels **never collide**.
6. **Voice Pacing Rule:**
   - **Never** speed up a recorded `Charon` voiceover with `atempo` in FFmpeg—it introduces obvious robotic/chipmunk artifacts.
   - Instead, write tighter sentences and ask for brisk, energetic creator pacing directly in the Google AI Studio style prompt when recording.

---

## 2. Template Selection Matrix (Works in BOTH 16:9 Long-Form & 9:16 Shorts)

| Story Beat / Need | Remotion `type` | Reference Match | Visual Choreography |
| :--- | :--- | :--- | :--- |
| **Landmark / Vehicle / Character moving across scene** | `vox_color_band` | `ref_01`, `ref_02` | Warm paper + bold yellow/orange horizontal or diagonal band wiping across + B&W background landmark rising behind + B&W foreground cutout sliding smoothly across in front |
| **Historical Figure / Suspect / Key Year Reveal** | `vox_grid_portrait` | `ref_03` | Cream paper + localized graph-paper grid + B&W cutout with solid orange offset shadow + circular sepia portrait medallion + angled yellow trapezoid ribbon + orange-underlined year |
| **Evidence / Newspaper Headline + Person/Object** | `vox_red_circle_news` | `ref_11` | Light textured paper + top-left yellow banner + B&W subject cutout anchored over an expanding crimson circle + multi-column archival newspaper sheet with sweeping yellow highlighter |
| **Numbers, Trends, Financial Motive, Retention/Growth** | `vox_data_chart` | `ref_04` | Textured graph paper + animated red→green SVG area curve + dashed Bezier arrow + 2 floating matte-dark stat callout cards + animated hand-drawn red ink circle |
| **Rich Symbolic Collage / Climax / Place Montage** | `vox_sticker_collage` | `ref_06`, `ref_07`, `ref_08`, `ref_10` | Bold color-blocked backdrop (crimson/teal/split blue) + rising textured sunburst/moon disc + 3–4 white-bordered sticker cutouts animating in 8fps 2.5D parallax waves |
| **Chronological History / Multi-Year Case Progression** | `vox_timeline_scroll` | `ref_05`, `ref_09` | Smooth scrolling ink timeline track across warm paper connecting 3–5 dated milestones with popping white-bordered polaroids and bold year markers |
| **Demographics / "1 in 100" / Population Share** | `vox_population_grid` | `ref_16` | Warm paper + 100 animated minimalist human icons popping in waves with a highlighted subset count + legend (20×5 in 16:9, 10×10 in 9:16) |
| **Power Structure / Ownership / Political Hierarchy** | `vox_concentric_hierarchy` | `ref_17` | Concentric people rings zooming into the central leader node → navy leader-line → circular portrait + authority pills |
| **Multi-Factor Side-by-Side Institutional Comparison** | `vox_comparison_matrix` | `ref_19` | Hand-drawn crimson-ruled 3×2 comparison matrix on warm paper with navy pill headers and highlighted verdict cells |
| **Psychology / Dopamine / Mindset / Character Traits** | `iman_orbit_pills` | `ref_20`, `ref_21` | Dark glow void + rotating dashed orbit circle around subject cutout + glowing purple/green neon callout pills |
| **Tools / Myth vs Reality / Old vs New Choices** | `iman_icon_vs_grid` | `ref_13` | Rim-lit dark backdrop + floating white rounded tiles stamped with glowing red `✕` vs green `✓` badges |
| **Systems / AI Workflows / Global Networks** | `iman_glass_network` | `ref_14` | Floating frosted-glass UI node cards + glowing horizontal laser beam + spinning interlocking vector gears |
| **3 Core Pillars / Volume-vs-Quality Comparison** | `iman_3d_stage` | `ref_22`, `ref_23` | `mode: "pillars"` (3D receding crimson grid + glowing floor spotlight rings + glass cards) OR `mode: "stack_compare"` (3D floating page towers, e.g. *"15 pages of gold vs 300 pages of fluff"*) |
| **Government / Empire / Corporate Chain of Command** | `vox_org_tree` | `ref_25` | Warm map-paper backdrop + top apex silhouette + curved dashed ink paths + star/diamond-clipped portrait nodes |
| **Geopolitics / Wars / Historical Empire Borders** | `vox_geo_battle_map` | `ref_27`–`ref_30` | Vintage topographic map + cross-hatched territory zones + top era chapter pill + octagonal faction medallions + glowing dotted trade/influence arcs |
| **Ancient History / "How X Works" Visual Board** | `vox_parchment_explainer` | `ref_31`–`ref_34` | Aged parchment paper + hand-painted terracotta & slate-teal brush banners + illustrated hero + animated `1 → 2 → 3 → 4` step flow |
| **Medical / Scientific Mechanism (e.g., Lung Soot)** | `vox_lung_autopsy` | Custom SVG | Full-screen animated anatomical SVG cross-section with particle flow → whip-reveal forensic laser scan + impact stamp with micro-shake |
| **Investigation Web / Connections** | `vox_detective_board` | Detective Board | Dark corkboard + sequentially pinned polaroid cutouts connected by self-drawing crimson yarn strings |
| **Macro Evidence Spotlight** | `spotlight_evidence` | Forensic Lens | Darkened evidence photo + sweeping radial spotlight + pulsing crosshair reticle + verdict stamp |
| **Torn-Paper Photo Cutout** | `vox_collage` | Paper Cutout | Masking-taped ripped-edge photo cutout + optional 2nd layered cutout + hand-drawn crimson SVG arrow |
| **Snappy 2–3s B-Roll Flash Beat** | `vox_fast_flash` | Fast Beat | 3-frame shutter flash + camera punch-in/pan + clean Telugu kicker stamp (with generous ascender spacing) |

---

## 2.5 Smart Style Selection Rules (CRITICAL — ZERO Forceful Injection!)

Having **24 templates** does **NOT** mean cramming every style into one video! Always choose templates **only when the narration beat genuinely calls for them**, keeping a cohesive visual tone per episode:

1. **Match Style Family to Episode Genre:**
   - **True-Crime / History / Geopolitics / Investigative Documentaries:** Lead with the **Vox / Johnny Harris Editorial Family** (`vox_color_band`, `vox_grid_portrait`, `vox_red_circle_news`, `vox_sticker_collage`, `vox_timeline_scroll`, `vox_population_grid`, `vox_concentric_hierarchy`, `vox_comparison_matrix`, `vox_detective_board`, `spotlight_evidence`, `map`). Do **NOT** randomly inject neon-purple `iman_orbit_pills` unless a specific beat explicitly explains a psychological trap or modern mind-trick!
   - **Psychology / Business / Finance / AI / Creator Growth / Self-Improvement:** Lead with the **Iman Gadzhi / Modern Dark-Glow Family** (`iman_orbit_pills`, `iman_icon_vs_grid`, `iman_glass_network`, `iman_3d_stage`, `vox_data_chart`) mixed cleanly with selective `vox_color_band` or `vox_comparison_matrix` beats for data clarity.
   - **Hybrid Explainers (e.g. Stock Market Crashes, Tech Empires, Economic History):** Pair Vox paper infographics (`vox_data_chart`, `vox_population_grid`, `vox_comparison_matrix`, `vox_red_circle_news`) with selective modern dark-glow beats (`iman_glass_network`, `iman_3d_stage`) ONLY at clear Act transitions!
2. **Never Force a Chart, Grid, or Map Without Real Substance:**
   - Only use `vox_population_grid` when the script cites a real ratio/percentage or scale.
   - Only use `vox_concentric_hierarchy` when explaining power/control layers.
   - Only use `vox_comparison_matrix` or `iman_icon_vs_grid` when contrasting two concrete sides.
   - Only use `map` when geography or a route actually matters to the story.
   - When a beat is pure atmosphere or storytelling tension, let a strong `vox_fast_flash`, `vox_collage`, or `ffmpeg` `photo_pan` breathe cleanly!

---

## 3. Pacing Standards (Shorts vs. Long-Form)

- **YouTube Shorts (`1080×1920`, 45s–95s):**
  - Target **1 visual cut every 2.5–4.5 seconds** (14–22 scenes total).
  - Never stay on the same template twice in a row—alternate light paper (`vox_color_band`, `vox_grid_portrait`, `vox_red_circle_news`, `vox_data_chart`) with rich dark/color-blocked scenes (`vox_sticker_collage`, `spotlight_evidence`, `vox_detective_board`, `map`) for constant visual contrast!
- **Long-Form Documentaries (`1920×1080`, 8–15 min):**
  - Target **1 visual beat every 4.5–7.5 seconds** (80–140 scenes), grouped into Acts.
  - Use `vox_timeline_scroll` for historical transitions, `vox_data_chart` for money/statistics, `vox_red_circle_news` for real headlines/sources, `vox_color_band` for locations & characters, and `map` (3D MapLibre) for geography.
  - Remember: all scenes render in parallel across GitHub Actions matrix runners with SHA256 caching!

---

## 4. Using Automatic `rembg` Transparent Cutouts

Any image in `assets/images/<name>.jpg` listed in `meta.cutouts` (or referenced as `assets/cutouts/<name>.png` in any scene) is automatically converted into a crisp transparent PNG cutout by `scripts/prepare_cutouts.py` during `plan-clips` (cached via SHA256 so each image is cut out only once!).

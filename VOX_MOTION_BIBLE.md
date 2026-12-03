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
| **Medical / Scientific Mechanism (e.g., Lung Soot)** | `vox_lung_autopsy` | Custom SVG | Full-screen animated anatomical SVG cross-section with particle flow → whip-reveal forensic laser scan + impact stamp with micro-shake |
| **Investigation Web / Connections** | `vox_detective_board` | Detective Board | Dark corkboard + sequentially pinned polaroid cutouts connected by self-drawing crimson yarn strings |
| **Macro Evidence Spotlight** | `spotlight_evidence` | Forensic Lens | Darkened evidence photo + sweeping radial spotlight + pulsing crosshair reticle + verdict stamp |
| **Torn-Paper Photo Cutout** | `vox_collage` | Paper Cutout | Masking-taped ripped-edge photo cutout + optional 2nd layered cutout + hand-drawn crimson SVG arrow |
| **Snappy 2–3s B-Roll Flash Beat** | `vox_fast_flash` | Fast Beat | 3-frame shutter flash + camera punch-in/pan + clean Telugu kicker stamp (with generous ascender spacing) |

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

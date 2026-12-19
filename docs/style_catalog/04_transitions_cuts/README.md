# Transitions, cuts and hooks

Supercut, newspaper, match cuts, split reveals, zoom-through, glitch.

Pick by number (`"style": "S027"` in a shot list) or by type name. Stills are real renders of the style with sample content.

### S006 `pro_hook`

![pro_hook](img/S006_pro_hook.jpg)

- **What it is:** Photo / clip with kicker, big title and optional stat
- **Use when:** hook only
- **Code:** pro/index.tsx

### S008 `pro_window`

![pro_window](img/S008_pro_window.jpg)

- **What it is:** Framed footage window, kicker + lower third (news footage)
- **Use when:** code, quote, news
- **Code:** pro/BrainHooks.tsx

### S009 `pro_cards`

![pro_cards](img/S009_pro_cards.jpg)

- **What it is:** 1-3 photo cards slide in with labels
- **Use when:** deal_summit, pros_cons, rank
- **Code:** pro/BrainHooks.tsx

### S010 `pro_montage`

![pro_montage](img/S010_pro_montage.jpg)

- **What it is:** 3-5 fast cuts that speed up into the climax
- **Use when:** repeated_word, pattern_break, list
- **Code:** pro/BrainHooks.tsx

### S021 `pro_slider`

![pro_slider](img/S021_pro_slider.jpg)

- **What it is:** Before / after divider sweeps across
- **Use when:** speed_test, then_now, compare
- **Code:** pro/BrainHooks.tsx

### S025 `pro_mystery`

![pro_mystery](img/S025_pro_mystery.jpg)

- **What it is:** Open loop: picture hidden behind blur + big '?', paid off later (sameAs)
- **Use when:** question
- **Code:** pro/BrainHooks.tsx

### S030 `pro_newspaper`

![pro_newspaper](img/S030_pro_newspaper.jpg)

- **What it is:** Vox newspaper: headline types, marker follows, focus pull, rack-focus to next clipping
- **Use when:** news, law, secret
- **Code:** pro/NewspaperStyles.tsx (docs/CUT_STYLES.md)

### S039 `pro_supercut`

![pro_supercut](img/S039_pro_supercut.jpg)

- **What it is:** 0.12-0.5 s clips of many people saying the same word
- **Use when:** repeated_word
- **Code:** pro/CutStyles.tsx (docs/CUT_STYLES.md)

### S044 `pro_split_reveal`

![pro_split_reveal](img/S044_pro_split_reveal.jpg)

- **What it is:** Frame splits open to reveal the subject
- **Use when:** reveal
- **Code:** pro/SharpStyles.tsx

### S045 `pro_zoom_through`

![pro_zoom_through](img/S045_pro_zoom_through.jpg)

- **What it is:** Camera zooms through one photo into the next
- **Use when:** story
- **Code:** pro/SharpStyles.tsx

### S076 `title_sequence_3d`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Three.js 3D opener
- **Use when:** chapter
- **Code:** .claude/skills/title-sequence-3d

### S081 `pro_glitch`

![pro_glitch](img/S081_pro_glitch.jpg)

- **What it is:** RGB-split glitch slices over the picture, text slams in (0.8-1.8 s twist)
- **Use when:** reveal
- **Code:** pro/SharpStyles.tsx

### S139 `vox_fast_flash`

![vox_fast_flash](img/S139_vox_fast_flash.jpg)

- **What it is:** Rapid-Fire High-Retention Visual Cut (2-3s beat)
- **Use when:** repeated_word
- **Code:** templates/VoxFastCutFlash.tsx

### S165 `macro_portal_match_cut`

![macro_portal_match_cut](img/S165_macro_portal_match_cut.jpg)

- **What it is:** Macro Iris / Portal Match-Cut & Hollow Outlined Script Title
- **Use when:** reveal
- **Code:** templates/MacroPortalMatchCut.tsx

### S172 `split_wipe_slider`

![split_wipe_slider](img/S172_split_wipe_slider.jpg)

- **What it is:** Split-Screen Before/After Wipe Slider
- **Use when:** then_now
- **Code:** templates/SplitWipeSlider.tsx

### S222 `pro_xray_scan`

![pro_xray_scan](img/S222_pro_xray_scan.jpg)

- **What it is:** Glowing laser scan bar wiping across a photo to reveal a blueprint cutaway + callout pins
- **Use when:** ai_pipeline
- **Code:** pro/TechStyles.tsx

### S224 `pro_match_cut`

![pro_match_cut](img/S224_pro_match_cut.jpg)

- **What it is:** Focal-point locked visual/iris/split match-cut with accelerating rhythm
- **Use when:** list
- **Code:** pro/MatchCut.tsx

### S227 `pro_reel_fan`

![pro_reel_fan](img/S227_pro_reel_fan.jpg)

- **What it is:** 3 fanned vertical viral cards springing out under a glowing top counter
- **Use when:** rank
- **Code:** pro/ViralStyles.tsx (MJHpo7pOaLg)

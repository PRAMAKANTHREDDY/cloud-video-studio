# Creator-style templates (Dec 2026)

12 `pro_*` templates that borrow the strongest move from top explainer creators, built so the output
stops looking like "AI slop". Code: `engines/remotion/src/pro/CreatorStyles.tsx`.
Demo storyboard: `examples/creator_templates_demo.json` (12 scenes, about 37 s, CC images from Wikimedia Commons).

**Rules they all follow**

- Real footage or photos **fill the frame**. There are no floating cards on blurred copies, no stickers and no subtitles.
- **No colour tint**. SceneRouter skips the mood grade for these types (set `grade` yourself if you really want one).
- Text is one short, big line placed where the picture is quiet.
- Motion has a purpose (marker sweep, map zoom, count-up, freeze) instead of a constant Ken Burns move.
  Stills get only a very slow push so a frame is never frozen.
- Every prop takes `image` or `video` (clips play muted). Use `credit` for the source line, as in the other pro templates.

| type | Inspired by | Use it for | Main props |
| :--- | :--- | :--- | :--- |
| `pro_cold_open` | MrBeast | First 1-3 s hook | `image`, `title`, `title2` (yellow line), `tag`, `focusY` |
| `pro_proof_headline` | Dhruv Rathee | Proof that a claim is real news | `image` (bg), `kicker`, `section`, `headline`, `highlight` (phrase, yellow marker sweep), `circle` (phrase, red ring), `body`, `note` |
| `pro_atlas_zoom` | Johnny Harris | Where it happens | `states[]` (first = dark red), `focus[]`, `pin{lon,lat,label,sub}`, `labels[{name,lon,lat,color}]`, `title`, `subtitle`, `zoomSec` |
| `pro_stat_slam` | Indian explainers | One big number | `image`, `value`, `prefix`, `suffix`, `decimals`, `label`, `sub` |
| `pro_then_now` | Vox / archive docs | Old vs new | `then{image,label,sub,focusY}`, `now{...}`, `vs` |
| `pro_marker_spotlight` | Johnny Harris / Dhruv | "Look at this" | `image`, `spot{x,y,r}` (% of frame), `label` (marker font), `labelTe` |
| `pro_archive_collage` | Johnny Harris | History, legends | `items[{image,mono,label,focusY}]` (2-3), `mark`, `title` |
| `pro_poll_ender` | Shorts CTA | Ending question | `question`, `question2`, `yes{image,label}`, `no{image,label}`, `prompt` |
| `pro_freeze_intro` | Doc channels (Magnates) | Introduce a person or company | `image`/`video`, `name`, `role`, `line`, `subject{x,y,r}` (%), `freezeSec` |
| `pro_timeline_scrub` | LEMMiNO / ColdFusion | Dates, "then to now" | `image`, `from`, `to`, `marks[{year,label,text,atSec,color}]` |
| `pro_redacted` | Magnates Media | Secrets and twists | `heading`, `rows[{key,value,revealSec}]` (no `revealSec` = stays blacked out), `stamp`, `stampSec`, `title`, `note` |
| `pro_grid_pick` | MrBeast | Pattern break / "which one" | `images[]` (9), `pick`, `pickSec`, `title`, `label` |

Fonts: Anton, Oswald, Special Elite and Permanent Marker are bundled from `@fontsource` (see `core/fonts.ts`);
Telugu always falls back to Noto Sans Telugu.

Facts: the headline in `pro_proof_headline` and the rows in `pro_redacted` are written by you. For real videos,
use a real, sourced headline (or `pro_news` with a screenshot) and never invent quotes or documents.

Look-dev stills for these and 4 more ideas that were not built (spec callouts, money bars, search bar, ranked
countdown) live on the `template-previews` branch.

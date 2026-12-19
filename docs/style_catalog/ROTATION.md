# Pick a style: rotate, don't repeat

Problem: videos keep landing on the same few looks. Counted across the saved storyboards, four styles make up most
scenes: `pro_cutout_stage` (26), `pro_footage_story` (21), `pro_stat_card` (20), `pro_fullbleed` (16). Over 200 other styles are unused.

## Before writing the shot list (2 minutes)

1. Open [README.md](README.md), look at the category sheets, and pick **one signature look for the whole video** from a
   category you did not use in the last video. Say it in the script message: "Look: S0xx / S0yy".
2. Keep the channel rules on top (cut-out photos with big text behind, bright first frame, no plain text slides).
   Cut-out styles (folder 01) stay the base; the rotation happens in the *supporting* scenes.
3. Fill the shot list with this recipe:
   - Shot 1 (hook): a style from folder 01 or 04 that can open a Short. **Not** the same hook style as the previous video.
   - Number or fact beats: pick a different folder-05 style than last time (not `pro_stat_card` twice in a row).
   - Place beat: folder 02, one map style only (flat border map, globe, or pins; alternate between videos).
   - One "surprise" scene from folders 06, 07 or 08 that was not in the previous video.
   - Ending: folder 09, alternate `pro_share`, `pro_poll_ender`, `pro_cta`.
4. Hard limits: the same style at most twice in one video, never back to back; illustrated / text styles at most 20 % of shots.
   `scripts/style_map.py` still enforces which style fits which beat; use `"style": "S0xx"` in the shot list to pin one.

## Rotation board (update after every video)

Add one line per finished video so the next one avoids repeats.

| Video | Signature look | Hook | Number beat | Map | Surprise | Ending |
|---|---|---|---|---|---|---|
| (next video) | pick from a folder not used above | | | | | |

## Quick picker by mood

| Mood | Try |
|---|---|
| Shock / "this is insane" | S164 text wall cut-out, S168 text behind subject, S039 supercut |
| Clean premium tech | S220 minimal reel, S055 studio white, S053 keynote glow |
| Big money / scale | S058 vox stack, S041 paper diorama, S162 isometric money flow |
| Dark mystery / leak | S232 case file, S063 redacted, S156 dossier |
| Futuristic AI / space | folder 07 (S194 to S203) |
| Geopolitics | folder 02 border map or globe, S189 summit, S193 alliance radar |

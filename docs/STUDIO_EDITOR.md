# Studio Editor (V1)

A local web editor for storyboards. Run it on your laptop with one command:

```
python studio.py
```

Your browser opens at http://localhost:8765. Press Ctrl+C in the terminal to stop it. When it stops, nothing is left running.

## What V1 does

| Area | What you can do |
|---|---|
| **Storyboard picker** (top) | Open `storyboard.json`, any file in `storyboards_archive/`, or `videos/*/` storyboards. |
| **Scenes** (left) | Click a scene to edit it, drag to reorder, add, duplicate or delete scenes. The ↑/↓ keys move between scenes. |
| **Style library** | Every style the studio knows (the `scripts/style_map.py` catalogue plus every `pro_*` and SceneRouter template), with search and groups. **Suggest for this line** ranks the best styles for the scene's voice line, using the same rules as the final gate. **Use with example** copies a working layout from an older storyboard. Styles marked *skill build* (cinematic-film, kaz, motion-effects, manim, vox-explainer, 3D title) open their SKILL.md under **How to build**. |
| **Inspector** (right) | Voice line, length, transition, mood. The big-text list has text, colour and size. **Photos & cut-outs** lets you swap any image (pick from `assets/` or drag in a new photo), and **Cut-out** removes the background with `scripts/prepare_cutouts.py`. **All settings** is a form covering every prop of the style. **Raw JSON** is for advanced edits. |
| **Preview frame** | Renders the exact frame at the slider position with the real Remotion scene, at 40 % size. The first preview takes about 30–60 s to bundle, then each frame takes about 1–5 s. |
| **Skills tab** | All 12 skills in `.claude/skills` with their full rules. |
| **Save** (Ctrl+S) | Writes the storyboard JSON. The previous version is copied to `.studio/history/` first. Ctrl+Z / Ctrl+Y undo and redo. |

## Laptop-friendly

- Starting the editor uses only the Python standard library and almost no CPU.
- The preview engine (Node + Chrome) starts only when you press **Preview frame**. It renders one frame at a time at low priority and **stops by itself after 5 idle minutes**. The **Stop preview engine** button stops it immediately.
- There are no video renders, no uploads, and no network calls.

## One-time setup

- Frame previews: `cd engines/remotion && npm ci` (same as for local renders).
  - If Chrome can't be downloaded, set `STUDIO_BROWSER` to an installed Chrome, e.g. `set STUDIO_BROWSER=C:\Program Files\Google\Chrome\Application\chrome.exe`.
- Cut-outs: `pip install rembg`.

## Next phases

See `PLAN_local_studio_editor.md` in the project files:
- **V2:** sound beats and re-voicing a single line (Charon)
- **V3:** skill recipes and the Check button
- **V4:** editing finished MP4s and the full render queue

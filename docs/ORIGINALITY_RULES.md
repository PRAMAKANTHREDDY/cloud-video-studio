# Originality rules (strict, every new video)

Ramakanth, 29 Dec 2026: "Make these as strict rules to follow and merge it to mainline or main branch".
Why: YouTube can remove monetization from a channel whose videos feel interchangeable, and it judges the whole channel
(https://support.google.com/youtube/answer/1311392). These rules lower the risk. They don't guarantee monetization.

**This file wins over every older doc, skill or template where they differ.** Videos already approved before 29 Dec 2026,
including the Hyderabad magnet Short, stay as they are. They are the `before_rules` entries in `docs/channel_log.json`.

1. **Voice.** A Telugu video uses Ramakanth's own recorded voice. After the script is approved, ask for the recording and
   check its sound. Gemini Charon is used for a Telugu video only when he says so for that video. English videos keep Charon.
2. **Title.** No "| Telugu Tech" ending and no repeated formula. Compare it with the channel's last 10 titles
   (`docs/channel_log.json`, refreshed from the channel before a delivery). The search keyword can stand anywhere in it.
3. **Structure.** Tell the story differently from the last three videos: `person_story`, `mystery`, `map_journey`,
   `comparison` or `myth_check`. Font, colours and caption position stay the same.
4. **His view.** At least one line of every script is Ramakanth's own opinion or experience. Ask him for it. Never invent it.
5. **Proof.** Keep the script, the source list, the editing guide and the project files of every video.
6. **English channel.** Original too: no re-uploads of other people's clips and no near-copy of the Telugu video. An
   English version gets its own angle, opening and structure.
7. **Before the final,** check the video against these rules and tell him about any it fails.

## What to ask Ramakanth, and when

- With the script: "What do you think about this?" or "Has this happened to you?" Put his answer in the script in his words.
- After the script is approved: his recording of the whole script. A quiet room, phone about a hand away, one take if
  he can. Then check noise, clipping, missing words and pace before any scene is timed.

## How the gate checks it

`scripts/gate/originality.py` runs in `final_gate.py` (preview and final). `delivery.json` needs:

```json
"language": "te",
"originality": {
  "voice": "own",
  "recording": "Ramakanth's file, received 3 Jan 2027",
  "structure": "mystery",
  "own_view": "the exact line in script.txt that is his view",
  "own_view_source": "Ramakanth, 2 Jan 2027: 'his own words'"
}
```

- Charon in a Telugu video: `"voice": "charon"` and `"voice_ok": "Ramakanth, <date>: '<his words for this video>'"`.
- English video: `"language": "en"`, plus `"english_angle"`: how it differs from the Telugu one, or that there isn't one.
- The gate can't hear whose voice it is or judge an opinion. Whoever builds the video answers for those entries.
- A final that passes is added to `docs/channel_log.json`. Commit that file with the video.

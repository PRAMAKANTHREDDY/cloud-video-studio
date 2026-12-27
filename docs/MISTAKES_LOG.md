# Mistakes log: never repeat any of these

Ramakanth, 20 Dec 2026: "whatever mistakes you have done should not repeat, note it down without a single one
missed ever again". Every item below reached him in a preview. Before ANY preview is shown, go through this whole
list against the contact sheet AND a frame grab at every cut (first frame of each shot). Add each new mistake here
the moment he reports it.

## Script and voice
1. ChatGPT-style script, obvious opening questions, invented "story of someone" openings. Open on the hard fact.
2. Short choppy Telugu sentences. Use natural long standard-Telugu sentences.
3. Telangana forms (ఉన్నది / పోతది / అయితది). Use standard ఉంది / వెళ్తుంది / అవుతుంది.
4. Mispronounced word reached the preview (అనుకుంటున్న read as "anukintuuna"). Every take goes through tools/asr_check.py.
5. Voice changed mid-video (a separately generated retake spliced in). ONE take per chapter; provenance hashes.
6. A line read too fast (ch2 at 1:39). Listen to the fastest lines (chars per second); slow a rushed line with voice_prep --line-tempo.

## Look and motion
7. Foggy "480p" look (heavy glow, grain, vignette, 2200 px image cap). Clean grade, full-resolution sources, 1440p CRF 17.
8. Colours looked old (warm/brown). Blue night grade from chapter 2 on.
9. Low intensity, template-looking styles. One strong device per beat; real photos, cut-outs, logos.
10. One image held with a slow zoom for 15 s, and one link image held 6 s at the ch3 opening. No shot over about 3-4 s without a new element or a cut.
11. Camera flying across a giant board ("moving like crazy"), motion-blur smears. Hard cuts between full-frame compositions, slow push only (max 5 %).
12. Images not fully visible while moving or entering. Everything that belongs to a shot is on screen, fully formed, on its first frame (pre-roll entrances).
13. Plain text on a flat background. Every shot is built on a real photo, cut-out, logo or footage (gate: plain_frames).
14. Dark first frame. First frame bright (luma >= 70, aim 95), no fade from black.

## Layout (check at every cut and at the end of every shot)
15. Words cut off at the frame edge (HARD, 50 % title, OCT 2026, MUSK'S TIMELINE, SOFTWARE, PLUMBING, crane). Keep 6 % margins INCLUDING the push-in.
16. Text running off its card (PARAPHRASE past the card edge; EVERYTHING wider than the tag). Measure text_width, wrap or shrink.
17. Items from the previous beat leaking into the next (card over the desk grid, ENIAC sliver, "BS ☒" fragment). Every item lives only inside its shot.
18. Two titles overlapping (ZOOM OUT under ONE SIMPLE RULE; a helper overwrote t_out). One title at a time; check the frame where they swap.
19. Decorations over the key text (ID badges over 4-5 LAKH, string hole over TRANSLATION, MISSED stamp over the quote). Stamps go beside text, never on it.
20. Clipped objects at the edges (robots on the belt, pipe gripper into the title).
21. Missing glyphs drawn as boxes (↑, →, ₹ in Bebas Neue). Use plain ASCII words; test every new symbol on a still.
22. Code typed only half before the cut. Animations finish inside their shot.
23. Upside-down / reversed reading order (receipt printed newest row on top).

## Real-world material
24. A person named in a beat with no photo of them (Khosla page with only a red circle). Every named person gets a real cut-out.
25. A company shown as plain text in a circle (TCS). Use the real logo or a real photo (TCS Hyderabad campus).
26. Newspaper pages with grey placeholder lines. Pages carry real, factual article text (paraphrased from the cited report, labelled RECREATION) and the outlet's real logo where a free file exists.
27. Facts on screen must match facts.txt; no invented quotes.

## Process
28. Previews shown without checking every frame. Contact sheet + first frame of every shot + end of every shot, then the gate.
29. Long silences without progress. Update the checklist at every step.
30. Voice workflow ids must be a JSON list ("[0,1,2,3]"), not "0,1,2,3".

## Caught in self-review, ch4-ch8 (20-21 Dec, before any preview)
31. Shot opens on a lone photo for 1-3 s because its big text waits for a word late in the line. Key text enters within 0.3 s of the cut; only secondary lines wait for their word.
32. Newspaper masthead wider than the page ("THE NATION AND ATHENAEUM", "FRBSF ECONOMIC LETTER", "MOORE'S LAW FOR EVERYTHING"). Keep mastheads to one or two short words.
33. Cut-out with a grey band at the bottom (sticker `--fade` on a low-res photo). Use `--fade 0` and crop the photo bottom instead.
34. Text block or chain running off the frame edge (POLITICS: UNSOLVED at 640, five links at lw 1900). Size by the longest label; links lw <= 1650.
35. Stamp too small to read on the verdict shots. Verdict words use a Slam with a colour bar (>= 480), not a StampX.
36. Labelled print pushed against the frame edge so its red label is cut ("HELSINKI · FINLAN"). Keep prints >= 300 units inside the frame.

## Caught by Ramakanth on the merged film (21 Dec)
37. Voice changed at 6:58 (Ch5): one chapter set voiced on a fallback TTS model because the main one hung. Never mix models inside one film; wait for the main model (or a second key) and say so before delivering.
38. Voice "so fast no one can understand" from 2:25 on: 1.15x speed-up + 0.06 s line gaps + pauses squeezed to 0.14 s on a long documentary. Long-form: no speed-up (1.0x), 0.25 s line gaps, word pauses up to 0.3 s. 1.15x is for Shorts only.
39. A wait loop used `pgrep -f "<string>"` that matched its own command line and never ended (twice). Wait on a done-marker in a log or a PID, never pgrep -f.
40. Short layout: a 4:3 centre crop of the 16:9 film cut numbers off ("036", "4-5 LAK", "10-20"). Shorts built from film footage keep the full 16:9 frame.

## Caught by Ramakanth on the phone earthquake Short (25 Dec)
41. "Why the voice changed from the regular one?" The regular model (gemini-3.8-flash-tts) hung, and the tool quietly used gemini-2.5-flash-preview-tts, whose Charon sounds different (median pitch 163 Hz against 107-113 Hz on the two Shorts before it). The tool now uses only the regular model and fails instead of switching. Before any preview, read "TTS ok with <model>" in the workflow log and compare the take's pitch with the last Shorts.

## Caught by Ramakanth on the banned China car Short (27 Dec)
42. A big BANNED stamp covered the car in the opening. Stamps and labels never sit on the subject; keep them small and below or above it.
43. A still cut-out opened the video. When real footage of the subject exists, the first seconds are its most striking moving shots, full screen, with one small label.

## From the channel analysis (27 Dec): see `docs/GROWTH_RULES.md`
44. Opening on a topic name ("AI SINGULARITY?", "QUANTUM CHIP") held for up to 5.8 s, when the strange fact sat near the end of the script. Line 1 is the contradiction.
45. A new look, new subject and no channel name in every Short. One look, one lane and "Uncovered Telugu" in the corner for 10 Shorts.

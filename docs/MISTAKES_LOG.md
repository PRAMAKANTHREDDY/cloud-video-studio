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

## Caught by Ramakanth on the Telugu USA opening (24 Dec)
41. Repeated sentence after a voice splice. Run speech-to-text on the final joined file, never only on its parts.
42. Code-made drum music "like low grade disco". Never synthesize music with a beat; use real tracks, or only real-feeling effects and silence.
43. "Not cinematic at all": white sticker outlines, a different text colour every cut, the same small move on every photo. For cinematic openings: no outlines, one text colour and one locked position, depth and focus, one film grade.

## Caught in self-review, Telugu USA intro (24 Dec, before the preview)
44. Transparent holes in cut-outs let the big text shine through faces and hands. Harden the mask (steep curve + close) and look at every face at full size.
45. The word hid behind the subject so much it could not be read (THEY, HEALTH). At most one or two letters behind the subject, or split the words around it.
46. Page edges mirrored into the frame (upside-down MAY 2026, a second row of passports). Give desk pages a blank border before a tilted camera films them.

## Caught by Ramakanth on the Telugu USA intro v1 (24 Dec)
47. Long pauses inside the voice (0.45 to 0.95 s at 0:28, 0:38, 0:43) and a 3 s hold for the news page. Measure every silence before a preview: about 0.3 s between sentences, 0.15 s inside one, up to 1.5 s for one planned hold.
48. A title that gave the answer before the voice said it (VISA BALAJI). Text may land with the word, never before it.
49. Pen scratch sound on crosses and strikes: annoying. No sound on drawn lines.
50. Data page on an empty dark desk ("background is blank"). Give it a faint related photo layer.

## Caught before showing the Telugu USA full film (24 Dec)
51. Depth parallax on uncut photos bent straight walls and railings on long shots. Keep the depth move small and eased when a photo has straight lines.
52. A chart showed its number (37, 87,000, 4 LAKH, 178) before the voice said it. Show "?" until the word lands.
53. A sheet stayed blank while it waited for its words. Place empty cards or a faint layer from the first frame.
54. A voice piece above about 150 s of speech can hang on the free TTS. Split long pieces before the run, not after it fails.

## Caught by Ramakanth on the Telugu USA full film v1 (24 Dec)
55. Voice changed between separately recorded parts (one part sat 4 semitones low). Record 2 or 3 takes of every part, compare pitch and voice match with the approved intro AND with the neighbouring parts, and pick the best chain before any scene is rendered (`tools/telugu_usa_film/merge.py`). Ask for one steady voice in the style prompt.
56. The word check loses numbers and phrases at its own cut points. When words look missing, check the time gap and run the check again on a short clip before calling it missing or fine.

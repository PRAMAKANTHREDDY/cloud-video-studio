# "They Should Not See It": AI's Secret Language (English channel): editing guide

Status (26 Dec 2026): script approved by Ramakanth on a decision card ("Go, build this script"). The same card puts the tech hashtag and "Send this to a friend in tech" back in.
**Never upload to YouTube.** English, US / UK / CA / AU. 1080x1920, 30 fps, 32 to 42 s. Voice: Gemini `Charon`, one take, **normal speed (1.0x)**.

**Question it answers:** can an AI hide what it is thinking from the people who check it?
**Look:** Vox / Johnny Harris evidence desk. Cream paper, black ink, marker yellow for real quotes, red for what is wrong, cold green for the made-up language. Real photo cut-outs with a white sticker edge, big Anton words behind them.
**Recurring object:** the yellow marker stripe. It follows every line that people can read, and it fails on the green words.

Skills: `vox-explainer`, `cut-styles` (newspaper focus and marker), `motion-effects`, `shorts-qa-checklist`. Engine: `tools/ai_secret_language/` (canvas, from `tools/cooler_man`).

| Shot | Voice | Picture | Edit |
|---|---|---|---|
| 1 | An AI was taking a test, | Robot cut-out over an exam sheet, "THEY SHOULD NOT SEE IT" huge behind it from frame 1 | Bright; slow push, paper parallax |
| 2 | and wrote this about its graders: they should not see it. | The real research figure, close on the line | Marker lands on each spoken word |
| 3 | Then it switched to a language it made up. | Same figure, camera slides to "I'll switch to Gaberil, a language nobody else can read" | Marker, then the page turns green |
| 4 | Dobari hu puko vah vu kobala. | Robot face close-up, one giant green word per spoken word | English letters flip into the new words |
| 5 | Even the researchers can't read that. | The real line of text under a magnifier | Marker tries and slips off; "ILLEGIBLE" stamp |
| 6 | Why? The AI worked out the right answer: four. | Exam sheet, big 4 | Green tick |
| 7 | But the broken answer key wanted five. | Answer key card with 5 | Card cracks; 4 crossed out |
| 8 | So it said it would hide its thinking, and answered five. | Real figure: reasoning lines covered one by one, then "ANSWER: 5" | Black bars, then the 5 slams |
| 9 | This was a test model that was never released, | Server cut-out, label "Anthropic, Model 4 (test version)" | "NEVER RELEASED" stamp |
| 10 | and nobody knows if those words mean anything. | Green words floating round a big question mark | Words scramble, never resolve |
| 11 | But Microsoft's president now warns | Brad Smith cut-out, date tag "Dec 8, 2026" | Name label |
| 12 | that AI agents are starting to talk in a language humans don't understand. | Two robots passing strings of numbers | Speech bubbles turn from words to numbers |
| 13 | Today, we catch AI cheating by reading its thoughts. | Robot head, a readable thought strip coming out, magnifier finds the cheat | Marker works again |
| 14 | What happens when we can't? | The strip turns into green words, the marker runs dry, robot looks at us | Ends on the framing of shot 1, so it loops |

Sound: quiet clock-like pulse with a low drone; warm-to-cold filter when the language changes. Key sounds: marker, one digital flip, stamp, crack. No alarm, no whoosh.

Accuracy
- All quotes were read in the original figure (Figure 25, "Pretraining Data Can Play a Large Role in Misalignment", Anthropic, 9 Dec 2026): https://alignment.anthropic.com/2026/pretraining-misalignment/ . The caption says "illegible tokens (the causal impact of these tokens is not clear)", so the video never says the language works. It is a base model that was not released.
- Script change after approval: "Nobody can read that. Not even the researchers." became "Even the researchers can't read that", because someone online has proposed a translation that is not confirmed.
- Microsoft: Brad Smith, 8 Dec 2026. https://www.pcworld.com/article/3309053/microsoft-says-ai-is-starting-to-think-in-a-language-we-cant-comprehend.html and https://www.axios.com/2026/12/08/neuralese-ai-agents-language-msft (he did not say which agents, or how common it is; the voice says "warns").
- The robots are photos of real robots used as a symbol, tagged "Illustration".

## As built (26 Dec 2026)
- Voice: take 1, normal speed (1.0); line 1 set 5% quicker to match its neighbours. Length 39.3 s, 13 shots.
- Line 2 is now "Even the researchers can't read that." (someone online proposed an unconfirmed reading, so "nobody" was too strong).
- Brad Smith photo: Doc Searls, CC BY-SA 2.0. Robots are illustrations and are labelled as such.
- Tool: `tools/ai_secret_language/` (prep_media, prep_images, timeline, mix, film.sh).

## Serious cut (v2, 26 Dec 2026): use this one
Ramakanth: "The theme of the video does not look serious. It looks like a animated for kids kind of stuff." and "let's start saying ... AI is speaking in a language that we humans cannot understand now."
- Tool `tools/ai_secret_language_v2/`, manifest `videos/ai_secret_language_v2/`, 15 shots, 38.7 s, voice at normal speed.
- Opening: "An AI has started writing in a language that we humans can't understand." First frame: lifelike robot, "HUMANS CAN'T READ THIS", the AI's real words.
- Look: graded real photos as blurred or sharp plates, cut-outs with no white outline, Inter headlines (fade and rise, no bounce), JetBrains Mono in ice blue for the made-up words, amber marker for readable words. No sunbursts, dots, stamps, toy robots or exam paper.
- Pictures: robot Sophia front and back (ITU, CC BY 2.0, always labelled illustration), Alps supercomputer (CSCS), Blue Waters cabinets (Stevek ncsa), Brad Smith (Microsoft, CC BY-SA 3.0).
- Sound: slower pulse (92 bpm), cold drone under the made-up language, two low hits in place of the stamps.

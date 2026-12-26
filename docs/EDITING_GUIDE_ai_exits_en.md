# AI Scientists Are Resigning (English): editing guide

Status (26 Dec 2026): English script v1 approved by Ramakanth ("go"). **Never upload to YouTube.**
English version of `docs/EDITING_GUIDE_ai_exits.md`, for the separate English channel. Same look, rules, sound and accuracy
tags as that guide; only what differs is here. 1080x1920, 30 fps, about 68 s. Voice: Gemini `Charon`, regular model, one take.

Skills: `kaz-documentary-2` (black and white photo-documentary), `cut-styles` (newspaper page, marker), `shorts-qa-checklist`,
`tech-shorts-playbook`. Engine: `tools/ai_exits/` (one canvas, hard cuts). Captured posts, articles and portraits stay out of this public repo.

## Shot by shot

| Line | Voice | Picture | Edit |
|---|---|---|---|
| 1a | From Google, to OpenAI, to Anthropic | Coxon's post for the first frame, then each building and logo on its spoken name | 4 fast cuts |
| 1b | at least sixteen AI researchers and engineers are out this year | McCoy, Chughtai, Weinberg, Sharma, Klingner, Engels, Nanda, name tags | About 0.5 s each; "16+ quit or pushed out in 2026" lands on "sixteen" |
| 1c | AI is moving faster than we can control it | TechCrunch article | Marker on "AI is advancing faster than humanity can figure out how to control it" |
| 2 | gambling with our lives / could kill us all | TIME page, Coxon's post, Chughtai's post | Marker and keyword on the spoken words |
| 3 | Neel Nanda ran the team that tries to read AI's mind; now he's quit too | DeepMind building, full portrait, news headline, his post | Headline lands on "Now he's quit too" |
| 4 | Why are the people building AI scared of it? | Wall of faces | "WHY?" |
| 5 | The July test, the Hugging Face hack, the exam paper | OpenAI, Fortune, Hugging Face, CNBC, exam hall, office, filing drawer | "Safeguards were reduced for this test" stays. Silent subscribe strip with the **English channel's name** |
| 6 | "Thinking" is written in plain English | Phone, then Neel's article | Phone text reads "under $300" (was "20,000", no currency) |
| 7 | Smarter AI can think without writing it down; six to twelve months | Phone words turn to numbers, then blank; article | Marker on "six to 12 months"; tag "His estimate" |
| 8 | LeCun heard Anthropic's warnings and said make fun of them | LeCun portraits, then his dated post | "MAKE FUN OF THEM NOW" on the spoken words |
| 9 | Would you trust it? | Wall of faces, empty chair | "WOULD YOU TRUST IT?"; cuts straight into 1a |

## Checks

- Every cut and marker is retimed from the English word timings, not stretched from the Telugu ones.
- Same piano as Telugu final v3: same speed, about 18 dB under the voice.
- Nothing Telugu on screen, in the title, description or tags.
- `final_gate.py --preview`, `docs/MISTAKES_LOG.md`, first and last frame of every shot, before Ramakanth sees it.

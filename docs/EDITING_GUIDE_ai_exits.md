# Why are the people who built AI walking out? Editing guide

Status (26 Dec 2026): script v3 approved by Ramakanth ("go , make Video"). **Never upload to YouTube.**
Script, facts, sources: `videos/ai_exits/`. Format: 1080x1920, 30 fps, about 68 s. Voice: Gemini `Charon`, regular model, one take, 1.15x.

His brief: fast cuts, real tweets, newspaper articles, the logos of the companies we name, people shown clearly with no
hair or body part cut off, serious, "less animated, it should look like a real human-made video, like a serious YouTuber".
Plus a silent subscribe animation of 2 to 3 seconds in the middle. Music is a separate step after the cut is approved.

## Look: a news desk, not motion graphics

- **Evidence is the picture.** Real posts, real article pages, real photos and logos. Nothing is redrawn to look like evidence.
- **Camera:** hard cuts only. Slow push (max 5 %) with a very small hand-held drift. No pops, bounces, spins or flying cards.
- **Colour:** white, newsprint grey, black, one red. Photos are black and white; article pages and posts keep their own look.
- **The one device:** a red marker that lands on the exact words as Charon says them.
- **Type:** Inter only. A small lower-third gives name, job and company. One short keyword line where it helps. No giant type.
- **People:** whole head, hair and shoulders always inside the frame; a photo is scaled to fit, never cropped into the head.
- First frame: a real post and a real face on a light page, bright, no fade.

Skills used: `kaz-documentary-2` (black and white photo-documentary look), `cut-styles` (newspaper page, focus pull, marker),
`shorts-qa-checklist`, `tech-shorts-playbook`. Engine: one canvas scene in `tools/ai_exits/` (same renderer as `tools/crazy_2027`).

## Shot by shot

| Line | Voice | Picture | Edit |
|---|---|---|---|
| 1a | This year alone | Jacob Coxon's post, "I resigned from Anthropic today" marked | First frame, already in motion |
| 1b | Google, OpenAI, Anthropic | Real office or logo for each, on its spoken name | 3 fast cuts |
| 1c | at least 16 researchers and engineers came out | McCoy, Chughtai, Weinberg, Sharma, Klingner, Engels, Nanda: post or face, name tag | About 0.5 s each, count in the corner, tag "quit or pushed out" |
| 1d | many give one reason: AI is slipping out of our hands | TechCrunch article, headline and "16" line marked | Slow push |
| 2a | "gambling with our lives" | Coxon post close up, words marked | Hold |
| 2b | "potential to kill us all" | Chughtai post close up, words marked | Hold |
| 3 | Neel Nanda led the team that reads what AI thinks, now he left too | DeepMind building or logo, full portrait with lower-third, then his post marked | 3 cuts, slowest part so far |
| 4 | Why are the makers so afraid? | All the faces together, "WHY?" | One hold |
| 5a | In July OpenAI gave its AI a test, it hacked Hugging Face | OpenAI logo, Fortune and CNBC headlines marked, Hugging Face logo. Tag "safeguards were reduced for this test" | 4 cuts |
| 5b | Like a student stealing the question paper | Exam hall photo, then a filing drawer photo | 2 cuts. Silent subscribe animation, about 2.5 s, below the picture |
| 6 | Your phone shows "Thinking"; it writes its thoughts in English, so it gets caught | Real hand holding a phone, lines of thought on the screen, one circled | Steady scene, gains a part every 2 s |
| 7a | As it gets smarter it thinks where we can't see | Same phone, the words turn into numbers, then blank | Same scene |
| 7b | In 6 to 12 months we can't trust this either | Neel's article, "six to 12 months" marked. Tag "his estimate" | Slow push |
| 8 | Others call it needless fear; Yann LeCun said laugh at such warnings | LeCun portrait with lower-third, then his post marked, dated Sept 2026 | 2 cuts |
| 9 | If the makers are leaving in fear, how far can we trust it? | The faces again, then an empty office chair | Cuts straight into 1a |

## Accuracy on screen

- "16+" always carries "quit or pushed out": three of the 16 were fired by OpenAI.
- Words are marked, never changed. Name, handle and date stay visible on each post at least once.
- LeCun's post was about earlier danger claims by Anthropic's CEO, not a reply to Neel. The date stays on screen.
- The phone screen text is our illustration and says so.

## Sound and gates

Preview 1 is voice only. After the cut is approved: a low, serious bed 10-22 dB under the voice, near silence on line 8, one soft hit on line 5.
Then `final_gate.py --preview`, `docs/MISTAKES_LOG.md` line by line, first and last frame of every shot, before Ramakanth sees it.

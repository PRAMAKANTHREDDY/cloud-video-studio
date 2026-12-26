# Is the money in your bank safe? Editing guide

Status (27 Dec 2026): script v2 approved by Ramakanth ("Make a video"). **Never upload to YouTube.**
Script, facts, sources: `videos/bank_money_safe/`. 1080x1920, 30 fps, 40 to 45 s. Voice: Gemini `Charon`, regular model, one take, 1.15x.

His brief: "Do not use that comic style yellow backgrounds and blue backgrounds with some circular animation. Make it serious.
Use articles, news articles, all this stuff to get the serious vibe. I need more subscribers. Edit in such way."

**The one question:** why are central banks telling people to keep some cash, if the money in the bank is safe?

## Look: a news desk (the AI exits look he approved on 26 Dec)

- **Evidence is the picture.** Real article pages, real central bank pages, real photos. Nothing redrawn to look like evidence.
- **Colour:** white, newsprint grey, black, one red. Photos black and white; pages keep their own colours. No yellow, no blue fills, no circles, no rays.
- **Camera:** hard cuts only. Slow push (max 5 %) with a very small hand-held drift.
- **The one device:** a red marker that lands on the exact words as Charon says them.
- **Recurring object:** a real hand holding a phone with a bank balance. Screen text is ours and is tagged "Illustration".
- **Type:** Inter only. Lower thirds for names, one short keyword line where it helps. English only.

Skills: `kaz-documentary-2` (black and white photo-documentary), `cut-styles` (newspaper page, marker), `shorts-qa-checklist`,
`tech-shorts-playbook`. Engine: canvas scene in `tools/bank_money_safe/`, taken from `tools/ai_exits` (branch `claude/ai-exits-short`).

## Shot by shot

| Line | Voice | Picture | Edit |
|---|---|---|---|
| 1a | Is the money in your bank safe? | Hand and phone, balance on screen, "SAFE?" | First frame, bright |
| 1b | Central banks themselves say keep some cash at home | News headlines on keeping cash, words marked; then a photo of banknotes in a hand | 3 fast cuts |
| 2a | Canada's central bank governor said it this month | Photo of Tiff Macklem, lower third | Hold |
| 2b | Because of cyber attacks growing with AI | Article page, "keep some cash on hand" and the AI line marked | 2 cuts |
| 3 | Sweden even gave a figure: 1,000 kronor each | Riksbank page, "SEK 1,000 in cash per adult" marked; Swedish notes. Tag "For any crisis, not only cyber attacks" | 2 cuts |
| 4 | Cyber incidents at Europe's banks: 45 to 90 in a year | ECB building, then ECB interview page marked, "45" then "90" | 2 cuts |
| 5 | Wait, will our money vanish? No need for that fear, says the ECB official | Hand and phone, then the ECB page with that sentence marked, name in the lower third | 2 cuts, music thins out |
| 6 | It stays in the account, but you may not be able to use it | The same phone: balance stays, "Send" goes grey, then "Service unavailable" | One steady scene that gains a part |
| 7 | 24 Dec: Bank of India stopped online transfers | Bank branch photo, then news page marked | 2 to 3 cuts |
| Sub | (silent) | Subscribe strip, about 2.5 s, under the picture | Over line 7 or 8 |
| 8a | 82 crore UPI payments a day | Real shop / QR payment photo, "82 CRORE A DAY" | 1 to 2 cuts |
| 8b | RBI has not said to keep cash, so don't panic | RBI building, "RBI: NO SUCH ADVICE SO FAR" | Hold |
| 9 | Safe in the bank is one thing, in your hand is another | Bank photo, then a hand with rupee notes, cuts into 1a | 2 cuts |

## Accuracy on screen

- "Incidents" are not thefts. Never write "attacks stole".
- Sweden's advice is for any crisis. The tag stays on screen.
- Bank of India: transfers were paused after a suspected compromise of a few customers' logins; no loss reported. Past tense in the voice, date on screen.
- Words are marked, never changed. Outlet name visible on each page.
- Not claimed: governments planning attacks, banks running out of cash, or that bank money is 100 % safe.

## Sound and gates

Quiet piano pattern (no drums, no guitars), 10 to 22 dB under the voice, thinner on line 5. No whooshes.
Then `docs/MISTAKES_LOG.md` line by line, first and last frame of every shot, `final_gate.py --preview`, before Ramakanth sees it.

# Editing guide: Why are Telugu people obsessed with the USA? (about 9 min, Telugu, 16:9)

Status: **intro approved by Ramakanth, 24 Dec 2026** (`long_03_telugu_usa/intro/telugu_usa_intro_v2.mp4`, 53.5 s).
Script: `long_03_telugu_usa/script_v4.md` in project files. Parts 2 to 9 below are a plan; build one part at a time and show it.

## Style: the line decides

Ramakanth, 24 Dec: "It does not have to be a base style for all, it should be according to the requirements. If a particular line needs a
better style then you can go with it."

- For every line, first ask what would show it best (map, globe, 3D, newspaper, chart, match cut, collage, clip, photo layers), then build that.
- The intro look below is one option and the quality bar, not a template. The pictures in the shot plan are starting ideas; replace any of them
  when a better style fits the line.
- Always kept, whatever the style: the pause, sound, honesty and "text lands with the word" rules.

## The intro look (approved, use where it fits)

- **Three layers in every shot:** real photo behind, one big word in the middle, cut-out subject in front. No white sticker outlines.
- **Film grade:** background cool, darker, slightly soft (`gbg`); subject warm, crisp, thin sun edge (`gfg`); one `finish` for all.
  Temple shots use `golden` (sunset sky). 1960s to 80s shots use `old` (faded print).
- **Type:** Abril Fatface, ivory; gold only for our side of a comparison or the temple; Playfair for newspaper pages; Inter for small labels.
  A word hides at most one or two letters behind the subject. HYDERABAD treatment (tall, gradient face, bronze side, rises from
  behind the building) is for place names, at most once per part.
- **Camera:** hard cuts, slow push only, depth parallax (`dolly`). Data and paper scenes are a big page filmed by a tilted camera (`desk_cam`).
- **Desk pages are never blank:** a faint related layer (dollars, visas) sits under the data.
- **Text lands with the spoken word, never before it.**
- **Pauses:** about 0.3 s between sentences, 0.15 s inside one, one planned hold of up to 1.5 s per part.
- **Sound:** voice first. Camera click only on fast-cut runs, soft bell for the temple, quiet stamps on REFUSED. No sound on drawn
  lines, crosses or highlights. No code-made music.
- Real places only: never label another temple, college or building as the one named.

## Styles Ramakanth sent on 24 Dec (use only where the line needs it, never copy the logo)

| Style | Best line for it |
|---|---|
| Black and white cut-outs over a document page | Part 3: President Johnson over the real text of the 1965 law |
| One person in a dark, single-colour spotlight | Part 3: the 1960s doctor, with his name on screen |
| Document page with photos placed in it | Part 4: the researcher's finding about who could go first |
| Wall of photos that the camera glides over | Part 6: 87,000 grows past 400,000; again in part 9 when the whole story returns |
| Quote over a dark blurred photo | Part 7: "What is your son doing?" at a function |
| Headline with the rest of the page out of focus | Part 8: the refusal news, a real headline with its source |
| Small quiet title over a dark picture | Part 8: the loan left behind |
| Dictionary page | Part 9: OBSESSION /noun, crossed out when he says it is not an obsession |

No music until Ramakanth asks for it (24 Dec).

Consulate: use the real photo; the second picture is an artist's drawing, so use it only as "the plan" that turns into the real building.
Not usable: the campus photo labelled "representative image". The other campus needs its name first.

## Not just pictures and voice (Ramakanth, 24 Dec)

- Never more than two photo-layer shots in a row. Between them use a real moving clip, a map or globe move, a chart that builds, a paper or
  document scene, or an animated drawing.
- Quiet real-world sound under scenes (street, temple, airport, office), low, no whoosh. No music until he asks.
- The six files in `visa_doc_clips` are slow pans over still photos, not real footage. Do not count them as clips.
- Ameerpet lane photo (batch4) is the main Ameerpet shot: blur the phone numbers.
- The goodbye pictures are AI-made: fine as a general family scene, needs Altered content YES. The AI temple pictures are not Chilkur
  (invented building, wrong name board): never show them as Chilkur. Only the walking people may be cut out, as an illustration.

## Tools

`tools/telugu_usa_intro/`: `prep*.py` (cut-outs, depth, upscale), `b3.py` + `b4.py` (engine and grade), `tl.py` (cuts tied to the voice
through `V()`), `intro.py` (scenes), `snd4.py` (voice edit and sound). Working images and fonts: `long_03_telugu_usa/intro/src/work/`.
Skills to borrow from: `vox-explainer`, `cut-styles` (newspaper, match cut), `border-maps` and `map-reveal` (globe, routes), `studio-styles` (Vox data desk).

## Shot plan

Status: HAVE = photo in hand, NEED = asked Ramakanth on 24 Dec.

### Part 2, Hyderabad comes first [S2-S5]
| Voice beat | Picture | Word |
|---|---|---|
| First new US consulate since independence | Paigah Palace at night (HAVE) | HYDERABAD, 2008 |
| 340 million dollar building | New consulate cut-out (NEED), dollars faint behind | $340 MILLION |
| Not Beijing, not Mumbai | Desk with three city name cards, two struck | HYDERABAD #1 |
| Vijayawada tops the share | Prakasam Barrage cut-out (NEED) | VIJAYAWADA |
| Another report says 12.5% | Two newspaper slips side by side with sources | 56% / 12.5% |
| Sixty years of history | Year counter runs back, picture ages | 1965 |

### Part 3, the 1965 law [S6, S7]
| Voice beat | Picture | Word |
|---|---|---|
| 100 people a year for all India | Doors from the intro, nearly shut, one line of light | 100 A YEAR |
| America changes the law | Johnson signing at Liberty Island (HAVE), black and white | 1965 |
| Skill and family matter now | Same doors swing open, light floods in | SKILL |
| Doctors went first | 1960s doctor cut-out (NEED) before the Pan Am jet | DOCTORS |
| Through Iraq, Iran, Malaysia | Route map, one red line, stops land with the voice | country names |
| Why Guntur and Krishna? | Paddy field, faded print (HAVE) | WHY THEM? |

### Part 4, the fields [S7]
| Voice beat | Picture | Word |
|---|---|---|
| The answer is in the fields | Low push over green paddy (HAVE) | FIELDS |
| Extra money went into education | Farmer cut-out (NEED), field behind | EDUCATION |
| Mission colleges | Old college (NEED), faded print | COLLEGE |
| Grandfather's land becomes a degree | Match cut in one locked position: field, college, degree, boarding pass. **Signature shot** | LAND to DEGREE |
| Not everyone got the chance | Desk page: researcher's finding, highlighted, with source | 30 YEARS LATER |

### Part 5, the college boom [S8-S10]
| Voice beat | Picture | Word |
|---|---|---|
| 37, 89, 178, over 700 | College cut-outs multiply on a tilted map; true-to-scale counts | the number |
| H-1B limit 65,000 to 195,000 | Visa stacks grow beside it, same scale | 195,000 |
| Microsoft had 36 people | Cyber Towers at dusk (HAVE), one floor lit | 36 PEOPLE |
| 2008 fee reimbursement | Student group (NEED) | FEES PAID |

### Part 6, someone already there [S7, S12]
Village house at night, then strings from India to US cities on the globe. 87,000 to 415,000 as two real-scale crowds.
Ameerpet consultancy boards (NEED) fill the frame in a fast-cut run with clicks. 10 LAKH on a rupee desk (NEED), tagged ONE FAMILY'S CASE.

### Part 7, from job to status [S7, S13]
Living room and airport family (NEED). House, land and gold (NEED) tagged ONE FAMILY'S CASE, with DOWRY IS A CRIME on screen.
Real Chilkur photo from above or outside; rings drawn 11 then 108, treated with respect. Ends on the wheel: field, college, degree, plane, photo.

### Part 8, the door closes [S14-S16]
Intro doors return and close further. 36% turns into 61% on the passport desk. Suitcase student from behind (NEED).
Loan paper and hands (HAVE), slowest shot of the film, no music. The one alert tone of the film may sit on 61%. Date tag on screen.

### Part 9, conclusion
Pull back over the desk with every object from the film. AMERICA returns in its locked position. Last frame: one string with a rupee tag leads
off screen to the next video.

## Before any preview
Read `docs/MISTAKES_LOG.md`, look at the first and last frame of every shot, measure every pause, then `scripts/final_gate.py --preview` for
the full film. Recheck the visa facts on upload day. Altered content is YES if any AI-made realistic clip is used.

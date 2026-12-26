# Zero Days Off (English channel, "It's not your fault" #1): editing guide

Status (26 Dec 2026): script v1 approved by Ramakanth ("Make a video of 'It's Not Your Fault' plan"). **Never upload to YouTube.**
English only, for US / UK viewers. 1080x1920, 30 fps, about 31 s (the approved words run 31 s at 1.15x). Voice: Gemini `Charon`, one take, 1.15x.

**Question it answers:** why do Americans feel guilty about taking time off?
**Look:** warm paper, bold Anton type, red = the law gives nothing, green = the law protects you. Real cut-out photos with a sticker edge.
**Recurring object:** a wall calendar. Empty in the US, green in London, back to empty at the end.

Skills: `vox-explainer` (paper, cut-outs, number behind the subject), `border-maps` (flat country shapes), `motion-effects` (number slam,
staggers), `cut-styles` (document with marker), `tech-shorts-playbook` and `shorts-qa-checklist`. Engine: one canvas, `tools/zero_days_off/`.

| Shot | Voice | Picture | Edit |
|---|---|---|---|
| 1 | If you work in America, | Giant red 0 behind a tired worker, "PAID DAYS OFF BY LAW" | Complete and bright on frame 1, slow push |
| 2 | the law gives you this many paid days off: | US Department of Labor rule on paper | Red marker runs over "vacations" as it is spoken |
| 3 | zero. | 0 slams in behind the worker, empty calendar | Hit, small shake |
| 4 | In Britain, it's twenty-eight. | Green UK shape, Elizabeth Tower, 28 | Number counts up, note "can include public holidays" |
| 5 | In Australia, about twenty. | Green Australia shape, Sydney Opera House, 20 | "4 weeks" |
| 6 | Even Mexico gives you twelve. | Green Mexico shape, Angel of Independence, 12 | "after the first year" |
| 7 | So if you feel guilty asking for one week off, | Hand with a phone, message to the boss being typed | "Sorry to ask..." is typed letter by letter |
| 8 | that's not you being lazy. | A second worker, "NOT LAZY" | LAZY is struck through |
| 9 | That's a system where your rest is somebody else's decision. | A boss figure in front of the calendar | A lock drops onto the calendar |
| 10 | Now, most workers do get some days. | Ten people, eight turn green | "8 in 10 private-sector workers, March 2026" |
| 11 | But outside a few states, | US state map, the few states with general leave laws light up | Stagger |
| 12 | that's a perk. It's not a right. | Calendar stamped PERK, then RIGHT crossed out | Two beats |
| 13 | Take the same job in London, and more than five weeks off is the law. | The first worker beside a London bus; five weeks turn green | Weeks fill one by one |
| 14 | So before you feel bad about taking a break, | Deck chair / suitcase, "FEEL BAD?" | Slow push |
| 15 | ask how many days the law gives you. | Shot 1 again with "?" where the 0 was | Cuts straight into frame 1 |

Sound: soft original piano and pulse, 10-22 dB under the voice. Key sounds only on: zero, NOT LAZY, the lock, PERK. No alarm, no whoosh.

Accuracy: 28 days = 5.6 weeks for a 5-day week and can include bank holidays (gov.uk). Australia: 4 weeks (Fair Work). Mexico: 12 working days
after the first year. US: the Fair Labor Standards Act does not require payment for vacations (dol.gov); some states have their own laws.
People in the photos are illustrations of workers, not named people.

Rebuild (Anton, Inter, ISerif = Instrument Serif, Marker .ttf in `build/fonts/`, `playwright-core` in this folder): `prep_maps.py ne_50m_admin_0_countries.geojson` >
`prep_images.py cut_dir` > `timeline.py vp_dir align.json work` > `mix.py work` > `film.sh work out.mp4`. Photo lists: branch `tmp/zero-days-media`.
As built: shot 2 sets the Labor Department's sentence in type with a gavel in front; shots 3, 8, 9, 11 and 13 each use a different person, because one picture may appear in one shot only.

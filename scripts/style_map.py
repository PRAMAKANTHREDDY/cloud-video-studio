#!/usr/bin/env python3
"""STYLE MAP: every script beat gets the studio's best style for it, enforced in code.

    python3 scripts/style_map.py --script scripts_in/x.txt          # print the beat + best style per line
    python3 scripts/style_map.py --shots videos/x/shots.json        # check a hand-built shot list
    python3 scripts/style_map.py --catalogue                        # list every style and the beat map
    python3 scripts/style_map.py --write-doc                        # refresh the tables in docs/STYLE_MAP.md

Why (Ramakanth, 13 Dec 2026): "find all the styles we have, map them: if it is part of the script then
that style is the best, so it should be used". The studio has ~90 Remotion templates, 12 skills and 3
cut styles, but the planner (Gemini) and one-off builds kept falling back to the same few looks
(full-bleed photo + sticker). This module is the single source of truth for "which style for which
line" (docs/STYLE_MAP.md is generated from the same tables):

  classify(line, index, n)   -> Beat (hook, number, place, quote, news, compare, ...)
  candidates(beat, ...)      -> ranked styles: best first, then fallbacks
  pick_make_video_styles()   -> used by scripts/make_video.py after planning: every scene gets the best
                                style that make_video can build with the data it has
  shot_findings()            -> used by scripts/final_gate.py on EVERY build (storyboard, cinematic-film,
                                kaz-documentary-2, one-off scripts): the style of each shot must be one
                                of its beat's styles, shot 1 must be a hook style, photo-less styles stay
                                under 20 % and never two in a row (channel rule: real cut-out photos)

Matching is plain keyword rules on the spoken line (Telugu script, Tenglish and English), so it is
deterministic, testable and needs no API key.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gate import Finding, err, info, warn  # noqa: E402

# ---------------------------------------------------------------------------------------------
# 1. Catalogue: every style the studio can build.
#    photo   = built around real photos / footage / cut-outs (channel rule). False = illustrated UI
#              or type; allowed for <= 20 % of shots, never two in a row.
#    hook    = may open a video (bright, complete first frame; studio styles with skipIntroSec)
#    mv      = the make_video.py style key that builds it (None = storyboard / skill build only)
# ---------------------------------------------------------------------------------------------


@dataclass
class Style:
    id: str
    where: str
    looks: str
    photo: bool = True
    hook: bool = False
    mv: str | None = None
    max_sec: float | None = None  # text-only punctuation


S = Style
CATALOGUE: dict[str, Style] = {s.id: s for s in [
    # --- photo / cut-out first (default looks) ---
    S("pro_cutout_stage", "pro/CutoutStage.tsx", "Cut-out photos (rembg + white sticker edge) on rays / spot bg, big number or word BEHIND the subject, parallax, meters", hook=True),
    S("pro_footage_story", "pro/FootageStory.tsx (Jeep look, docs/EDITING_GUIDE_jeep_ai.md)", "Real footage full-frame, warm filmic grade, serif + sans captions, light-leak on beats", hook=True),
    S("pro_popout", "pro/BrainHooks.tsx", "Subject pops out of its photo with a glow", hook=True, mv="popout"),
    S("pro_fullbleed", "pro/BrainHooks.tsx", "One picture / clip filling the screen + kinetic sticker", hook=True, mv="fullbleed"),
    S("pro_cold_open", "pro/CreatorStyles.tsx", "MrBeast-style first frame: full photo, huge two-line title", hook=True),
    S("pro_hook", "pro/index.tsx", "Photo / clip with kicker, big title and optional stat", hook=True),
    S("pro_broll", "pro/index.tsx", "Moving photo / clip with label"),
    S("pro_window", "pro/BrainHooks.tsx", "Framed footage window, kicker + lower third (news footage)", mv="window"),
    S("pro_cards", "pro/BrainHooks.tsx", "1-3 photo cards slide in with labels", mv="cards"),
    S("pro_montage", "pro/BrainHooks.tsx", "3-5 fast cuts that speed up into the climax", hook=True, mv="montage"),
    S("pro_grid_pick", "pro/CreatorStyles.tsx", "9-photo grid, one gets picked"),
    S("pro_archive_collage", "pro/CreatorStyles.tsx", "2-3 archive photos as a collage"),
    S("pro_marker_spotlight", "pro/CreatorStyles.tsx", "Photo with a marker circle: 'look at this'"),
    S("pro_freeze_intro", "pro/CreatorStyles.tsx", "Freeze frame + name / role tag introducing a person"),
    S("pro_quote", "pro/index.tsx", "Person photo + their quote + name / role"),
    S("pro_vox_stage", "pro/VoxStage.tsx", "Grey paper, landmark, people cut-outs rise with orange sticker edge + speech bubbles, or sea + ship + tag"),
    S("pro_stat_slam", "pro/CreatorStyles.tsx", "Photo + one huge number slammed in", hook=True),
    S("pro_stat_card", "pro/BrainHooks.tsx", "Number counts up on a glass card over a photo", hook=True, mv="stat"),
    S("pro_ticker", "pro/BrainHooks.tsx", "Live counter that keeps climbing over a photo", mv="ticker"),
    S("pro_versus", "pro/BrainHooks.tsx", "Two photos A vs B with VS badge", mv="versus"),
    S("pro_slider", "pro/BrainHooks.tsx", "Before / after divider sweeps across", mv="slider"),
    S("pro_compare", "pro/index.tsx", "Left / right photos with values"),
    S("pro_then_now", "pro/CreatorStyles.tsx", "Then vs now photos"),
    S("pro_rank", "pro/BrainHooks.tsx", "#3 #2 #1 countdown item with photo", mv="rank"),
    S("pro_mystery", "pro/BrainHooks.tsx", "Open loop: picture hidden behind blur + big '?', paid off later (sameAs)", mv="mystery"),
    S("pro_typed", "pro/BrainHooks.tsx", "A line types itself in a message / search card over a photo", mv="typed"),
    S("pro_map", "pro/MapStyles.tsx", "Paper globe flies in, real outline (official India) draws + glows, pins, routes, rings", mv="map"),
    S("pro_atlas_zoom", "pro/CreatorStyles.tsx", "Johnny Harris map zoom: states shaded, pin + label"),
    S("pro_vox_flagmap", "pro/VoxStage.tsx", "3D extruded country map in flag stripes + headline stat"),
    S("pro_newspaper", "pro/NewspaperStyles.tsx (docs/CUT_STYLES.md)", "Vox newspaper: headline types, marker follows, focus pull, rack-focus to next clipping"),
    S("pro_proof_headline", "pro/CreatorStyles.tsx", "Real headline over photo, yellow marker sweep + red circle"),
    S("pro_news", "pro/index.tsx", "Article screenshot zoomed to the focus region with a marker"),
    S("pro_phone", "pro/BrainHooks.tsx", "Phone ringing / in a call", mv="phone"),
    S("pro_payment", "pro/BrainHooks.tsx", "Payment screen + SCAM stamp", mv="payment"),
    S("pro_voiceclone", "pro/PhoneStyles.tsx", "Voice-clone call waveform"),
    S("pro_share", "pro/BrainHooks.tsx", "Family chat sharing the video", mv="share"),
    S("pro_poll_ender", "pro/CreatorStyles.tsx", "Yes / no photo poll ending with comment prompt"),
    S("pro_cta", "pro/index.tsx", "Comment question ending over a photo"),
    S("pro_supercut", "pro/CutStyles.tsx (docs/CUT_STYLES.md)", "0.12-0.5 s clips of many people saying the same word", hook=True),
    S("pro_post_stack", "pro/PostStack.tsx", "Stack of social posts / tweets about the topic"),
    S("pro_paper_diorama", "pro/StudioStyles.tsx", "Layered paper waves / hills, hero between layers, price tag (scale facts)"),
    S("pro_timeline_scrub", "pro/CreatorStyles.tsx", "Photo with a scrubbing year bar and marks"),
    S("pro_timeline", "pro/index.tsx", "One dated event at a time with photos"),
    S("pro_split_reveal", "pro/SharpStyles.tsx", "Frame splits open to reveal the subject"),
    S("pro_zoom_through", "pro/SharpStyles.tsx", "Camera zooms through one photo into the next"),
    # --- illustrated / UI / type (photo=False): <= 20 % of shots ---
    S("pro_ai_chat", "pro/StudioStyles2.tsx", "Chat window: prompt types, 'Thinking...', answer streams", photo=False, hook=True),
    S("pro_terminal", "pro/StudioStyles.tsx", "Black dot grid, code types itself, lime boxes", photo=False),
    S("pro_benchmark", "pro/StudioStyles.tsx", "Two terminal cards race, timers, winner stamp", photo=False, hook=True),
    S("pro_app_flow", "pro/StudioStyles.tsx", "Search bar types, result cards pop, progress, logo card", photo=False),
    S("pro_node_flow", "pro/StudioStyles2.tsx", "Prompt pill, glowing connectors to node cards, merged output", photo=False),
    S("pro_particle_network", "pro/StudioStyles2.tsx", "Particles link into a network + glass stat card", photo=False),
    S("pro_number_stack", "pro/StudioStyles2.tsx", "2-4 huge slot-counter numbers", photo=False, hook=True),
    S("pro_keynote_glow", "pro/StudioStyles2.tsx", "Big statement letters with a light sweep", photo=False, max_sec=1.2),
    S("pro_editorial_serif", "pro/StudioStyles2.tsx", "Cream paper, italic serif headline, two outlined cards", photo=False),
    S("pro_studio_white", "pro/StudioStyles.tsx", "Keynote white page, floating phone / laptop, checklist", photo=False, hook=True),
    S("pro_pixel", "pro/StudioStyles.tsx", "8-bit pixel scene, sprite, score counter", photo=False),
    S("pro_vox_isotype", "pro/VoxDesk.tsx", "Rows of icons, one turns red, per-person number", photo=False),
    S("pro_vox_stack", "pro/VoxDesk.tsx", "Bricks of cash / chips pile up as the number climbs", photo=False),
    S("pro_vox_line", "pro/VoxDesk.tsx", "Red line chart draws, end tag, marker note", photo=False),
    S("pro_vox_receipt", "pro/VoxDesk.tsx", "Bill prints line by line, one row highlighted, red bar", photo=False),
    S("pro_vox_rank", "pro/VoxDesk.tsx", "Redaction bars grow, biggest turns red + stamp", photo=False),
    S("pro_vox_strike", "pro/VoxDesk.tsx", "A word is crossed out, the real word types in", photo=False, max_sec=2.5),
    S("pro_redacted", "pro/CreatorStyles.tsx", "Classified file: rows unblack one by one, stamp", photo=False),
    S("pro_text_match_cut", "pro/CutStyles.tsx + PagesMatchCut.tsx", "Locked highlighted phrase while pages flash behind / word morphs", photo=False),
    S("pro_kinetic", "pro/index.tsx", "Kinetic type lines", photo=False, max_sec=1.2),
    S("pro_chapter", "pro/index.tsx", "Chapter card (long videos)", photo=False),
    S("pro_list", "pro/index.tsx", "'3 reasons' list", photo=False),
    # --- skills (one-off builds; checked by the final gate through delivery.json "shots") ---
    S("cinematic_board", ".claude/skills/cinematic-film", "One camera glides over a board of photos, cards, maps, big numbers; hits on the word", hook=True),
    S("cinematic_map", ".claude/skills/cinematic-film", "Board map with routes drawn on the word (official India via make_map.py)"),
    S("kaz_photo", ".claude/skills/kaz-documentary-2", "B&W still with one accent colour, push-in / frame pull", hook=True),
    S("kaz_cutout", ".claude/skills/kaz-documentary-2", "Real person cut-out with shadow + white outline"),
    S("kaz_article", ".claude/skills/kaz-documentary-2", "Torn-paper article: serif paragraph inks in, highlighter, photo strip"),
    S("kaz_year_stamp", ".claude/skills/kaz-documentary-2", "Big year with red underline", photo=False),
    S("kaz_title", ".claude/skills/kaz-documentary-2", "Title card over faded photo"),
    S("animated_chart", ".claude/skills/animated-chart", "Bars that become a line, exact values", photo=False),
    S("title_sequence_3d", ".claude/skills/title-sequence-3d", "Three.js 3D opener", photo=False, hook=True),
]}

# ---------------------------------------------------------------------------------------------
# 2. Beats: what a line is doing, how to spot it, and the styles that serve it (best first).
#    strict = the gate fails a shot of this beat whose style is not in `styles`.
#    mv     = ranked make_video.py style keys (what the one-command pipeline can build).
# ---------------------------------------------------------------------------------------------


@dataclass
class Beat:
    id: str
    label: str
    styles: list[str]
    mv: list[str]
    strict: bool = True
    words: list[str] = field(default_factory=list)
    regex: str = ""


NUM_WORDS = ["కోట్ల", "కోటి", "లక్ష", "వేల", "వేలు", "వంద", "శాతం", "పర్సెంట్", "మిలియన్", "బిలియన్", "ట్రిలియన్",
             "million", "billion", "trillion", "percent", "రెట్లు", "times"]
YEAR_RE = (r"\b(1[89]\d\d|20\d\d)\b|రెండు వేల\s+\S+\s*(లో|నాటి|నుంచి)|నైన్టీన్|నైంటీన్|పంతొమ్మిది వందల"
           r"|ట్వంటీ\s?\S+\s*(లో|నాటి)")
NUM_RE = r"\d|%|" + "|".join(rf"\b{w}\b" if w.isascii() else w for w in NUM_WORDS)

# place word -> (outline name, kind, lon, lat). kind country / state outlines are bundled (pro_map draws them offline);
# a city becomes a pin inside its country / state outline. India always uses its official boundary (pro_map).
GAZETTEER: dict[str, tuple[str, str, float, float]] = {}
for _words, _place in [
    (("india", "ఇండియా", "భారత"), ("India", "country", 78.9, 22.5)),
    (("china", "చైనా"), ("China", "country", 104.2, 35.9)),
    (("america", "అమెరికా", "usa", "యూఎస్"), ("United States of America", "country", -98.6, 39.8)),
    (("japan", "జపాన్"), ("Japan", "country", 138.3, 36.2)),
    (("russia", "రష్యా"), ("Russia", "country", 95.0, 61.5)),
    (("pakistan", "పాకిస్తాన్"), ("Pakistan", "country", 69.3, 30.4)),
    (("germany", "జర్మనీ"), ("Germany", "country", 10.4, 51.2)),
    (("korea", "కొరియా"), ("South Korea", "country", 127.8, 36.5)),
    (("taiwan", "తైవాన్"), ("Taiwan", "country", 121.0, 23.7)),
    (("israel", "ఇజ్రాయెల్"), ("Israel", "country", 34.9, 31.0)),
    (("ukraine", "ఉక్రెయిన్"), ("Ukraine", "country", 31.2, 48.4)),
    (("uk", "britain", "బ్రిటన్", "england", "ఇంగ్లాండ్"), ("United Kingdom", "country", -2.0, 54.0)),
    (("canada", "కెనడా"), ("Canada", "country", -106.3, 56.1)),
    (("australia", "ఆస్ట్రేలియా"), ("Australia", "country", 133.8, -25.3)),
    (("france", "ఫ్రాన్స్"), ("France", "country", 2.2, 46.2)),
    (("singapore", "సింగపూర్"), ("Singapore", "country", 103.8, 1.35)),
    (("uae", "యూఏఈ"), ("United Arab Emirates", "country", 54.0, 24.0)),
    (("telangana", "తెలంగాణ"), ("Telangana", "state", 79.0, 17.9)),
    (("andhra", "ఆంధ్ర"), ("Andhra Pradesh", "state", 79.7, 15.9)),
    (("karnataka", "కర్ణాటక"), ("Karnataka", "state", 75.7, 15.3)),
    (("kerala", "కేరళ"), ("Kerala", "state", 76.3, 10.4)),
    (("gujarat", "గుజరాత్"), ("Gujarat", "state", 71.2, 22.3)),
    (("tamil nadu", "తమిళనాడు"), ("Tamil Nadu", "state", 78.7, 11.1)),
    (("maharashtra", "మహారాష్ట్ర"), ("Maharashtra", "state", 75.7, 19.8)),
    (("california", "కాలిఫోర్నియా"), ("California", "city", -119.4, 36.8)),
    (("texas", "టెక్సాస్"), ("Texas", "city", -99.9, 31.0)),
    (("silicon valley", "సిలికాన్ వ్యాలీ"), ("Silicon Valley", "city", -122.0, 37.4)),
    (("hyderabad", "హైదరాబాద్"), ("Hyderabad", "city", 78.47, 17.38)),
    (("warangal", "వరంగల్"), ("Warangal", "city", 79.59, 17.97)),
    (("vizag", "visakhapatnam", "విశాఖ", "వైజాగ్"), ("Visakhapatnam", "city", 83.22, 17.69)),
    (("bengaluru", "bangalore", "బెంగళూరు"), ("Bengaluru", "city", 77.59, 12.97)),
    (("mumbai", "ముంబై"), ("Mumbai", "city", 72.88, 19.08)),
    (("delhi", "ఢిల్లీ"), ("Delhi", "city", 77.21, 28.61)),
    (("chennai", "చెన్నై"), ("Chennai", "city", 80.27, 13.08)),
    (("pune", "పూణే"), ("Pune", "city", 73.86, 18.52)),
    (("dubai", "దుబాయ్"), ("Dubai", "city", 55.27, 25.2)),
    (("london", "లండన్"), ("London", "city", -0.13, 51.51)),
    (("beijing", "బీజింగ్"), ("Beijing", "city", 116.4, 39.9)),
    (("shenzhen", "షెన్‌జెన్"), ("Shenzhen", "city", 114.06, 22.54)),
    (("tokyo", "టోక్యో"), ("Tokyo", "city", 139.69, 35.69)),
]:
    for _w in _words:
        GAZETTEER[_w] = _place
DISTANCE = ["km", "కిలోమీటర్", "కి.మీ", "miles", "మైళ్ల", "border", "బార్డర్", "సరిహద్దు", "route", "రూట్"]
PLACES = list(GAZETTEER) + DISTANCE


def places_in(line: str) -> list[tuple[str, str, float, float]]:
    """Known places named in a line, in order, without repeats."""
    low = " " + line.lower() + " "
    found = []
    for w, p in GAZETTEER.items():
        if _has(w, low) and p not in found:
            found.append(p)
    return found


def map_props(line: str) -> dict[str, Any]:
    """pro_map data for a place line: country / state outlines (big to small) + city pins."""
    pl = places_in(line)
    big = [x for x in pl if x[1] != "city"]
    if any(x[1] == "state" for x in big) and not any(x[0] == "India" for x in big):
        big.insert(0, GAZETTEER["india"])  # big to small: India -> state
    big.sort(key=lambda x: x[1] != "country")
    outlines = [{"name": p[0], "kind": p[1], "atSec": round(0.6 + 1.6 * k, 1)} for k, p in enumerate(big)]
    pins = [{"lon": p[2], "lat": p[3], "label": p[0], "atSec": round(0.8 + 1.6 * len(outlines), 1)} for p in pl if p[1] == "city"]
    if pins and not outlines:
        outlines = [{"name": "India" if 68 < pins[0]["lon"] < 98 and 6 < pins[0]["lat"] < 37 else "", "kind": "country", "atSec": 0.6}]
        outlines = [o for o in outlines if o["name"]]
        if not outlines:
            return {"camera": [{"lon": pins[0]["lon"], "lat": pins[0]["lat"], "zoom": 1, "atSec": 0},
                               {"lon": pins[0]["lon"], "lat": pins[0]["lat"], "zoom": 12, "atSec": 1.8}], "pins": pins}
    return {k: v for k, v in (("outlines", outlines), ("pins", pins)) if v}


BEATS: list[Beat] = [
    Beat("cta", "Ending: comment question, share, subscribe",
         ["pro_poll_ender", "pro_cta", "pro_share", "pro_cutout_stage", "pro_fullbleed", "pro_footage_story"],
         ["share", "fullbleed"],
         words=["కామెంట్", "comment", "సబ్స్క్రైబ్", "సబ్‌స్క్రైబ్", "subscribe", "షేర్", "share", "లైక్ చే", "like",
                "ఫాలో", "follow", "మీరేమంటారు", "మీ అభిప్రాయం", "కింద చెప్పండ", "మీరైతే", "మీకేమన"]),
    Beat("repeated_word", "Same word said again and again / everyone is saying X",
         ["pro_supercut", "pro_text_match_cut", "pro_montage", "pro_post_stack"], ["montage"],
         words=["అందరూ అంటున్న", "everyone is saying", "ఎక్కడ చూసినా", "everywhere"]),
    Beat("ai_chat", "Asking an AI / what the AI answered",
         ["pro_ai_chat", "pro_typed", "pro_cutout_stage"], ["typed"],
         words=["chatgpt", "చాట్జీపీటీ", "చాట్‌జీపీటీ", "చాట్ జీపీటీ", "claude", "క్లాడ్", "gemini", "జెమినీ", "జెమిని", "prompt",
                "ప్రాంప్ట్", "అడిగితే", "అడిగిండు", "అడిగాడు", "అడిగిన", "asked the ai", "ai said", "జవాబిచ్చ"]),
    Beat("code", "Code, hacking, terminal, one command",
         ["pro_terminal", "pro_typed", "pro_cutout_stage", "pro_footage_story"], ["typed", "window"],
         words=["code", "కోడ్", "hack", "హ్యాక్", "terminal", "command", "కమాండ్", "program", "ప్రోగ్రామ్", "github",
                "గిట్‌హబ్", "bug", "బగ్", "password", "పాస్‌వర్డ్", "reverse engineer", "రివర్స్ ఇంజనీర్"]),
    Beat("quote", "A person says something (quote / according to)",
         ["pro_quote", "pro_vox_stage", "pro_cutout_stage", "pro_freeze_intro", "kaz_cutout", "pro_typed"],
         ["typed", "popout", "window"],
         words=["అన్నాడు", "అన్నారు", "అన్నది", "అనిండు", "అన్నడు", "అంటున్నాడు", "అంటున్నారు", "అంటుండు", "చెప్పాడు",
                "చెప్పిండు", "చెప్పారు", "చెప్పింది", "ప్రకారం", "said", "says", "according to", "warned", "హెచ్చరించ"],
         regex=r"[\"“”]"),
    Beat("news", "News, report, headline, official announcement, court (proof)",
         ["pro_newspaper", "pro_proof_headline", "pro_news", "kaz_article", "pro_window", "pro_post_stack"],
         ["window", "typed"],
         words=["news", "న్యూస్", "వార్త", "report", "రిపోర్ట్", "headline", "హెడ్‌లైన్", "announced", "ప్రకటించ",
                "article", "ఆర్టికల్", "published", "పబ్లిష్", "కోర్టు", "court", "lawsuit", "కేసు వేసి", "paper లో", "పేపర్"]),
    Beat("speed_test", "A measured race: X is N times faster than Y",
         ["pro_benchmark", "pro_versus", "pro_slider"], ["versus", "slider"],
         regex=r"(faster|slower|ఫాస్ట్|స్పీడ్|speed|వేగం|వేగంగా).*(కంటే|than|రెట్లు|times|సెకన్)|(కంటే|than|రెట్లు|times).*(faster|slower|ఫాస్ట్|స్పీడ్|వేగం)"),
    Beat("then_now", "Then vs now, before vs after",
         ["pro_then_now", "pro_slider", "pro_timeline_scrub", "pro_versus"], ["slider", "versus"],
         regex=r"(ఒకప్పుడు|అప్పట్లో|అప్పుడు|then|before|ముందు).*(ఇప్పుడు|now|today|ఈరోజు)"),
    Beat("compare", "A vs B comparison",
         ["pro_versus", "pro_slider", "pro_compare", "pro_cutout_stage", "pro_editorial_serif"], ["versus", "slider"],
         words=[" vs ", "versus", "వర్సెస్", "~కంటే", " than ", "compared", "పోలిస్తే", "పోల్చి", "బదులు"]),
    Beat("rank", "Biggest / top / number one / ranking",
         ["pro_vox_rank", "pro_rank", "pro_cutout_stage", "pro_number_stack"], ["rank", "cards", "stat"],
         words=["biggest", "అతిపెద్ద", "అతి పెద్ద", "largest", "top ", "టాప్", "number one", "నంబర్ వన్", "నంబర్ 1",
                "మొదటి స్థానం", "రెండో స్థానం", "ranking", "ర్యాంక్", "ప్రపంచంలోనే", "world's"]),
    Beat("growth", "Something rising / falling over time",
         ["pro_vox_line", "animated_chart", "pro_ticker", "pro_cutout_stage"], ["ticker", "stat"],
         words=["పెరిగింది", "పెరుగుతున్న", "పెరిగిన", "పెరుగుతుంది", "పెరిగినయ్", "డబుల్", "double", "growth", "grew",
                "rising", "తగ్గింది", "తగ్గుతున్న", "dropped", "falling", "speeding up"]),
    Beat("money", "Money, cost, price, salary, funding",
         ["pro_cutout_stage", "pro_vox_receipt", "pro_vox_stack", "pro_stat_card", "pro_ticker", "pro_stat_slam"],
         ["stat", "ticker"],
         words=["₹", "$", "రూపాయ", "డాలర్", "dollar", "rupee", "ఖర్చు", "cost", "price", "ధర", "జీతం", "salary", "బిల్లు",
                "funding", "ఫండింగ్", "పెట్టుబడి", "investment", "valuation", "వాల్యుయేషన్", "లాభం", "profit", "నష్టం"]),
    Beat("timeline", "A year or date, 'N years ago'",
         ["pro_timeline_scrub", "pro_timeline", "kaz_year_stamp", "pro_archive_collage", "pro_cutout_stage"],
         ["cards", "fullbleed"],
         words=["సంవత్సరం", "సంవత్సరాల", "ఏళ్ల క్రితం", "ఏండ్ల క్రితం", "ఏళ్ళ క్రితం", "years ago", "దశాబ్ద", "decade", "century",
                "శతాబ్ద"], regex=YEAR_RE),
    Beat("number", "A number / stat said in the line",
         ["pro_cutout_stage", "pro_stat_slam", "pro_stat_card", "pro_number_stack", "pro_vox_isotype", "pro_ticker"],
         ["stat", "popout"], regex=NUM_RE),
    Beat("place", "A country, state, city, distance or route",
         ["pro_map", "pro_atlas_zoom", "pro_vox_flagmap", "cinematic_map"], ["map"], words=PLACES),
    Beat("person", "Introduces a person / company founder",
         ["pro_freeze_intro", "pro_cutout_stage", "pro_popout", "kaz_cutout", "pro_vox_stage"], ["popout", "cards", "fullbleed"],
         words=["ceo", "సీఈఓ", "founder", "ఫౌండర్", "scientist", "శాస్త్రవేత్త", "engineer", "ఇంజనీర్", "musk", "మస్క్",
                "altman", "ఆల్ట్‌మన్", "ఆల్ట్మన్", "zuckerberg", "జుకర్", "pichai", "పిచాయ్", "nadella", "నాదెళ్ల", "jensen",
                "జెన్సన్", "bezos", "బెజోస్", "gates", "గేట్స్", "jobs", "జాబ్స్", "modi", "మోదీ", "trump", "ట్రంప్", "అనే వ్యక్తి",
                "అనే అతను", "అనే ఆయన"]),
    Beat("infra", "Big physical scale: cables, rockets, satellites, data centres, ships",
         ["pro_paper_diorama", "pro_vox_stage", "pro_cutout_stage", "pro_footage_story"], ["popout", "fullbleed"],
         words=["cable", "కేబుల్", "satellite", "శాటిలైట్", "ఉపగ్రహ", "rocket", "రాకెట్", "data center", "data centre",
                "డేటా సెంటర్", "ship", "షిప్", "ఓడ", "undersea", "సముద్రం అడుగు", "tower", "టవర్", "factory", "ఫ్యాక్టరీ"]),
    Beat("gaming", "Games, retro tech, consoles",
         ["pro_pixel", "pro_cutout_stage", "pro_footage_story"], ["popout", "fullbleed"],
         words=["game", "గేమ్", "gaming", "గేమింగ్", "retro", "8-bit", "arcade", "console", "కన్సోల్"]),
    Beat("secret", "Secret, classified, leaked, hidden",
         ["pro_redacted", "pro_mystery", "pro_cutout_stage", "pro_newspaper"], ["mystery", "fullbleed"],
         words=["secret", "రహస్య", "సీక్రెట్", "classified", "hidden", "దాచిపెట్ట", "దాచిన", "leaked", "లీక్"]),
    Beat("myth", "Correcting a belief: not X, it's Y",
         ["pro_vox_strike", "pro_text_match_cut", "pro_cutout_stage"], ["typed"],
         words=["అనుకుంటే పొరపాటే", "myth", "మిత్", "it's not", "it is not", "నిజం కాదు"],
         regex=r"కాదు\s*[,،.!–—-]"),
    Beat("scam_call", "A phone call / OTP / voice scam",
         ["pro_phone", "pro_voiceclone", "pro_cutout_stage"], ["phone"],
         words=["ఫోన్ కాల్", "phone call", "కాల్ వస్తది", "కాల్ చేసి", "otp", "ఓటీపీ", "voice clone", "వాయిస్ క్లోన్"]),
    Beat("scam_payment", "Money transfer / UPI scam",
         ["pro_payment", "pro_cutout_stage"], ["payment"], words=["upi", "యూపీఐ", "పేమెంట్", "payment", "transfer చే", "ట్రాన్స్‌ఫర్"]),
    Beat("ai_pipeline", "How an AI / system works, step by step",
         ["pro_node_flow", "pro_app_flow", "pro_cutout_stage"], ["window", "cards"],
         words=["ఎలా పని చేస్త", "ఎలా పనిచేస్త", "how it works", "how does", "step by step", "స్టెప్", "pipeline", "training",
                "ట్రైనింగ్", "ట్రెయిన్"]),
    Beat("network", "Internet, networks, data moving",
         ["pro_particle_network", "pro_node_flow", "pro_cutout_stage"], ["fullbleed"],
         words=["internet", "ఇంటర్నెట్", "network", "నెట్‌వర్క్", "నెట్వర్క్", "connected", "కనెక్ట్", "server", "సర్వర్"]),
    Beat("app_flow", "An app or service in use",
         ["pro_app_flow", "pro_studio_white", "pro_cutout_stage"], ["window", "cards"],
         words=[" app", "యాప్", "ఆర్డర్ చే", "delivery", "డెలివరీ", "download", "డౌన్‌లోడ్", "సెర్చ్ చే"]),
    Beat("question", "Open question / open loop",
         ["pro_mystery", "pro_marker_spotlight", "pro_cutout_stage", "pro_footage_story"], ["fullbleed"],
         strict=False, regex=r"\?"),
    Beat("reveal", "Twist / reveal / 'but actually'",
         ["pro_popout", "pro_cutout_stage", "pro_split_reveal", "pro_text_match_cut", "pro_keynote_glow", "pro_footage_story"],
         ["popout", "fullbleed"],
         words=["ట్విస్ట్", "twist", "అసలు", "నిజానికి", "actually", "షాక్", "shock", "ఊహించని", "కానీ", " but "]),
    Beat("list", "Several examples / a list",
         ["pro_montage", "pro_cards", "pro_grid_pick", "pro_archive_collage"], ["montage", "cards"],
         words=["మొదటిది", "రెండోది", "మూడోది", "first,", "second,", "ఉదాహరణ", "for example"]),
    Beat("story", "Narration of real events (default)",
         ["pro_footage_story", "pro_cutout_stage", "pro_fullbleed", "pro_broll", "pro_window", "pro_popout", "pro_cards",
          "pro_zoom_through", "cinematic_board", "kaz_photo", "kaz_cutout", "kaz_article"],
         ["fullbleed", "window", "popout", "cards"], strict=False),
]
MV_STYLE = {s.mv: s.id for s in CATALOGUE.values() if s.mv}
for _b in BEATS:  # what make_video builds for a beat is always an accepted fallback of that beat
    _b.styles += [MV_STYLE[k] for k in _b.mv if MV_STYLE[k] not in _b.styles]
BEAT_BY_ID = {b.id: b for b in BEATS}

MAP_STYLES = {"pro_map", "pro_atlas_zoom", "pro_vox_flagmap", "cinematic_map"}
HOOK_NUMBER = ["pro_cutout_stage", "pro_stat_slam", "pro_stat_card", "pro_number_stack", "pro_cold_open", "pro_hook"]
HOOK_ANY = [s.id for s in CATALOGUE.values() if s.hook]

# make_video data each style needs from the plan (or the line) before it can be picked automatically
MV_NEEDS = {"versus": "2 media", "slider": "2 media", "montage": "3 media", "stat": "stat.value", "ticker": "ticker.to",
            "map": "map", "rank": "rank", "payment": "amount", "mystery": "a later sameAs payoff"}


def _has(w: str, low: str) -> bool:
    if w.strip().isascii() and w.strip().isalnum():  # English word: whole word only ("uk" is not in "duke")
        return re.search(r"(?<![a-z0-9])" + re.escape(w.strip()) + r"(?![a-z0-9])", low) is not None
    if w.startswith("~"):  # Telugu suffix that sticks to the word before it ("శాటిలైట్లకంటే")
        return w[1:] in low
    # Telugu word: must start a word ("టాప్" is not in "ల్యాప్‌టాప్"); endings like "అమెరికాలో" still match
    return re.search(r"(?<![\u0C00-\u0C7F\u200c\u200d])" + re.escape(w), low) is not None


def _hit(beat: Beat, low: str) -> list[str]:
    hits = [w.strip() for w in beat.words if _has(w, low)]
    m = re.search(beat.regex, low, re.I) if beat.regex else None
    if m:
        hits.append(f"'{m.group(0).strip()}'")
    return hits


def _repeated(low: str) -> str:
    toks = [t for t in re.findall(r"[\wఀ-౿]+", low) if len(t) >= 2]
    for t in set(toks):
        if toks.count(t) >= 3 and t not in ("ఒక", "ఈ", "ఆ", "the", "and", "a", "is", "కూడా", "అని"):
            return t
    return ""


@dataclass
class Classified:
    beat: str
    signals: list[str]
    also: list[str]
    hook: bool
    styles: list[str]
    mv: list[str]


def classify(line: str, index: int = 1, n: int = 3, seen_places: set[str] | None = None) -> Classified:
    """Beat of one spoken line. index/n = its position (0 = hook, n-1 = ending).
    seen_places = places already shown on a map earlier in the video: naming them again is not a new place beat."""
    low = " " + re.sub(r"\s+", " ", line.lower()) + " "
    matches: list[tuple[str, list[str]]] = []
    for b in BEATS:
        if b.id == "story":
            continue
        if b.id == "cta" and index < max(1, n - 2):
            continue  # endings only
        if b.id == "cta" and index == n - 1 and "?" in low:
            matches.append(("cta", ["last line asks"]))
            continue
        if b.id == "repeated_word":
            rep = _repeated(low)
            hits = _hit(b, low) + ([f"x3 '{rep}'"] if rep else [])
        else:
            hits = _hit(b, low)
        if b.id == "place" and hits and seen_places is not None:
            new = [p[0] for p in places_in(line) if p[0] not in seen_places]
            hits = new + [h for h in hits if h in DISTANCE]
        if b.id == "number" and len(re.findall(r"\d+(?:[.,]\d+)?|" + NUM_RE[5:], low)) >= 2:
            hits.append("2+ numbers")
        if hits:
            matches.append((b.id, hits))
    # a money / speed / growth line is also a number line; keep the specific one first (BEATS order)
    beat, signals = matches[0] if matches else ("story", [])
    also = [m[0] for m in matches[1:]]
    b = BEAT_BY_ID[beat]
    styles, mv = list(b.styles), list(b.mv)
    if beat == "number" and "2+ numbers" in signals:
        styles = ["pro_number_stack", "pro_vox_isotype"] + [s for s in styles if s not in ("pro_number_stack", "pro_vox_isotype")]
    hook = index == 0
    if hook:
        first = HOOK_NUMBER if (beat in ("number", "money", "rank", "growth") or "number" in also) else []
        own_hook = b.strict and CATALOGUE[b.styles[0]].hook  # e.g. a supercut or AI-chat opening keeps its style
        lead = first or ([] if own_hook else ["pro_cutout_stage", "pro_cold_open", "pro_footage_story"])
        styles = [s for s in dict.fromkeys(lead + styles + ["pro_hook"])
                  if CATALOGUE.get(s) and CATALOGUE[s].hook]
        mv = [m for m in dict.fromkeys((["stat"] if first else []) + mv + ["popout", "fullbleed"])
              if m in ("stat", "popout", "fullbleed", "montage", "window")]
    return Classified(beat, signals, also, hook, styles, mv)


# ---------------------------------------------------------------------------------------------
# 3. make_video.py: enforce the best buildable style per scene
# ---------------------------------------------------------------------------------------------


def _norm(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^\wఀ-౿ ]+", " ", s.lower())).strip()


def scene_lines(script: str, scenes: list[dict[str, Any]]) -> list[str]:
    """The spoken text of each plan scene: from its anchorText to the next scene's."""
    flat = re.sub(r"\s+", " ", script)
    nf = _norm(flat)
    starts = []
    pos = 0
    for sc in scenes:
        a = _norm(str(sc.get("anchorText", "")))
        k = nf.find(a, pos) if a else -1
        starts.append(k if k >= 0 else None)
        if k >= 0:
            pos = k + 1
    out = []
    for i, k in enumerate(starts):
        if k is None:
            out.append(str(scenes[i].get("anchorText", "")))
            continue
        nxt = next((s for s in starts[i + 1:] if s is not None), len(nf))
        out.append(nf[k:nxt])
    return out


def _number_in(line: str) -> float | None:
    m = re.search(r"(\d+(?:[.,]\d+)?)", line)
    if not m:
        return None
    try:
        return float(m.group(1).replace(",", ""))
    except ValueError:
        return None


def _feasible(mv: str, sc: dict[str, Any], line: str, later_same: set[int], idx: int) -> bool:
    media = [m for m in (sc.get("media") or []) if isinstance(m, dict)]
    if mv in ("versus", "slider"):
        return len(media) >= 2
    if mv == "montage":
        return len(media) >= 3
    if mv == "stat":
        st = sc.get("stat") or {}
        return isinstance(st, dict) and st.get("value") not in (None, "") or _number_in(line) is not None
    if mv == "ticker":
        tk = sc.get("ticker") or {}
        return isinstance(tk, dict) and bool(tk.get("to"))
    if mv == "map":
        return isinstance(sc.get("map"), dict) and bool(sc["map"])
    if mv == "rank":
        return bool(sc.get("rank"))
    if mv == "payment":
        return bool(sc.get("amount"))
    if mv == "mystery":
        return (idx + 1) in later_same
    if mv in ("popout", "fullbleed", "window", "cards", "typed"):
        return bool(media) or bool(sc.get("sameAs"))
    return True  # phone, share


def pick_make_video_styles(script: str, plan: dict[str, Any], pinned: set[int] | None = None) -> list[dict[str, Any]]:
    """Sets every plan scene's "style" to the best one for its beat that make_video can build.

    Order of preference: the best style of each beat the line matches (most specific beat first), then
    their fallbacks. A line with no beat (plain story) keeps the planner's style. Place lines get their
    map data filled in from the gazetteer when the planner left it out.
    pinned = 0-based scene indexes whose style Ramakanth set by hand (media list edit.style); kept.
    Returns one report row per scene (written to videos/<name>/style_map.json).
    """
    scenes = [s for s in (plan.get("scenes") or []) if isinstance(s, dict)]
    lines = scene_lines(script, scenes)
    later_same = {int(s["sameAs"]) for s in scenes if str(s.get("sameAs", "")).isdigit()}
    report: list[dict[str, Any]] = []
    run: list[str] = []
    seen: set[str] = set()
    n = len(scenes)
    for i, (sc, line) in enumerate(zip(scenes, lines)):
        c = classify(line, i, n, seen)
        planned = str(sc.get("style", "fullbleed")).lower()
        row: dict[str, Any] = {"scene": i + 1, "line": line[:90], "beat": c.beat, "also": c.also, "signals": c.signals[:4],
                               "best": c.styles[0] if c.styles else "", "planned": planned}
        beats = [c.beat] + c.also
        if "place" in beats and not (isinstance(sc.get("map"), dict) and sc["map"]) and places_in(line):
            sc["_autoMap"] = map_props(line)  # used only if the map wins
        if pinned and i in pinned:
            row.update(chosen=planned, why="pinned by hand (media list)")
            chosen = planned
        else:
            def ok(m: str) -> bool:
                if m == "map" and sc.get("_autoMap"):
                    return True
                return _feasible(m, sc, line, later_same, i)
            ranked: list[str] = []
            for bid in beats:  # every matched beat's best first ...
                mv = c.mv if bid == c.beat else BEAT_BY_ID[bid].mv
                if mv:
                    ranked.append(mv[0])
            for bid in beats:  # ... then their fallbacks
                ranked += c.mv if bid == c.beat else BEAT_BY_ID[bid].mv
            options = [m for m in dict.fromkeys(ranked) if ok(m)]
            missing = [f"{m} needs {MV_NEEDS[m]}" for m in dict.fromkeys(ranked) if not ok(m) and m in MV_NEEDS]
            if run.count("popout") >= 2:  # make_video keeps pop-outs for the 2 strongest moments
                options = [m for m in options if m != "popout"]
            if len(run) >= 3 and len(set(run[-3:])) == 1:  # never the same style 4 times in a row
                options = [m for m in options if m != run[-1]] or options
            if c.beat == "story" and not c.hook or (planned == "mystery" and (i + 1) in later_same):
                chosen, why = planned, "no beat: planner's choice kept"
                if planned == "mystery":
                    why = "open loop with a payoff later"
            elif options:
                chosen, why = options[0], "best for the beat" if options[0] == ranked[0] else "best buildable"
            else:
                chosen, why = "fullbleed", "nothing better buildable"
            if chosen == "map" and sc.get("_autoMap"):
                sc["map"] = sc["_autoMap"]
                why += " (map data from the gazetteer)"
            if chosen == "stat" and not (isinstance(sc.get("stat"), dict) and sc["stat"].get("value") not in (None, "")):
                sc["stat"] = {"value": _number_in(line), "prefix": "", "suffix": "", "label": str(sc.get("label", ""))}
            row.update(chosen=chosen, why=why, missing=missing)
            sc["style"] = chosen
        sc.pop("_autoMap", None)
        if chosen == "map":
            seen.update(p[0] for p in places_in(line))
            for o in (sc.get("map") or {}).get("outlines", []) if isinstance(sc.get("map"), dict) else []:
                if isinstance(o, dict) and o.get("name"):
                    seen.add(str(o["name"]))
        sc["_beat"] = c.beat
        run.append(chosen)
        report.append(row)
    return report


# ---------------------------------------------------------------------------------------------
# 4. Final gate: check any build's shot list
# ---------------------------------------------------------------------------------------------


def shot_findings(shots: list[dict[str, Any]], long_form: bool = False) -> list[Finding]:
    """shots = [{"id", "line", "style", "durationSec"?}] in order. See docs/STYLE_MAP.md."""
    F: list[Finding] = []
    if not shots:
        return [err("style_map", "shots missing: list every shot as {id, line, style} in delivery.json "
                                 "(see docs/STYLE_MAP.md) so the best style per line can be checked")]
    n = len(shots)
    no_photo_run = 0
    no_photo = 0
    seen: set[str] = set()
    for i, sh in enumerate(shots):
        sid, style, line = str(sh.get("id", i + 1)), str(sh.get("style", "")), str(sh.get("line", ""))
        st = CATALOGUE.get(style)
        c = classify(line, i, n, seen)
        if style in MAP_STYLES:
            seen.update(p[0] for p in places_in(line))
        if sh.get("pinned") or sh.get("continues"):  # hand-picked, or the 2nd picture of a long shot: reported, not blocked
            if sh.get("continues") and st is not None:
                if not st.photo:
                    no_photo += 1
                continue  # chosen by hand in a media list (make_video); reported, not blocked
            if st is None or style not in c.styles + [x for bid in c.also for x in BEAT_BY_ID[bid].styles]:
                F.append(warn("style_map", f"{sid}: pinned style {style} ({sh['pinned']}); best for this {c.beat} line: {c.styles[0]}"))
            if st is not None and not st.photo:
                no_photo += 1
            continue
        if st is None:
            F.append(err("style_map", f"{sid}: style '{style}' is not in the style map (scripts/style_map.py CATALOGUE). "
                                      f"Best for this {c.beat} line: {c.styles[0]}"))
            continue
        if i == 0 and not long_form and not st.hook:
            F.append(err("style_map", f"{sid}: '{style}' cannot open a Short (frame 1 must be a bright, complete hook). "
                                      f"Use {', '.join(c.styles[:3])}"))
        b = BEAT_BY_ID[c.beat]
        allowed = list(c.styles) + [x for bid in c.also for x in BEAT_BY_ID[bid].styles]  # a line can do two things
        if style not in allowed:
            why = f" ({', '.join(c.signals[:3])})" if c.signals else ""
            msg = (f"{sid}: '{line[:50]}' is a {c.beat} line{why}; best style {c.styles[0]}, "
                   f"fallbacks {', '.join(c.styles[1:4])}; got {style}")
            if b.strict or i == 0:
                F.append(err("style_map", msg))
            elif st.photo:  # plain story line: any photo / cut-out style is fine
                F.append(info("style_map", f"{sid}: story line uses {style} (best {c.styles[0]})"))
            else:
                F.append(warn("style_map", msg))
        elif style != c.styles[0]:
            F.append(info("style_map", f"{sid}: {c.beat} line uses fallback {style} (best {c.styles[0]})"))
        if not st.photo:
            no_photo += 1
            no_photo_run += 1
            if no_photo_run >= 2:
                F.append(err("style_map", f"{sid}: two illustrated / text styles in a row; every other shot needs real "
                                          f"photos or cut-outs (channel rule)"))
            dur = sh.get("durationSec")
            if st.max_sec and isinstance(dur, (int, float)) and dur > st.max_sec:
                F.append(err("style_map", f"{sid}: {style} is text-only punctuation, max {st.max_sec} s (got {dur} s)"))
        else:
            no_photo_run = 0
    if not long_form and n >= 5 and no_photo / n > 0.2:
        F.append(err("style_map", f"{no_photo}/{n} shots use illustrated / text styles; at most 20 % may "
                                  f"(>= 80 % real photos, footage or cut-outs)"))
    return F


# ---------------------------------------------------------------------------------------------
# 5. Docs + CLI
# ---------------------------------------------------------------------------------------------


def markdown_tables() -> str:
    rows = ["| Beat | How it is spotted | Best style | Fallbacks (in order) | make_video picks | Strict |",
            "|---|---|---|---|---|---|"]
    for b in BEATS:
        spot = ", ".join(w.strip() for w in b.words[:6]) + (" + regex" if b.regex else "")
        rows.append(f"| `{b.id}` | {b.label}. {spot or 'anything else'} | `{b.styles[0]}` | "
                    f"{', '.join(f'`{s}`' for s in b.styles[1:])} | {', '.join(b.mv)} | {'yes' if b.strict else 'warn'} |")
    cat = ["| Style | Look | Code / skill | Real photos | Can open | make_video key |", "|---|---|---|---|---|---|"]
    for s in CATALOGUE.values():
        cat.append(f"| `{s.id}` | {s.looks} | {s.where} | {'yes' if s.photo else 'no (<=20 %)'} | "
                   f"{'yes' if s.hook else ''} | {s.mv or ''} |")
    return "\n".join(rows) + "\n\n" + "\n".join(cat) + "\n"


def write_doc(path: Path) -> None:
    """Refreshes the two tables in docs/STYLE_MAP.md from the code (CI checks they match)."""
    beat, cat = markdown_tables().split("\n\n", 1)
    doc = path.read_text(encoding="utf-8")
    doc = re.sub(r"(<!-- beat-table[^>]*-->\n).*?(<!-- /beat-table -->)", lambda m: m.group(1) + beat + "\n" + m.group(2), doc, flags=re.S)
    doc = re.sub(r"(<!-- style-table -->\n).*?(<!-- /style-table -->)", lambda m: m.group(1) + cat + m.group(2), doc, flags=re.S)
    path.write_text(doc, encoding="utf-8")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--script", help="text file: prints beat + best style per line (one line per sentence)")
    ap.add_argument("--shots", help="shots.json ([{id, line, style}]) to check like the final gate does")
    ap.add_argument("--catalogue", action="store_true", help="print the markdown tables")
    ap.add_argument("--long", action="store_true")
    ap.add_argument("--write-doc", action="store_true", help="refresh the tables in docs/STYLE_MAP.md")
    a = ap.parse_args()
    if a.write_doc:
        write_doc(Path(__file__).resolve().parent.parent / "docs" / "STYLE_MAP.md")
        return 0
    if a.catalogue:
        print(markdown_tables())
        return 0
    if a.script:
        text = Path(a.script).read_text(encoding="utf-8-sig")
        lines = [s.strip() for s in re.split(r"(?<=[.!?।])\s+|\n+", text) if s.strip()]
        for i, ln in enumerate(lines):
            c = classify(ln, i, len(lines))
            print(f"{i + 1:>2}. [{c.beat:<13}] best {c.styles[0]:<20} then {', '.join(c.styles[1:3]):<40} | {ln[:60]}")
        return 0
    if a.shots:
        shots = json.loads(Path(a.shots).read_text(encoding="utf-8"))
        F = shot_findings(shots.get("shots", shots) if isinstance(shots, dict) else shots, long_form=a.long)
        for f in F:
            print(f)
        return 1 if any(f.level == "ERROR" for f in F) else 0
    ap.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

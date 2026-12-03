"""
Parameterized, zero-LaTeX Manim Community scenes for Cloud Video Studio.

Every scene reads JSON props from the SCENE_PROPS environment variable and
optionally targets SCENE_DURATION seconds so clips match storyboard.json cleanly.
"""

from __future__ import annotations

import json
import os
from typing import Any

from manim import (
    BLUE_C,
    DOWN,
    GOLD_C,
    GREY_B,
    LEFT,
    ORIGIN,
    RIGHT,
    UP,
    WHITE,
    Arrow,
    Circle,
    Create,
    FadeIn,
    GrowFromEdge,
    Line,
    Rectangle,
    RoundedRectangle,
    Scene,
    Text,
    VGroup,
    Write,
    config,
)


def load_scene_props() -> dict[str, Any]:
    raw = os.environ.get("SCENE_PROPS", "{}")
    try:
        data = json.loads(raw)
        return data if isinstance(data, dict) else {}
    except json.JSONDecodeError:
        return {}


def target_duration(props: dict[str, Any], default: float = 5.0) -> float:
    raw = os.environ.get("SCENE_DURATION")
    if raw:
        try:
            val = float(raw)
            if val > 0:
                return val
        except ValueError:
            pass
    val = props.get("durationSec", default)
    try:
        return max(1.0, float(val))
    except (TypeError, ValueError):
        return default


def scene_font(props: dict[str, Any]) -> str:
    return str(props.get("font", "Noto Sans Telugu"))


def pad_to_duration(scene: Scene, start_time: float, total_sec: float) -> None:
    elapsed = scene.renderer.time - start_time
    remaining = total_sec - elapsed
    if remaining > 0.05:
        scene.wait(remaining)


class DataBarChartScene(Scene):
    """Animated comparison bar chart with bold titles and accent highlight."""

    def construct(self) -> None:
        start_t = self.renderer.time
        props = load_scene_props()
        total = target_duration(props, 5.0)

        bg_color = str(props.get("background", "#0B0E14"))
        accent = str(props.get("accent", "#FACC15"))
        secondary = str(props.get("secondary", "#38BDF8"))
        self.camera.background_color = bg_color

        title_text = str(props.get("title", "Parallel Render Speedup"))
        subtitle_text = str(props.get("subtitle", "Wall-clock seconds per 12-scene episode"))
        items = props.get(
            "items",
            [
                {"label": "Laptop (8GB)", "value": 920},
                {"label": "1 Runner", "value": 480},
                {"label": "Matrix (12x)", "value": 58},
            ],
        )
        suffix = str(props.get("suffix", "s"))

        title = Text(title_text, font_size=40, weight="BOLD", color=WHITE).to_edge(UP, buff=0.65)
        subtitle = Text(subtitle_text, font_size=22, color=GREY_B).next_to(title, DOWN, buff=0.2)
        self.play(Write(title, run_time=0.8), FadeIn(subtitle, shift=UP * 0.2, run_time=0.6))

        max_val = max((float(item.get("value", 1)) for item in items), default=1.0) or 1.0
        max_bar_height = 3.4
        bar_width = min(1.3, 7.5 / max(1, len(items)))
        spacing = bar_width + 0.75

        bars_group = VGroup()
        animations = []
        base_y = -2.2
        start_x = -((len(items) - 1) * spacing) / 2.0

        for idx, item in enumerate(items):
            val = max(0.01, float(item.get("value", 0)))
            h = max(0.25, (val / max_val) * max_bar_height)
            x = start_x + idx * spacing
            color = accent if idx == len(items) - 1 else secondary

            bar = Rectangle(
                width=bar_width,
                height=h,
                fill_color=color,
                fill_opacity=0.92,
                stroke_color=WHITE,
                stroke_width=1.5,
            )
            bar.move_to([x, base_y + h / 2.0, 0])

            label = Text(str(item.get("label", f"Item {idx + 1}")), font_size=20, color=WHITE)
            label.next_to(bar, DOWN, buff=0.25)

            val_str = f"{int(val) if val.is_integer() else round(val, 1)}{suffix}"
            val_label = Text(val_str, font_size=24, weight="BOLD", color=color)
            val_label.next_to(bar, UP, buff=0.2)

            bars_group.add(VGroup(bar, label, val_label))
            animations.append(GrowFromEdge(bar, DOWN))
            animations.append(FadeIn(label, shift=UP * 0.1))
            animations.append(FadeIn(val_label, shift=UP * 0.15))

        baseline = Line(
            start=[start_x - bar_width, base_y, 0],
            end=[start_x + (len(items) - 1) * spacing + bar_width, base_y, 0],
            color=GREY_B,
            stroke_width=2,
        )
        self.play(Create(baseline, run_time=0.4))
        self.play(*animations, run_time=min(1.6, max(0.8, total * 0.35)))
        pad_to_duration(self, start_t, total)


class NetworkFlowScene(Scene):
    """Animated node-and-arrow architecture diagram (e.g., Storyboard -> Parallel Runners -> Final MP4)."""

    def construct(self) -> None:
        start_t = self.renderer.time
        props = load_scene_props()
        total = target_duration(props, 5.0)

        self.camera.background_color = str(props.get("background", "#0B0E14"))
        accent = str(props.get("accent", "#FACC15"))
        secondary = str(props.get("secondary", "#38BDF8"))

        font = scene_font(props)
        title = Text(
            str(props.get("title", "Clip-Level Parallel Pipeline")),
            font=font,
            font_size=36,
            weight="BOLD",
            color=WHITE,
        ).to_edge(UP, buff=0.65)
        self.play(FadeIn(title, shift=DOWN * 0.2, run_time=0.6))

        steps = props.get(
            "nodes",
            ["storyboard.json", "Plan + Hash Cache", "Parallel Matrix", "FFmpeg Stitcher"],
        )

        # Adapt layout cleanly if rendered in vertical 9:16 vs landscape 16:9
        is_vertical = config.pixel_height > config.pixel_width
        boxes = VGroup()
        for idx, text in enumerate(steps):
            is_last = idx == len(steps) - 1
            box = RoundedRectangle(
                corner_radius=0.18,
                width=4.6 if is_vertical else 2.8,
                height=1.15 if is_vertical else 1.25,
                fill_color="#151B26",
                fill_opacity=0.95,
                stroke_color=accent if is_last else secondary,
                stroke_width=3,
            )
            label = Text(str(text), font=font, font_size=22 if is_vertical else 20, weight="BOLD", color=WHITE)
            label.scale_to_fit_width(min(label.width, box.width - 0.35))
            label.move_to(box.get_center())
            boxes.add(VGroup(box, label))

        if is_vertical:
            boxes.arrange(DOWN, buff=0.75).move_to(ORIGIN + DOWN * 0.3)
        else:
            boxes.arrange(RIGHT, buff=0.65).move_to(ORIGIN + DOWN * 0.2)

        for idx, item in enumerate(boxes):
            self.play(FadeIn(item, scale=0.92, run_time=0.45))
            if idx < len(boxes) - 1:
                next_item = boxes[idx + 1]
                arrow = Arrow(
                    start=item.get_bottom() if is_vertical else item.get_right(),
                    end=next_item.get_top() if is_vertical else next_item.get_left(),
                    buff=0.12,
                    color=GOLD_C,
                    stroke_width=4,
                    max_tip_length_to_length_ratio=0.25,
                )
                self.play(Create(arrow, run_time=0.3))

        pad_to_duration(self, start_t, total)


class TimelineRevealScene(Scene):
    """Horizontal chronological milestone timeline for history & documentary explainers."""

    def construct(self) -> None:
        start_t = self.renderer.time
        props = load_scene_props()
        total = target_duration(props, 5.5)

        self.camera.background_color = str(props.get("background", "#0B0E14"))
        accent = str(props.get("accent", "#FACC15"))

        title = Text(
            str(props.get("title", "Historical Timeline")),
            font_size=38,
            weight="BOLD",
            color=WHITE,
        ).to_edge(UP, buff=0.65)
        self.play(Write(title, run_time=0.7))

        milestones = props.get(
            "milestones",
            [
                {"year": "321 BCE", "label": "Empire Founded"},
                {"year": "305 BCE", "label": "Western Expansion"},
                {"year": "261 BCE", "label": "Peak Territory"},
            ],
        )

        track = Line(LEFT * 5.2, RIGHT * 5.2, color=BLUE_C, stroke_width=5)
        self.play(Create(track, run_time=0.6))

        count = max(1, len(milestones))
        for idx, ms in enumerate(milestones):
            t = 0.5 if count == 1 else idx / (count - 1)
            x = -4.6 + t * 9.2
            dot = Circle(radius=0.18, color=accent, fill_color=accent, fill_opacity=1.0).move_to([x, 0, 0])
            year = Text(str(ms.get("year", "")), font_size=26, weight="BOLD", color=accent)
            year.next_to(dot, UP, buff=0.35)
            desc = Text(str(ms.get("label", "")), font_size=22, color=WHITE)
            desc.next_to(dot, DOWN, buff=0.35)
            self.play(FadeIn(dot, scale=0.4), FadeIn(year, shift=UP * 0.15), FadeIn(desc, shift=DOWN * 0.15), run_time=0.55)

        pad_to_duration(self, start_t, total)


class KeyTakeawayScene(Scene):
    """Animated numbered bullets for summary or explainer beats."""

    def construct(self) -> None:
        start_t = self.renderer.time
        props = load_scene_props()
        total = target_duration(props, 5.0)

        self.camera.background_color = str(props.get("background", "#0B0E14"))
        accent = str(props.get("accent", "#FACC15"))

        title = Text(
            str(props.get("title", "Key Takeaways")),
            font_size=40,
            weight="BOLD",
            color=accent,
        ).to_edge(UP, buff=0.7)
        self.play(FadeIn(title, shift=DOWN * 0.2, run_time=0.5))

        points = props.get("points", ["Zero laptop rendering", "Parallel cloud clips", "Auto-mastered audio"])
        rows = VGroup()
        for idx, pt in enumerate(points):
            badge = Text(f"0{idx + 1}", font_size=28, weight="BOLD", color=accent)
            text = Text(str(pt), font_size=28, color=WHITE)
            row = VGroup(badge, text).arrange(RIGHT, buff=0.4)
            rows.add(row)

        rows.arrange(DOWN, aligned_edge=LEFT, buff=0.55).move_to(ORIGIN + DOWN * 0.2)
        for row in rows:
            self.play(FadeIn(row, shift=RIGHT * 0.35, run_time=0.5))

        pad_to_duration(self, start_t, total)

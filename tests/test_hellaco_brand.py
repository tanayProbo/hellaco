"""Tests for the Hellaco brand theme helpers (pure, no Textual runtime needed)."""

from __future__ import annotations

from hellaco.tui import theme
from hellaco.tui.art import ouroboros


def test_hellaco_eye_known_states() -> None:
    for state in ("idle", "thinking", "working", "success", "error"):
        glyph, color = theme.hellaco_eye(state)
        assert glyph
        assert color.startswith("#")


def test_hellaco_eye_unknown_falls_back_to_idle() -> None:
    assert theme.hellaco_eye("nonsense") == theme.HELLACO_STATE_EYES["idle"]
    assert theme.hellaco_eye(None) == theme.HELLACO_STATE_EYES["idle"]


def test_hellaco_state_for_event_mapping() -> None:
    assert theme.hellaco_state_for_event("tool.call.started") == "working"
    assert theme.hellaco_state_for_event("session.chat.started") == "thinking"
    assert theme.hellaco_state_for_event("session.chat.completed") == "success"
    assert theme.hellaco_state_for_event("boot.complete") == "idle"
    assert theme.hellaco_state_for_event("boot.failed") == "error"


def test_hellaco_state_for_event_tool_completed_branches() -> None:
    assert theme.hellaco_state_for_event("tool.call.completed", is_error=False) == "thinking"
    assert theme.hellaco_state_for_event("tool.call.completed", is_error=True) == "error"


def test_hellaco_state_for_event_unknown_is_none() -> None:
    assert theme.hellaco_state_for_event("usage.updated") is None
    assert theme.hellaco_state_for_event("text.stream.delta") is None


def test_loyal_loop_art_carries_brand_colors() -> None:
    art = ouroboros()
    styles = {str(span.style) for span in art.spans}
    assert theme.HELLACO_BODY in styles  # loop body — torii red
    assert theme.HELLACO_BODY_BRIGHT in styles  # crossing-point bright red
    assert theme.HELLACO_EYE_CREAM in styles  # cream glint inside each lobe
    assert theme.HELLACO_TONGUE in styles  # amber rim accent
    assert "\n" in art.plain  # multi-line block


def test_hellaco_eye_frames_define_active_states() -> None:
    assert set(theme.HELLACO_EYE_FRAMES) == {"thinking", "working"}
    for frames in theme.HELLACO_EYE_FRAMES.values():
        assert len(frames) >= 2

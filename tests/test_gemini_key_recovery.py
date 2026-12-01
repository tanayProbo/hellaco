"""Regression tests for malformed credentials and quickstart retry."""

from io import StringIO
from pathlib import Path
from types import SimpleNamespace

import httpx
from rich.console import Console

from hellaco.cli import wizard
from hellaco.core.onboarding import ProviderProbeResult, probe_provider_connection
from hellaco.core.paths import HellacoPaths


def test_non_ascii_saved_key_is_reported_without_network_or_secret(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    secret = "\u00e0synthetic-secret"
    monkeypatch.setattr(
        "hellaco.core.secret_store.create_default_secret_store",
        lambda **_kwargs: SimpleNamespace(get=lambda _name: secret),
    )
    def no_request(_request):
        raise AssertionError("malformed key must not be sent")
    result = probe_provider_connection(kind="gemini", transport=httpx.MockTransport(no_request))
    assert not result.ok
    assert "ASCII" in result.message
    assert secret not in result.message
    assert "re-enter" in result.message.lower() or "paste" in result.message.lower()


def test_retry_replaces_existing_key(tmp_path: Path, monkeypatch):
    paths = HellacoPaths(config_dir=tmp_path / "config", data_dir=tmp_path / "data",
                       cache_dir=tmp_path / "cache", state_dir=tmp_path / "state")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    saved = {"GEMINI_API_KEY": "\u00e0synthetic-secret"}
    monkeypatch.setattr(
        "hellaco.core.secret_store.create_default_secret_store",
        lambda **_kwargs: SimpleNamespace(get=lambda name: saved.get(name),
                                        set=lambda name, value: saved.__setitem__(name, value)),
    )
    prompts = iter(["3", "1", "synthetic-new-key", "1", "", ""])
    monkeypatch.setattr(wizard.Prompt, "ask", lambda *_args, **_kwargs: next(prompts))
    probes = []
    def fake_probe(**kwargs):
        probes.append(kwargs)
        return ProviderProbeResult(ok=len(probes) > 1, message="test result")
    result = wizard.run_guided_setup(console=Console(file=StringIO(), width=100), paths=paths,
                                     probe_fn=fake_probe, interactive_arrows=False)
    assert result.verified
    assert probes[1]["api_key"] == "synthetic-new-key"
    assert saved["GEMINI_API_KEY"] == "synthetic-new-key"
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)

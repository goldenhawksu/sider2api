"""以2026-12-26上游直连实测清单验证各入口的模型目录与转发。"""
import json
import re
from pathlib import Path

import pytest
import requests

from test_deno_pro_mock_regression import _launch_stack, _post
from test_deno_pro_reliability import _request

ROOT = Path(__file__).resolve().parents[1]
EXPECTED = json.loads((ROOT / "test/fixtures/sider_models_20261226.json").read_text(encoding="utf-8"))
REJECTED = ["gpt-5-think", "gpt-3.5", "gemini-2.0-pro", "gemini-1.5-pro", "llama-3.3-70b", "llama-3", "claude-opus-4.5", "claude-opus-4.5-think", "claude-instant", "claude2", "claude-3-sonnet", "gemini-pro", "deepseek-v4-flash-vision-exp"]

pytestmark = pytest.mark.smoke


@pytest.fixture(scope="module")
def catalog_stack():
    with _launch_stack() as stack:
        yield stack


@pytest.mark.parametrize("entrypoint", ["deno_pro.ts", "deno.ts", "deno/src/config/models.ts"])
def test_static_catalog_matches_verified_names(entrypoint):
    source = (ROOT / entrypoint).read_text(encoding="utf-8")
    if entrypoint.endswith("config/models.ts"):
        block = re.search(r"export const SUPPORTED_MODELS:[\s\S]*?;", source).group()
        ids = re.findall(r"['\"](claude[^'\"]+|gpt[^'\"]+|o[134][^'\"]*|gemini[^'\"]+|deepseek[^'\"]+|grok[^'\"]+|glm[^'\"]+|qwen[^'\"]+|kimi[^'\"]+|llama[^'\"]+|sider)['\"]", block)
        assert len(ids) == len(set(ids)) == len(EXPECTED)
        assert set(ids) == set(EXPECTED)
    else:
        block = re.search(r"const MODEL_MAPPING[^=]*=\s*\{([\s\S]*?)\n\};", source).group(1)
        pairs = re.findall(r'"([^"]+)"\s*:\s*"([^"]+)"', block)
        assert len(pairs) == len(dict(pairs)) == len(EXPECTED)
        assert dict(pairs) == {name: name for name in EXPECTED}


def test_discovery_matches_verified_catalog(catalog_stack):
    response = requests.get(catalog_stack["base_url"] + "/v1/models", timeout=5)
    assert response.status_code == 200
    models = response.json()["data"]
    assert len(models) == len(EXPECTED)
    assert {item["id"] for item in models} == set(EXPECTED)


@pytest.mark.parametrize("model", EXPECTED)
def test_every_model_forwards_its_verified_name(catalog_stack, model):
    response = _post(catalog_stack["base_url"], "/v1/chat/completions", {
        "model": model, "messages": [{"role": "user", "content": "MOCK_CATALOG_CHECK"}],
    })
    assert response.status_code == 200, response.text
    assert catalog_stack["state"].snapshot()[-1]["model"] == model


@pytest.mark.parametrize("protocol", ["openai", "responses", "anthropic", "gemini"])
@pytest.mark.parametrize("model", REJECTED)
def test_rejected_names_do_not_reach_upstream(catalog_stack, protocol, model):
    before = len(catalog_stack["state"].snapshot())
    path, body = _request(protocol, model=model)
    response = _post(catalog_stack["base_url"], path, body)
    assert response.status_code == 404, response.text
    assert len(catalog_stack["state"].snapshot()) == before

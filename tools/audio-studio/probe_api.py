"""Probe available Gemini / Vertex AI Express audio models using .env.local."""

from __future__ import annotations

import base64
from pathlib import Path
from typing import Any
from google import genai


ROOT_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = ROOT_DIR / ".env.local"


def load_api_key() -> str:
    if not ENV_FILE.exists():
        raise FileNotFoundError(f"Missing env file: {ENV_FILE}")
    for raw_line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        if k.strip() == "GEMINI_API_KEY":
            val = v.strip().strip('"').strip("'")
            if val:
                return val
    raise ValueError("GEMINI_API_KEY not found in .env.local")


def make_clients(api_key: str) -> list[tuple[str, genai.Client]]:
    configs: list[tuple[str, dict[str, Any]]] = [
        ("vertexai_v1beta", {"vertexai": True, "api_key": api_key, "http_options": {"api_version": "v1beta"}}),
        ("vertexai_default", {"vertexai": True, "api_key": api_key}),
        ("gemini_v1beta", {"api_key": api_key, "http_options": {"api_version": "v1beta"}}),
    ]
    clients: list[tuple[str, genai.Client]] = []
    for name, kwargs in configs:
        try:
            clients.append((name, genai.Client(**kwargs)))
        except Exception as exc:
            print(f"[CLIENT_INIT_FAIL] {name}: {type(exc).__name__}: {str(exc)[:180]}")
    return clients


def extract_generate_content_audio(resp: Any) -> tuple[str | None, int]:
    candidates = getattr(resp, "candidates", None) or []
    for cand in candidates:
        content = getattr(cand, "content", None)
        parts = getattr(content, "parts", None) or []
        for part in parts:
            inline = getattr(part, "inline_data", None)
            if inline and getattr(inline, "data", None):
                data = inline.data
                raw_len = len(data) if isinstance(data, (bytes, bytearray)) else len(base64.b64decode(data))
                return getattr(inline, "mime_type", None), raw_len
    return None, 0


def probe_tts(clients: list[tuple[str, genai.Client]]) -> tuple[bool, list[str]]:
    summary: list[str] = []
    any_ok = False

    for client_name, client in clients:
        for model in ("gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"):
            try:
                interaction = client.interactions.create(
                    model=model,
                    input=[
                        {
                            "type": "user_input",
                            "content": [
                                {
                                    "type": "text",
                                    "text": "测试",
                                    "annotations": [
                                        {
                                            "type": "speech_metadata",
                                            "style": "calm whisper, Mandarin Chinese",
                                        }
                                    ],
                                }
                            ],
                        }
                    ],
                    response_format={"type": "audio"},
                    generation_config={"speech_config": [{"voice": "Kore"}]},
                )
                audio = getattr(interaction, "output_audio", None)
                data = getattr(audio, "data", None)
                if data:
                    raw = base64.b64decode(data) if isinstance(data, str) else bytes(data)
                    mime = getattr(audio, "mime_type", "unknown")
                    msg = f"[TTS_OK] mode={client_name} api=interactions model={model} mime={mime} bytes={len(raw)}"
                    print(msg)
                    summary.append(msg)
                    any_ok = True
                else:
                    msg = f"[TTS_EMPTY] mode={client_name} api=interactions model={model}"
                    print(msg)
                    summary.append(msg)
            except Exception as exc:
                err = f"{type(exc).__name__}: {str(exc).replace(chr(10), ' ')[:240]}"
                msg = f"[TTS_FAIL] mode={client_name} api=interactions model={model} err={err}"
                print(msg)
                summary.append(msg)

        for model in ("gemini-2.5-flash-preview-tts", "gemini-2.5-pro-preview-tts"):
            try:
                resp = client.models.generate_content(
                    model=model,
                    contents="测试",
                    config={
                        "response_modalities": ["AUDIO"],
                        "speech_config": {
                            "voice_config": {
                                "prebuilt_voice_config": {"voice_name": "Kore"}
                            }
                        },
                    },
                )
                mime, byte_len = extract_generate_content_audio(resp)
                if byte_len > 0:
                    msg = f"[TTS_OK] mode={client_name} api=generate_content model={model} mime={mime} bytes={byte_len}"
                    print(msg)
                    summary.append(msg)
                    any_ok = True
                else:
                    msg = f"[TTS_EMPTY] mode={client_name} api=generate_content model={model}"
                    print(msg)
                    summary.append(msg)
            except Exception as exc:
                err = f"{type(exc).__name__}: {str(exc).replace(chr(10), ' ')[:240]}"
                msg = f"[TTS_FAIL] mode={client_name} api=generate_content model={model} err={err}"
                print(msg)
                summary.append(msg)

    return any_ok, summary


def probe_lyria(clients: list[tuple[str, genai.Client]]) -> tuple[bool, list[str]]:
    summary: list[str] = []
    any_ok = False
    prompt = "Sparse dark ambient architectural drone, instrumental only, no vocals, no drums"

    for client_name, client in clients:
        for model in ("lyria-3-clip-preview", "lyria-3.5", "lyria-002"):
            try:
                interaction = client.interactions.create(
                    model=model,
                    input=prompt,
                )
                audio = getattr(interaction, "output_audio", None)
                data = getattr(audio, "data", None)
                if data:
                    raw = base64.b64decode(data) if isinstance(data, str) else bytes(data)
                    mime = getattr(audio, "mime_type", "unknown")
                    msg = f"[LYRIA_OK] mode={client_name} api=interactions model={model} mime={mime} bytes={len(raw)}"
                    print(msg)
                    summary.append(msg)
                    any_ok = True
                else:
                    msg = f"[LYRIA_EMPTY] mode={client_name} api=interactions model={model}"
                    print(msg)
                    summary.append(msg)
            except Exception as exc:
                err = f"{type(exc).__name__}: {str(exc).replace(chr(10), ' ')[:240]}"
                msg = f"[LYRIA_FAIL] mode={client_name} api=interactions model={model} err={err}"
                print(msg)
                summary.append(msg)

    return any_ok, summary


def main() -> int:
    key = load_api_key()
    print(f"Loaded GEMINI_API_KEY prefix={key[:6]}... (len={len(key)})")
    clients = make_clients(key)
    tts_ok, _ = probe_tts(clients)
    lyria_ok, _ = probe_lyria(clients)
    print(f"PROBE_SUMMARY tts_ok={tts_ok} lyria_ok={lyria_ok}")
    return 0 if tts_ok else 2


if __name__ == "__main__":
    raise SystemExit(main())

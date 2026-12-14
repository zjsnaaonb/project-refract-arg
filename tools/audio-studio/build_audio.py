"""
Offline cinema-grade audio production studio for 《白汐折镜 / PROJECT REFRACT》.

Combines:
  1. Gemini 3.8 Flash TTS (gemini-3.8-flash-tts) -> Chinese horror voice recordings
  2. Lyria 3 Clip (lyria-3-clip-preview) -> 44.1 kHz stereo atmospheric soundscapes
  3. Python (numpy + scipy) & FFmpeg -> Physical-modeling jumpscares, room IR,
     diegetic PSTN / hydrophone / voice-memo filtering, and era-authentic Foley.

Usage:
  python tools/audio-studio/build_audio.py
  python tools/audio-studio/build_audio.py --only voices
  python tools/audio-studio/build_audio.py --only lyria,scares --force-api
"""

from __future__ import annotations

import argparse
import base64
import math
import shutil
import subprocess
import tempfile
import wave
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

import numpy as np
from google import genai
from scipy import signal


ROOT_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = ROOT_DIR / ".env.local"
RAW_DIR = Path(__file__).resolve().parent / "raw"

HUB_AUDIO = ROOT_DIR / "sites" / "hub-archive" / "public" / "audio"
ALPHA_AUDIO = ROOT_DIR / "sites" / "branch-alpha-bbs" / "public" / "audio"
BETA_AUDIO = ROOT_DIR / "sites" / "branch-beta-station" / "public" / "audio"
GAMMA_AUDIO = ROOT_DIR / "sites" / "branch-gamma-chronicle" / "public" / "audio"
DELTA_AUDIO = ROOT_DIR / "sites" / "branch-delta-blog" / "public" / "audio"
EPSILON_AUDIO = ROOT_DIR / "sites" / "branch-epsilon-cable" / "public" / "audio"
ZETA_AUDIO = ROOT_DIR / "sites" / "branch-zeta-auction" / "public" / "audio"

SR_HI = 44100
SR_LO = 24000
RNG = np.random.default_rng(404317)


def find_ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    candidate = Path(r"C:\Users\20244\AppData\Local\Programs\ffmpeg\bin\ffmpeg.exe")
    if candidate.exists():
        return str(candidate)
    raise FileNotFoundError("ffmpeg executable not found")


FFMPEG = find_ffmpeg()


def load_api_key() -> str:
    if not ENV_FILE.exists():
        raise FileNotFoundError(f"Missing {ENV_FILE}")
    for raw_line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        if k.strip() == "GEMINI_API_KEY":
            val = v.strip().strip('"').strip("'")
            if val:
                return val
    raise ValueError("GEMINI_API_KEY missing from .env.local")


def make_client() -> genai.Client:
    key = load_api_key()
    return genai.Client(api_key=key, http_options={"api_version": "v1beta"})


# ───────────────────────── Audio I/O & DSP Utilities ─────────────────────────


def read_audio_f64(path: Path, target_sr: int = SR_HI, channels: int = 1) -> np.ndarray:
    """Decode WAV/MP3 via FFmpeg into float64 numpy array in [-1, 1]."""
    cmd = [
        FFMPEG,
        "-v",
        "error",
        "-i",
        str(path),
        "-f",
        "f32le",
        "-acodec",
        "pcm_f32le",
        "-ac",
        str(channels),
        "-ar",
        str(target_sr),
        "pipe:1",
    ]
    res = subprocess.run(cmd, capture_output=True, check=True)
    arr = np.frombuffer(res.stdout, dtype=np.float32).astype(np.float64)
    if channels > 1:
        return arr.reshape(-1, channels)
    return arr


def write_wav_pcm16(path: Path, data: np.ndarray, sr: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    clipped = np.clip(data, -0.985, 0.985)
    pcm = (clipped * 32767.0).astype("<i2")
    n_ch = 1 if pcm.ndim == 1 else pcm.shape[1]
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(n_ch)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def export_mp3(
    path: Path,
    data: np.ndarray,
    sr: int = SR_HI,
    bitrate: str = "160k",
    limiter_ceiling: float | None = None,
) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = Path(tmp.name)
    try:
        write_wav_pcm16(tmp_path, data, sr)
        cmd = [FFMPEG, "-y", "-v", "error", "-i", str(tmp_path)]
        if limiter_ceiling is not None:
            cmd += [
                "-af",
                f"alimiter=level_in=1:level_out=0.92:limit={limiter_ceiling:.3f}:attack=2:release=45",
            ]
        cmd += ["-codec:a", "libmp3lame", "-ar", str(sr), "-b:a", bitrate, str(path)]
        subprocess.run(cmd, check=True)
    finally:
        tmp_path.unlink(missing_ok=True)


def normalize_peak(x: np.ndarray, target_db: float = -2.0) -> np.ndarray:
    peak = float(np.max(np.abs(x))) if x.size else 0.0
    if peak < 1e-9:
        return x
    target_lin = 10.0 ** (target_db / 20.0)
    return x * (target_lin / peak)


def normalize_rms(x: np.ndarray, target_dbfs: float = -18.0, peak_ceil_db: float = -1.5) -> np.ndarray:
    rms = float(np.sqrt(np.mean(np.square(x)))) if x.size else 0.0
    if rms < 1e-9:
        return x
    target_rms = 10.0 ** (target_dbfs / 20.0)
    y = x * (target_rms / rms)
    ceil_lin = 10.0 ** (peak_ceil_db / 20.0)
    peak = float(np.max(np.abs(y)))
    if peak > ceil_lin:
        y = np.tanh(y / ceil_lin * 1.15) * (ceil_lin * 0.98)
    return y


def butter_filter(
    x: np.ndarray,
    sr: int,
    btype: str,
    cutoff: float | tuple[float, float],
    order: int = 4,
) -> np.ndarray:
    nyq = 0.5 * sr
    if isinstance(cutoff, tuple):
        wn = [max(5.0, cutoff[0]) / nyq, min(nyq * 0.96, cutoff[1]) / nyq]
    else:
        wn = min(max(5.0, cutoff), nyq * 0.96) / nyq
    sos = signal.butter(order, wn, btype=btype, output="sos")
    if x.ndim == 2:
        return np.column_stack([signal.sosfiltfilt(sos, x[:, c]) for c in range(x.shape[1])])
    return signal.sosfiltfilt(sos, x)


def trim_silence(x: np.ndarray, sr: int, thresh_db: float = -54.0, pad_s: float = 0.35) -> np.ndarray:
    abs_x = np.abs(x if x.ndim == 1 else np.max(np.abs(x), axis=1))
    win = max(1, int(sr * 0.02))
    env = np.convolve(abs_x, np.ones(win) / win, mode="same")
    thresh = 10.0 ** (thresh_db / 20.0)
    idx = np.where(env > thresh)[0]
    if len(idx) == 0:
        return x
    pad = int(sr * pad_s)
    start = max(0, int(idx[0]) - pad)
    end = min(len(x), int(idx[-1]) + pad)
    trimmed = x[start:end]
    # Add short breathing room tail so trailing fade never shaves soft final syllables
    tail = np.zeros((int(sr * 0.32), trimmed.shape[1]), dtype=trimmed.dtype) if trimmed.ndim == 2 else np.zeros(int(sr * 0.32), dtype=trimmed.dtype)
    return np.concatenate([trimmed, tail])


def fade_edges(x: np.ndarray, sr: int, fade_in_s: float = 0.02, fade_out_s: float = 0.08) -> np.ndarray:
    y = x.copy()
    n_in = min(len(y), int(sr * fade_in_s))
    n_out = min(len(y), int(sr * fade_out_s))
    if n_in > 0:
        w = np.sin(np.linspace(0, np.pi / 2, n_in)) ** 2
        y[:n_in] *= w[:, None] if y.ndim == 2 else w
    if n_out > 0:
        w = np.cos(np.linspace(0, np.pi / 2, n_out)) ** 2
        y[-n_out:] *= w[:, None] if y.ndim == 2 else w
    return y


def pink_noise(n: int, rng: np.random.Generator = RNG) -> np.ndarray:
    """Voss-McCartney inspired spectral pink noise generator."""
    white = rng.standard_normal(n)
    freqs = np.fft.rfftfreq(n)
    scale = np.ones_like(freqs)
    scale[1:] = 1.0 / np.sqrt(freqs[1:])
    pink = np.fft.irfft(np.fft.rfft(white) * scale, n=n)
    pink -= np.mean(pink)
    std = np.std(pink)
    return pink / (std + 1e-9)


def peaking_eq(x: np.ndarray, sr: int, freq_hz: float, gain_db: float, q: float = 1.0) -> np.ndarray:
    """RBJ peaking EQ filter for crisp vocal consonant intelligibility."""
    amp = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * np.pi * freq_hz / sr
    cos_w0 = math.cos(w0)
    alpha = math.sin(w0) / (2.0 * q)
    b0 = 1.0 + alpha * amp
    b1 = -2.0 * cos_w0
    b2 = 1.0 - alpha * amp
    a0 = 1.0 + alpha / amp
    a1 = -2.0 * cos_w0
    a2 = 1.0 - alpha / amp
    b = np.array([b0 / a0, b1 / a0, b2 / a0], dtype=np.float64)
    a = np.array([1.0, a1 / a0, a2 / a0], dtype=np.float64)
    if x.ndim == 2:
        return np.column_stack([signal.lfilter(b, a, x[:, c]) for c in range(x.shape[1])])
    return signal.lfilter(b, a, x)


def clarify_speech(x: np.ndarray, sr: int, presence_db: float = 3.2, demud_db: float = -2.4) -> np.ndarray:
    """Gentle broadcast de-mud + upper-mid consonant presence lift so Mandarin stays crystal clear."""
    y = peaking_eq(x, sr, 300.0, demud_db, q=0.9)
    y = peaking_eq(y, sr, 2850.0, presence_db, q=0.95)
    return y


def compress_speech(x: np.ndarray, sr: int, thresh_db: float = -22.0, ratio: float = 3.0) -> np.ndarray:
    """Smooth speech optical-style leveling compressor so softer phrases stay clear without fuzz."""
    rect = np.abs(x)
    env = signal.sosfilt(signal.butter(2, 18.0 / (0.5 * sr), btype="low", output="sos"), rect)
    env_db = 20.0 * np.log10(np.maximum(env, 1e-6))
    over = np.maximum(0.0, env_db - thresh_db)
    gain_db = -over * (1.0 - 1.0 / ratio)
    gain_lin = 10.0 ** (gain_db / 20.0)
    makeup = 1.25
    return np.tanh(x * gain_lin * makeup * 0.82)


def make_seamless_loop(audio: np.ndarray, sr: int, crossfade_s: float = 2.6, trim_edge_s: float = 1.2) -> np.ndarray:
    """Trim edge fade artifacts and perform equal-power overlap-add seamless loop splice."""
    trim_n = int(sr * trim_edge_s)
    if trim_n > 0 and len(audio) > trim_n * 2 + int(sr * (crossfade_s + 4.0)):
        core = audio[trim_n:-trim_n]
    else:
        core = audio.copy()
    cf_n = min(int(sr * crossfade_s), len(core) // 3)
    if cf_n < 100:
        return core
    body_len = len(core) - cf_n
    out = core[:body_len].copy()
    t = np.linspace(0.0, np.pi / 2.0, cf_n)
    fade_in = np.sin(t)
    fade_out = np.cos(t)
    if out.ndim == 2:
        fade_in = fade_in[:, None]
        fade_out = fade_out[:, None]
    out[:cf_n] = out[:cf_n] * fade_in + core[-cf_n:] * fade_out
    return out


def convolve_ir(dry: np.ndarray, ir: np.ndarray, wet_mix: float = 0.25) -> np.ndarray:
    if dry.ndim == 2:
        channels = []
        for c in range(dry.shape[1]):
            ir_c = ir[:, c] if ir.ndim == 2 else ir
            wet = signal.fftconvolve(dry[:, c], ir_c, mode="full")[: len(dry)]
            channels.append((1.0 - wet_mix) * dry[:, c] + wet_mix * wet)
        return np.column_stack(channels)
    ir_m = ir[:, 0] if ir.ndim == 2 else ir
    wet = signal.fftconvolve(dry, ir_m, mode="full")[: len(dry)]
    return (1.0 - wet_mix) * dry + wet_mix * wet


# ───────────────────────── 1. Concrete Room IRs ─────────────────────────


def build_room_irs() -> tuple[np.ndarray, np.ndarray]:
    """
    Returns (browser_convolver_ir_24k, studio_wet_ir_44k_stereo).
    Physical concrete subterranean corridor / hydrophone well IR.
    """
    def _synth(sr: int, duration_s: float = 1.45, include_direct: bool = True, stereo: bool = False):
        n = int(sr * duration_s)
        t = np.arange(n) / sr
        rng = np.random.default_rng(7140317)

        def make_channel(seed_offset: int) -> np.ndarray:
            r = np.random.default_rng(7140317 + seed_offset)
            h = np.zeros(n, dtype=np.float64)
            if include_direct:
                h[0] = 0.28
            # Early concrete & steel wall bounces
            taps = [
                (0.011, 0.42),
                (0.019, -0.34),
                (0.029, 0.28),
                (0.043, -0.22),
                (0.061, 0.17),
                (0.088, -0.13),
                (0.117, 0.10),
                (0.152, 0.08),
            ]
            for dt, amp in taps:
                idx = int((dt + seed_offset * 0.0017) * sr)
                if 0 < idx < n:
                    h[idx] += amp
            # Velvet noise diffuse tail (low-mid dark concrete decay + crisp tail shimmer)
            velvet = r.standard_normal(n)
            env_low = np.exp(-t / 0.48)
            env_hi = np.exp(-t / 0.19)
            low_tail = butter_filter(velvet * env_low, sr, "band", (90.0, 950.0), order=2)
            hi_tail = butter_filter(velvet * env_hi, sr, "band", (950.0, 3800.0), order=2)
            # Zero out diffuse pre-delay < 14ms so early taps stay distinct
            pre_n = int(sr * 0.014)
            diffuse = (0.68 * low_tail + 0.32 * hi_tail) * 0.16
            diffuse[:pre_n] *= np.linspace(0.0, 1.0, pre_n)
            h += diffuse
            return normalize_peak(h, target_db=-3.0)

        if stereo:
            return np.column_stack([make_channel(0), make_channel(1)])
        return make_channel(0)

    ir_browser = _synth(SR_LO, duration_s=1.35, include_direct=True, stereo=False)
    ir_wet_44k = _synth(SR_HI, duration_s=1.45, include_direct=False, stereo=True)
    return ir_browser, ir_wet_44k


# ───────────────────────── 2. Gemini 3.8 Flash TTS ─────────────────────────


@dataclass
class VoiceSpec:
    id: str
    out_path: Path
    voice: str
    style: str
    text: str
    post_fx: Callable[[np.ndarray, int, np.ndarray], np.ndarray]


def fetch_tts_raw(client: genai.Client, spec: VoiceSpec, force_api: bool) -> Path:
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    raw_wav = RAW_DIR / f"{spec.id}.wav"
    if raw_wav.exists() and not force_api and raw_wav.stat().st_size > 8000:
        print(f"  [CACHE HIT] {raw_wav.name}")
        return raw_wav

    print(f"  [GEMINI TTS] generating {spec.id} (voice={spec.voice})...")
    interaction = client.interactions.create(
        model="gemini-3.8-flash-tts",
        input=[
            {
                "type": "user_input",
                "content": [
                    {
                        "type": "text",
                        "text": spec.text,
                        "annotations": [
                            {
                                "type": "speech_metadata",
                                "style": spec.style,
                            }
                        ],
                    }
                ],
            }
        ],
        response_format={"type": "audio"},
        generation_config={"speech_config": [{"voice": spec.voice}]},
    )
    audio = getattr(interaction, "output_audio", None)
    data = getattr(audio, "data", None)
    if not data:
        raise RuntimeError(f"Empty TTS response for {spec.id}")
    raw_bytes = base64.b64decode(data) if isinstance(data, str) else bytes(data)
    raw_wav.write_bytes(raw_bytes)
    print(f"  [TTS SAVED] {raw_wav.name} ({len(raw_bytes)} bytes)")
    return raw_wav


def fx_hydrophone_sw1114(voice: np.ndarray, sr: int, ir_wet: np.ndarray) -> np.ndarray:
    v = trim_silence(voice, sr, thresh_db=-56.0, pad_s=0.30)
    v = compress_speech(v, sr, thresh_db=-22.0, ratio=2.8)
    v = clarify_speech(v, sr, presence_db=3.6, demud_db=-2.8)
    # Field hydrophone capsule bandwidth — wide enough for razor-clear Mandarin consonants
    v = butter_filter(v, sr, "band", (165.0, 4600.0), order=3)
    v_stereo = np.column_stack([v, v * 0.99])
    v_wet = convolve_ir(v_stereo, ir_wet, wet_mix=0.06)
    t = np.arange(len(v_wet)) / sr
    # Subtle 40.43 Hz submerged sonar carrier & distant pressure hush kept well beneath speech
    sonar_env = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.35 * t)
    sub_carrier = (np.sin(2.0 * np.pi * 40.43 * t) * 0.014 + np.sin(2.0 * np.pi * 121.3 * t) * 0.005 * sonar_env)
    water_bed = butter_filter(pink_noise(len(v_wet)), sr, "band", (110.0, 820.0), order=2) * 0.014
    bed = np.column_stack([sub_carrier + water_bed, sub_carrier - water_bed * 0.5])
    mixed = v_wet * 1.25 + bed
    return fade_edges(normalize_rms(mixed, target_dbfs=-15.0, peak_ceil_db=-1.2), sr, 0.03, 0.16)


def fx_isolation_murmur(voice: np.ndarray, sr: int, ir_wet: np.ndarray) -> np.ndarray:
    v = trim_silence(voice, sr, thresh_db=-56.0, pad_s=0.32)
    v = compress_speech(v, sr, thresh_db=-23.0, ratio=3.0)
    v = clarify_speech(v, sr, presence_db=3.4, demud_db=-2.5)
    v = butter_filter(v, sr, "band", (120.0, 5600.0), order=3)
    # Clean mono-centered isolation room mic with restrained tile reflection (no comb-filter delay)
    v_stereo = np.column_stack([v, v * 0.98])
    v_wet = convolve_ir(v_stereo, ir_wet, wet_mix=0.07)
    t = np.arange(len(v_wet)) / sr
    # Faint 1.8 Hz EEG baseline monitor tick + cold air
    eeg_phase = (t * 1.8) % 1.0
    eeg_tick = np.where(eeg_phase < 0.022, np.sin(2.0 * np.pi * 1380.0 * eeg_phase) * np.exp(-eeg_phase / 0.006), 0.0)
    air = butter_filter(pink_noise(len(v_wet)), sr, "low", 380.0, order=2) * 0.012
    bed = np.column_stack([air + eeg_tick * 0.012, air + eeg_tick * 0.010])
    mixed = v_wet * 1.25 + bed
    return fade_edges(normalize_rms(mixed, target_dbfs=-15.0, peak_ceil_db=-1.2), sr, 0.04, 0.18)


def make_landline_intro_ring(sr: int) -> np.ndarray:
    """0.35s authentic 2004 China PSTN 450Hz+25Hz half-ring + handset pickup click."""
    n_ring = int(sr * 0.34)
    tr = np.arange(n_ring) / sr
    ring = (
        (np.sin(2.0 * np.pi * 450.0 * tr) + 0.35 * np.sin(2.0 * np.pi * 900.0 * tr))
        * (0.55 + 0.45 * np.sin(2.0 * np.pi * 25.0 * tr))
        * np.sin(np.pi * tr / 0.34)
        * 0.20
    )
    n_click = int(sr * 0.045)
    tc = np.arange(n_click) / sr
    click = (
        butter_filter(RNG.standard_normal(n_click), sr, "band", (650.0, 3200.0), order=2)
        * np.exp(-tc / 0.009)
        * 0.36
    )
    gap = np.zeros(int(sr * 0.14))
    return np.concatenate([ring, np.zeros(int(sr * 0.05)), click, gap])


def fx_pstn_call(voice: np.ndarray, sr: int, _ir_wet: np.ndarray) -> np.ndarray:
    v = trim_silence(voice, sr, thresh_db=-54.0, pad_s=0.30)
    v = compress_speech(v, sr, thresh_db=-22.0, ratio=2.9)
    v = clarify_speech(v, sr, presence_db=3.5, demud_db=-2.2)
    # Authentic 2004 landline timbre while preserving clear consonants up to 3.7 kHz
    v_phone = butter_filter(v, sr, "band", (270.0, 3700.0), order=3)
    v_phone = np.tanh(v_phone * 1.25) * 0.82

    intro = make_landline_intro_ring(sr)
    n_hang = int(sr * 0.06)
    th = np.arange(n_hang) / sr
    hang_click = butter_filter(RNG.standard_normal(n_hang), sr, "band", (500.0, 2600.0), order=2) * np.exp(-th / 0.01) * 0.30
    core = np.concatenate([intro, v_phone, np.zeros(int(sr * 0.16)), hang_click])

    # Restrained line hiss + light crackle + distant tide behind carrier
    n = len(core)
    t = np.arange(n) / sr
    hiss = butter_filter(pink_noise(n), sr, "band", (340.0, 3200.0), order=2) * 0.011
    crackle_imp = np.where(RNG.random(n) > 0.9990, RNG.standard_normal(n) * 0.06, 0.0)
    crackle = butter_filter(crackle_imp, sr, "band", (600.0, 3200.0), order=2)
    tide = butter_filter(pink_noise(n), sr, "low", 240.0, order=2) * (0.015 + 0.012 * np.sin(2.0 * np.pi * 0.18 * t))
    mono = core + hiss + crackle + tide
    stereo = np.column_stack([mono, mono])
    return fade_edges(normalize_rms(stereo, target_dbfs=-15.0, peak_ceil_db=-1.2), sr, 0.015, 0.08)


def make_knuckle_tap(sr: int) -> np.ndarray:
    """Muffled knuckle tap against double-pane glass window."""
    n = int(sr * 0.085)
    t = np.arange(n) / sr
    body = np.sin(2.0 * np.pi * 195.0 * t * np.exp(-t * 3.0)) * np.exp(-t / 0.018)
    glass_ping = np.sin(2.0 * np.pi * 760.0 * t) * np.exp(-t / 0.008) * 0.42
    skin_thud = butter_filter(RNG.standard_normal(n), sr, "band", (140.0, 950.0), order=2) * np.exp(-t / 0.012) * 0.55
    return normalize_peak(body * 0.7 + glass_ping + skin_thud, target_db=-3.0)


def find_mid_pause_time(v: np.ndarray, sr: int) -> tuple[float, float]:
    """Locate widest silence gap near ~52-80% of voice length (after '有人敲了三下') for window knocks."""
    win = int(sr * 0.04)
    env = np.convolve(np.abs(v), np.ones(win) / win, mode="same")
    quiet = env < 10.0 ** (-36.0 / 20.0)
    padded = np.concatenate(([False], quiet, [False]))
    starts = np.where(padded[1:] & ~padded[:-1])[0]
    ends = np.where(~padded[1:] & padded[:-1])[0]
    best_t = len(v) * 0.68 / sr
    best_dur = 0.0
    best_score = -1.0
    for s, e in zip(starts, ends):
        mid = 0.5 * (s + e) / len(v)
        dur = (e - s) / sr
        if 0.50 <= mid <= 0.82 and dur >= 0.22:
            score = dur * (1.0 - abs(mid - 0.68))
            if score > best_score:
                best_score = score
                best_dur = dur
                best_t = (s / sr) + 0.12
    return best_t, best_dur


def fx_voice_memo_lchen(voice: np.ndarray, sr: int, ir_wet: np.ndarray) -> np.ndarray:
    v = trim_silence(voice, sr, thresh_db=-56.0, pad_s=0.30)
    v = compress_speech(v, sr, thresh_db=-22.0, ratio=2.8)
    v = clarify_speech(v, sr, presence_db=2.8, demud_db=-2.0)
    v = butter_filter(v, sr, "band", (110.0, 7200.0), order=3)

    # Ensure enough clean room in the mid pause so the 3 glass knocks never step on speech
    tap_start_s, gap_dur = find_mid_pause_time(v, sr)
    if gap_dur < 0.85:
        split_idx = int(tap_start_s * sr)
        extra_silence = np.zeros(int(sr * (0.95 - gap_dur)), dtype=v.dtype)
        v = np.concatenate([v[:split_idx], extra_silence, v[split_idx:]])

    # Subtle room air + 12th-floor midnight rain on glass
    v_stereo = np.column_stack([v, v * 0.99])
    v_wet = convolve_ir(v_stereo, ir_wet, wet_mix=0.04)

    n = len(v_wet)
    rain_bed = butter_filter(pink_noise(n), sr, "band", (450.0, 4200.0), order=2) * 0.011
    rain_drops = butter_filter(
        np.where(RNG.random(n) > 0.9975, RNG.standard_normal(n) * 0.055, 0.0),
        sr,
        "band",
        (900.0, 3800.0),
        order=2,
    )
    taps_layer = np.zeros(n, dtype=np.float64)
    tap_wave = make_knuckle_tap(sr)
    for k, dt in enumerate((0.0, 0.26, 0.53)):
        pos = int((tap_start_s + dt) * sr)
        end = min(n, pos + len(tap_wave))
        if pos >= 0 and end > pos:
            gain = 0.42 + k * 0.04
            taps_layer[pos:end] += tap_wave[: end - pos] * gain

    mixed = v_wet * 1.22 + np.column_stack([rain_bed + rain_drops + taps_layer * 0.72, rain_bed - rain_drops * 0.5 + taps_layer * 1.05])
    return fade_edges(normalize_rms(mixed, target_dbfs=-15.0, peak_ceil_db=-1.2), sr, 0.03, 0.16)


def fx_archive_scanner_gamma(voice: np.ndarray, sr: int, ir_wet: np.ndarray) -> np.ndarray:
    """2012 county archive room late-night recorder + subtle flatbed scanner hum."""
    v = trim_silence(voice, sr, thresh_db=-56.0, pad_s=0.30)
    v = compress_speech(v, sr, thresh_db=-22.0, ratio=2.8)
    v = clarify_speech(v, sr, presence_db=3.2, demud_db=-2.4)
    v = butter_filter(v, sr, "band", (120.0, 6400.0), order=3)
    v_st = convolve_ir(np.column_stack([v, v * 0.99]), ir_wet, wet_mix=0.06)
    n = len(v_st)
    t = np.arange(n) / sr
    # Quiet flatbed scanner carriage motor hum + cool archive air
    motor = (
        np.sin(2.0 * np.pi * 112.0 * t) * 0.008
        + np.sin(2.0 * np.pi * 336.0 * t) * 0.004 * (0.5 + 0.5 * np.sin(2.0 * np.pi * 0.45 * t))
    )
    air = butter_filter(pink_noise(n), sr, "band", (140.0, 1400.0), order=2) * 0.010
    mixed = v_st * 1.22 + np.column_stack([motor + air, motor * 0.9 + air * 0.95])
    return fade_edges(normalize_rms(mixed, target_dbfs=-15.0, peak_ceil_db=-1.2), sr, 0.03, 0.16)


def fx_blog_mic_delta(voice: np.ndarray, sr: int, ir_wet: np.ndarray) -> np.ndarray:
    """2009 desktop electret microphone voice blog recording + soft room air."""
    v = trim_silence(voice, sr, thresh_db=-56.0, pad_s=0.30)
    v = compress_speech(v, sr, thresh_db=-22.0, ratio=2.9)
    v = clarify_speech(v, sr, presence_db=3.0, demud_db=-2.2)
    v = butter_filter(v, sr, "band", (125.0, 6800.0), order=3)
    v_st = convolve_ir(np.column_stack([v, v * 0.98]), ir_wet, wet_mix=0.04)
    n = len(v_st)
    t = np.arange(n) / sr
    pc_fan = np.sin(2.0 * np.pi * 100.0 * t) * 0.007 + butter_filter(pink_noise(n), sr, "band", (220.0, 2400.0), order=2) * 0.010
    mixed = v_st * 1.22 + np.column_stack([pc_fan, pc_fan * 0.95])
    return fade_edges(normalize_rms(mixed, target_dbfs=-15.0, peak_ceil_db=-1.2), sr, 0.03, 0.15)


def fx_ebs_broadcast_epsilon(voice: np.ndarray, sr: int, ir_wet: np.ndarray) -> np.ndarray:
    """1999 analog cable TV emergency broadcast: 1kHz dual attention beep + clean VHF FM voice."""
    v = trim_silence(voice, sr, thresh_db=-54.0, pad_s=0.30)
    v = compress_speech(v, sr, thresh_db=-22.0, ratio=3.1)
    v = clarify_speech(v, sr, presence_db=3.6, demud_db=-2.6)
    v_rf = butter_filter(v, sr, "band", (210.0, 4600.0), order=3)
    v_rf = np.tanh(v_rf * 1.22) * 0.84

    # 1999 EBS 960Hz + 853Hz brief broadcast attention alert intro/outro
    n_beep = int(sr * 0.38)
    tb = np.arange(n_beep) / sr
    beep = (np.sin(2.0 * np.pi * 960.0 * tb) * 0.14 + np.sin(2.0 * np.pi * 853.0 * tb) * 0.12) * np.sin(np.pi * tb / 0.38)
    core = np.concatenate([beep, np.zeros(int(sr * 0.18)), v_rf, np.zeros(int(sr * 0.16)), beep * 0.65])
    n = len(core)
    t = np.arange(n) / sr
    hiss = butter_filter(pink_noise(n), sr, "band", (380.0, 4400.0), order=2) * 0.013
    carrier = np.sin(2.0 * np.pi * 50.0 * t) * 0.009 + np.sin(2.0 * np.pi * 40.43 * t) * 0.011
    mono = core + hiss + carrier
    stereo = convolve_ir(np.column_stack([mono, mono * 0.98]), ir_wet, wet_mix=0.04)
    return fade_edges(normalize_rms(stereo, target_dbfs=-15.0, peak_ceil_db=-1.2), sr, 0.02, 0.10)


def fx_tdk_cassette_zeta(voice: np.ndarray, sr: int, _ir_wet: np.ndarray) -> np.ndarray:
    """2004 TDK Type-I cassette tape deck playback: mechanical play click + clean ferric tape tone."""
    v = trim_silence(voice, sr, thresh_db=-54.0, pad_s=0.30)
    v = compress_speech(v, sr, thresh_db=-22.0, ratio=2.9)
    v = clarify_speech(v, sr, presence_db=3.0, demud_db=-2.2)
    v_tape = butter_filter(v, sr, "band", (130.0, 5800.0), order=3)
    v_tape = np.tanh(v_tape * 1.18) * 0.86

    n_click = int(sr * 0.075)
    tc = np.arange(n_click) / sr
    play_click = (
        butter_filter(RNG.standard_normal(n_click), sr, "band", (320.0, 3200.0), order=2)
        * np.exp(-tc / 0.012)
        * 0.45
    )
    core = np.concatenate([play_click, np.zeros(int(sr * 0.20)), v_tape, np.zeros(int(sr * 0.16)), play_click * 0.65])
    n = len(core)
    t = np.arange(n) / sr
    tape_hiss = butter_filter(pink_noise(n), sr, "band", (900.0, 6000.0), order=2) * 0.014
    motor_hum = np.sin(2.0 * np.pi * 60.0 * t) * 0.008
    surf = butter_filter(pink_noise(n), sr, "low", 240.0, order=2) * (0.011 + 0.008 * np.sin(2.0 * np.pi * 0.16 * t))
    mono = core + tape_hiss + motor_hum + surf
    stereo = np.column_stack([mono, mono * 0.99])
    return fade_edges(normalize_rms(stereo, target_dbfs=-15.0, peak_ceil_db=-1.2), sr, 0.015, 0.10)


VOICE_SPECS = [
    VoiceSpec(
        id="voice-sw1114-404317",
        out_path=BETA_AUDIO / "voice-sw1114-404317.mp3",
        voice="Kore",
        style=(
            "Urgent, serious, composed young Mandarin Chinese female acoustic engineer speaking "
            "clearly and distinctly in a full natural voice into a close field recorder, "
            "crisp Mandarin pronunciation, tense deliberate pacing, NOT whispering or breathy"
        ),
        text=(
            "如果你能锁定四十点四三一七兆赫，说明总值班室也开始倒映白汐的另一侧了。"
            "我是声学工程师沈微，工号 S W 一一一四。"
            "B 三、零四一二里的林砚根本不是普通失眠受试者，"
            "我把沉井底下拾到的水体送去化验，成分和一九九六年沉水村水库淤泥完全一致，而不是外面这片海。"
            "他在深度睡眠里反复背诵一套二零零四年旧论坛 IP，二一八点七十四，点四十四，点一四，与墙里的潮水声。"
            "观测站建在潮音街四十四号的正下方，一旦在三点十七分放行开门，外面的水就会倒灌进现实那条街。"
        ),
        post_fx=fx_hydrophone_sw1114,
    ),
    VoiceSpec(
        id="voice-subj0412-murmur",
        out_path=BETA_AUDIO / "voice-subj0412-murmur.mp3",
        voice="Charon",
        style=(
            "Exhausted, hollow, haunted Mandarin Chinese male sleep-talking in a clear low voice, "
            "slow deliberate pauses between phrases, every word clearly articulated and fully audible, "
            "eerie hypnotic stillness, NOT breathy whisper"
        ),
        text="潮音街四十四号……不要回音……墙里的水涨上来了……窗外不是海……三点十七分，表停了……不要开灯。",
        post_fx=fx_isolation_murmur,
    ),
    VoiceSpec(
        id="voice-call-0590",
        out_path=ALPHA_AUDIO / "voice-call-0590.mp3",
        voice="Orus",
        style=(
            "Calm, cold, detached slow Mandarin Chinese male voice speaking clearly and distinctly "
            "over an empty midnight landline telephone, crisp articulation of every digit and word, "
            "unsettling stillness"
        ),
        text="零五九零，四零四零三一七……潮音街四十四号……B 三，零四一二……墙里有潮水声……三点十七分，别回帖，别开灯。",
        post_fx=fx_pstn_call,
    ),
    VoiceSpec(
        id="voice-log04-lchen",
        out_path=HUB_AUDIO / "voice-log04-lchen.mp3",
        voice="Puck",
        style=(
            "Tense, anxious young Mandarin Chinese man speaking clearly in a low, steady, urgent voice "
            "into his phone microphone late at night, crisp Mandarin articulation, uneasy pause in the middle, "
            "NOT whispering or overly breathy"
        ),
        text=(
            "我把光猫网线拔了，可路由器灯还在按固定频率闪。"
            "十二楼，窗外在下雨。刚才玻璃外面，有人敲了三下。……"
            "如果你看到这里，别轻易把四条路由全部接通。"
        ),
        post_fx=fx_voice_memo_lchen,
    ),
    VoiceSpec(
        id="voice-gamma-shenwei",
        out_path=GAMMA_AUDIO / "voice-gamma-shenwei.mp3",
        voice="Kore",
        style=(
            "Serious, uneasy young Mandarin Chinese female archivist recording a secret midnight voice memo "
            "in a quiet archive office, clear full natural voice, crisp Mandarin pronunciation, "
            "measured urgent cadence, NOT whispering or breathy"
        ),
        text=(
            "二零一二年六月十九日凌晨三点十七分，地方志办档案室。"
            "扫描仪明明断电了，刚才自己吐出第八遍招潮志。"
            "第七房那一栏被朱砂划掉的名字下面，压着林砚的签印。"
            "我把 B X 一九九六零七原件藏进了封存索引，工号 S W 一一一四。"
            "后来调卷的人听好：千万别连查七房三遍，把库区舆图的水位退到三点十七分，照碑阴那四个字封灯。"
        ),
        post_fx=fx_archive_scanner_gamma,
    ),
    VoiceSpec(
        id="voice-delta-shenwei",
        out_path=DELTA_AUDIO / "voice-delta-shenwei.mp3",
        voice="Kore",
        style=(
            "Clear, sincere, urgent young Mandarin Chinese female blogger speaking naturally and distinctly "
            "into a close desktop microphone late at night, full clear voice, crisp bilingual pronunciation "
            "of English technical terms and numbers, melancholic yet urgent, NOT whispering or breathy"
        ),
        text=(
            "二零零九年十一月十四日，凌晨三点十七分，晚安白汐最后一次语音更新。"
            "域名明天就要过期了，但我把四零四页面和斜杠 draft 斜杠零三一七留在了缓存夹缝里。"
            "听见这段录音的人，如果右下角那个自动客服开始报你的屏幕分辨率，千万别点接替会话。"
            "先查 Cookie 里的 ARCHIVE UNIT 零零，把一二七点零点零点一和零五九零四零四零三一七甩到它脸上，"
            "再用 LIGHTHOUSE 零三一七把自己重定向出来。"
        ),
        post_fx=fx_blog_mic_delta,
    ),
    VoiceSpec(
        id="voice-epsilon-broadcast",
        out_path=EPSILON_AUDIO / "voice-epsilon-broadcast.mp3",
        voice="Charon",
        style=(
            "Grave, formal, authoritative 1999 Mandarin Chinese emergency radio announcer speaking "
            "with crystal-clear broadcast diction and crisp enunciation during a midnight fog crisis, "
            "steady commanding voice"
        ),
        text=(
            "白汐市应急广播插播，现在时间一九九九年十一月十四日凌晨三点十七分。"
            "四十点四三一七兆赫非标载波已接入同轴干线。"
            "请潮音街四十四号附近居民立即关闭电视机，不要直视测试卡中心，不要回应敲门声。"
            "播控室如有人值守，请立即输入 E B S，零三一七，OFF，执行反相静默。"
        ),
        post_fx=fx_ebs_broadcast_epsilon,
    ),
    VoiceSpec(
        id="voice-zeta-cassette",
        out_path=ZETA_AUDIO / "voice-zeta-cassette.mp3",
        voice="Kore",
        style=(
            "Urgent, steady, clear young Mandarin Chinese female voice recorded on an analog cassette tape, "
            "full natural voice, crisp clear Mandarin and code pronunciation, genuine tension, NOT whispering"
        ),
        text=(
            "这里是沈微，工号 S W 一一一四。如果你在二手网站或者旧货仓库听见这盘 T D K 磁带，"
            "说明装在 B 三零四一二号箱里的遗物还是流出来了。"
            "千万别拍下它们，也别以为举报下架就能清掉。"
            "那块停在三点十七分的表会沿着物流单自己找新买家。"
            "去查运单号 C G 零五九零四零四三一七，把仓库封条核销码 SEAL 四四零三一七提交到托管封存处，原箱退回老灯塔库房。"
        ),
        post_fx=fx_tdk_cassette_zeta,
    ),
]


# ───────────────────────── 3. Lyria 3 Ambient Soundscapes ─────────────────────────


@dataclass
class AmbientSpec:
    id: str
    out_path: Path
    prompt: str
    lowpass_hz: float
    sub_layer_hz: float


AMBIENT_SPECS = [
    AmbientSpec(
        id="ambience-hub",
        out_path=HUB_AUDIO / "ambience.mp3",
        prompt=(
            "Minimalist cold architectural dark ambient soundscape, vast empty concrete archive room air, "
            "very distant mournful coastal foghorn resonance swelling gently, icy translucent glass pad, "
            "strictly instrumental soundscape, no vocals, no singing, no drums, no percussion, no beat, hypnotic stillness"
        ),
        lowpass_hz=4200.0,
        sub_layer_hz=55.0,
    ),
    AmbientSpec(
        id="ambience-alpha",
        out_path=ALPHA_AUDIO / "ambience.mp3",
        prompt=(
            "Quiet eerie midnight coastal town apartment ambience, distant muffled ocean waves heard behind "
            "damp brick walls, sparse cold early-2000s analog room hum, nostalgic unsettling silence, "
            "strictly instrumental atmospheric drone, no vocals, no singing, no drums, no rhythm, no beat"
        ),
        lowpass_hz=3600.0,
        sub_layer_hz=48.0,
    ),
    AmbientSpec(
        id="ambience-beta",
        out_path=BETA_AUDIO / "ambience.mp3",
        prompt=(
            "Deep subterranean underwater acoustic laboratory dark ambient drone, -18 meters hydrophone water pressure hum, "
            "cold clinical fluorescent light ballast undertone, faint distant submerged steel groan, "
            "strictly instrumental horror ambience, no vocals, no singing, no drums, no beat, claustrophobic tension"
        ),
        lowpass_hz=3200.0,
        sub_layer_hz=40.43,
    ),
    AmbientSpec(
        id="ambience-gamma",
        out_path=GAMMA_AUDIO / "ambience.mp3",
        prompt="Silent county archive room beside a deep mountain reservoir at 03:17",
        lowpass_hz=2600.0,
        sub_layer_hz=44.0,
    ),
    AmbientSpec(
        id="ambience-delta",
        out_path=DELTA_AUDIO / "ambience.mp3",
        prompt="2009 coastal apartment rain on window glass with soft late-night room hum",
        lowpass_hz=3400.0,
        sub_layer_hz=50.0,
    ),
    AmbientSpec(
        id="ambience-epsilon",
        out_path=EPSILON_AUDIO / "ambience.mp3",
        prompt="1999 analog cable TV broadcast master control room CRT hum and distant carrier static",
        lowpass_hz=3200.0,
        sub_layer_hz=50.0,
    ),
    AmbientSpec(
        id="ambience-zeta",
        out_path=ZETA_AUDIO / "ambience.mp3",
        prompt="Quiet 2014 port warehouse storage room with distant sea mist and faint clockroom stillness",
        lowpass_hz=2800.0,
        sub_layer_hz=46.0,
    ),
]


def fetch_lyria_raw(client: genai.Client, spec: AmbientSpec, force_api: bool) -> Path:
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    raw_mp3 = RAW_DIR / f"{spec.id}.mp3"
    if raw_mp3.exists() and not force_api and raw_mp3.stat().st_size > 20000:
        print(f"  [CACHE HIT] {raw_mp3.name}")
        return raw_mp3

    print(f"  [LYRIA 3] generating {spec.id}...")
    interaction = client.interactions.create(
        model="lyria-3-clip-preview",
        input=spec.prompt,
    )
    audio = getattr(interaction, "output_audio", None)
    data = getattr(audio, "data", None)
    if not data:
        raise RuntimeError(f"Empty Lyria response for {spec.id}")
    raw_bytes = base64.b64decode(data) if isinstance(data, str) else bytes(data)
    raw_mp3.write_bytes(raw_bytes)
    print(f"  [LYRIA SAVED] {raw_mp3.name} ({len(raw_bytes)} bytes)")
    return raw_mp3


def master_hub_ambient_loop(raw_mp3: Path) -> np.ndarray:
    """Slice pure deep atmospheric drone segment from Hub Lyria clip (skipping intro chimes) + seamless loop."""
    audio = read_audio_f64(raw_mp3, target_sr=SR_HI, channels=2)
    start_n = min(len(audio) // 3, int(6.5 * SR_HI))
    end_n = max(start_n + int(8.0 * SR_HI), len(audio) - int(1.6 * SR_HI))
    segment = audio[start_n:end_n]
    looped = make_seamless_loop(segment, SR_HI, crossfade_s=2.8, trim_edge_s=0.0)
    looped = butter_filter(looped, SR_HI, "low", 1400.0, order=2)
    n = len(looped)
    t = np.arange(n) / SR_HI
    loop_dur = n / SR_HI
    exact_cycles = max(1, round(55.0 * loop_dur))
    sub = np.sin(2.0 * np.pi * (exact_cycles / loop_dur) * t) * 0.035
    looped[:, 0] += sub
    looped[:, 1] += sub * 0.96
    return normalize_rms(looped, target_dbfs=-19.0, peak_ceil_db=-3.0)


def synth_alpha_ambient_loop(ir_wet: np.ndarray) -> np.ndarray:
    """
    Physical-modeling 2004 coastal town midnight apartment room tone:
    muffled ocean tide surging behind damp masonry walls + CRT 50/100Hz hum + distant foghorn + tiny thermal ticks.
    Zero drums, zero beat.
    """
    sr = SR_HI
    dur_s = 26.0
    fade_s = 2.6
    n = int(sr * (dur_s + fade_s))
    t = np.arange(n) / sr

    # Muffled ocean surf behind concrete wall (asynchronous slow wave swells)
    surf_raw_l = butter_filter(pink_noise(n), sr, "band", (75.0, 540.0), order=2)
    surf_raw_r = butter_filter(pink_noise(n), sr, "band", (85.0, 520.0), order=2)
    swell_l = 0.25 + 0.75 * (0.5 + 0.5 * np.sin(2.0 * np.pi * 0.13 * t)) ** 2.2
    swell_r = 0.25 + 0.75 * (0.5 + 0.5 * np.sin(2.0 * np.pi * 0.13 * t + 0.65)) ** 2.2
    wash_l = surf_raw_l * swell_l * 0.16
    wash_r = surf_raw_r * swell_r * 0.15

    # Warm 2004 CRT / desktop transformer hum + room air
    crt = (
        np.sin(2.0 * np.pi * 50.0 * t) * 0.028
        + np.sin(2.0 * np.pi * 100.0 * t) * 0.018
        + np.sin(2.0 * np.pi * 150.0 * t) * 0.008
    )
    room_air = butter_filter(pink_noise(n), sr, "band", (200.0, 1400.0), order=2) * 0.025

    # Sparse distant coastal foghorn groan behind walls (around t=7s and t=20s)
    horn = np.zeros(n, dtype=np.float64)
    for center_s in (7.5, 20.5):
        env = np.exp(-((t - center_s) ** 2) / (2.0 * 1.45 ** 2))
        horn += (
            0.55 * np.sin(2.0 * np.pi * 73.42 * t)
            + 0.35 * np.sin(2.0 * np.pi * 110.0 * t)
            + 0.18 * np.sin(2.0 * np.pi * 146.83 * t)
        ) * env * 0.048

    # Subtle old wall moisture drips echoing gently
    drips = np.zeros(n, dtype=np.float64)
    for dt_s in (3.2, 11.8, 16.4, 24.1):
        idx = int(dt_s * sr)
        m = min(n - idx, int(0.08 * sr))
        tt = np.arange(m) / sr
        f_drip = 640.0 + 520.0 * (1.0 - np.exp(-tt / 0.025))
        drips[idx : idx + m] += np.sin(2.0 * np.pi * np.cumsum(f_drip) / sr) * np.exp(-tt / 0.022) * 0.045

    drips_st = convolve_ir(np.column_stack([drips, drips * 0.9]), ir_wet, wet_mix=0.45)
    stereo = np.column_stack([wash_l + crt + room_air + horn, wash_r + crt * 0.96 + room_air * 0.9 + horn * 0.95]) + drips_st * 0.65
    looped = make_seamless_loop(stereo, sr, crossfade_s=fade_s, trim_edge_s=0.0)
    return normalize_rms(looped, target_dbfs=-19.5, peak_ceil_db=-3.0)


def synth_beta_ambient_loop(ir_wet: np.ndarray) -> np.ndarray:
    """
    Physical-modeling -18.4 m submerged seventh hydrophone well & clinical B3 corridor:
    deep hydrostatic pressure rumble + 40.43 Hz submerged tremor + sterile ballast hum + distant steel bulkhead groans.
    Zero drums, zero music beat.
    """
    sr = SR_HI
    dur_s = 26.0
    fade_s = 2.6
    n = int(sr * (dur_s + fade_s))
    t = np.arange(n) / sr

    # Submerged hydrostatic pressure & current turbulence
    deep_water_l = butter_filter(pink_noise(n), sr, "band", (26.0, 260.0), order=2) * (0.24 + 0.08 * np.sin(2.0 * np.pi * 0.09 * t))
    deep_water_r = butter_filter(pink_noise(n), sr, "band", (28.0, 250.0), order=2) * (0.23 + 0.08 * np.sin(2.0 * np.pi * 0.09 * t + 1.1))

    # Hairline 40.43 Hz resonance + clinical fluorescent ballast 100/200Hz undertone
    sub_carrier = (
        np.sin(2.0 * np.pi * 40.43 * t) * (0.045 + 0.02 * np.sin(2.0 * np.pi * 0.22 * t))
        + np.sin(2.0 * np.pi * 100.0 * t) * 0.022
        + np.sin(2.0 * np.pi * 200.0 * t) * 0.011
    )
    corridor_air = butter_filter(pink_noise(n), sr, "band", (320.0, 2100.0), order=2) * 0.018

    # Stressed submerged steel hull groans through long concrete-well IR
    groans = np.zeros(n, dtype=np.float64)
    for center_s, base_f in ((5.8, 64.0), (14.4, 52.0), (22.6, 71.0)):
        env = np.exp(-((t - center_s) ** 2) / (2.0 * 1.3 ** 2))
        fm = base_f + 4.5 * np.sin(2.0 * np.pi * 0.8 * t)
        ph = 2.0 * np.pi * np.cumsum(fm) / sr
        groans += (0.65 * np.sin(ph) + 0.35 * np.sin(ph * 1.98) + 0.2 * np.sin(ph * 3.12)) * env * 0.075

    # Tiny hydrophone cavitation clicks & water condensation droplets in shaft reverb
    clicks = np.zeros(n, dtype=np.float64)
    for dt_s in (2.5, 9.1, 13.7, 18.8, 25.2):
        idx = int(dt_s * sr)
        m = min(n - idx, int(0.045 * sr))
        tt = np.arange(m) / sr
        clicks[idx : idx + m] += np.sin(2.0 * np.pi * RNG.uniform(760.0, 1480.0) * tt) * np.exp(-tt / 0.014) * 0.05

    rev_layer = convolve_ir(np.column_stack([groans + clicks, groans * 0.88 - clicks * 0.7]), ir_wet, wet_mix=0.55)
    stereo = np.column_stack([deep_water_l + sub_carrier + corridor_air, deep_water_r + sub_carrier * 0.96 - corridor_air * 0.8]) + rev_layer
    looped = make_seamless_loop(stereo, sr, crossfade_s=fade_s, trim_edge_s=0.0)
    return normalize_rms(looped, target_dbfs=-19.0, peak_ceil_db=-3.0)


def synth_gamma_ambient_loop(ir_wet: np.ndarray) -> np.ndarray:
    """1996/2012 submerged reservoir valley wind + quiet county archive room + distant bronze temple bell undertone."""
    sr = SR_HI
    dur_s = 24.0
    fade_s = 2.4
    n = int(sr * (dur_s + fade_s))
    t = np.arange(n) / sr
    reservoir = butter_filter(pink_noise(n), sr, "band", (55.0, 340.0), order=2) * (0.14 + 0.06 * np.sin(2.0 * np.pi * 0.08 * t))
    room = butter_filter(pink_noise(n), sr, "band", (220.0, 1200.0), order=2) * 0.018
    bell = np.zeros(n, dtype=np.float64)
    for center_s in (6.5, 18.2):
        env = np.exp(-((t - center_s) ** 2) / (2.0 * 1.7 ** 2))
        bell += (0.6 * np.sin(2.0 * np.pi * 88.0 * t) + 0.25 * np.sin(2.0 * np.pi * 176.2 * t)) * env * 0.042
    rev = convolve_ir(np.column_stack([bell, bell * 0.92]), ir_wet, wet_mix=0.52)
    stereo = np.column_stack([reservoir + room, np.roll(reservoir, 140) + room * 0.9]) + rev
    return normalize_rms(make_seamless_loop(stereo, sr, crossfade_s=fade_s, trim_edge_s=0.0), target_dbfs=-20.0, peak_ceil_db=-3.0)


def synth_delta_ambient_loop(ir_wet: np.ndarray) -> np.ndarray:
    """2009 midnight coastal rain against apartment window glass + soft PC desktop fan hum."""
    sr = SR_HI
    dur_s = 24.0
    fade_s = 2.4
    n = int(sr * (dur_s + fade_s))
    t = np.arange(n) / sr
    rain_l = butter_filter(pink_noise(n), sr, "band", (380.0, 3600.0), order=2) * 0.055
    rain_r = butter_filter(pink_noise(n), sr, "band", (420.0, 3500.0), order=2) * 0.052
    hum = np.sin(2.0 * np.pi * 50.0 * t) * 0.02 + np.sin(2.0 * np.pi * 100.0 * t) * 0.012
    foghorn = np.exp(-((t - 12.0) ** 2) / (2.0 * 1.8 ** 2)) * np.sin(2.0 * np.pi * 73.4 * t) * 0.036
    stereo = convolve_ir(np.column_stack([rain_l + hum + foghorn, rain_r + hum * 0.96 + foghorn * 0.9]), ir_wet, wet_mix=0.14)
    return normalize_rms(make_seamless_loop(stereo, sr, crossfade_s=fade_s, trim_edge_s=0.0), target_dbfs=-20.0, peak_ceil_db=-3.0)


def synth_epsilon_ambient_loop(ir_wet: np.ndarray) -> np.ndarray:
    """1999 broadcast control room: 50Hz CRT flyback undertone + coaxial noise floor + distant 40.43Hz hum."""
    sr = SR_HI
    dur_s = 24.0
    fade_s = 2.4
    n = int(sr * (dur_s + fade_s))
    t = np.arange(n) / sr
    crt = (
        np.sin(2.0 * np.pi * 50.0 * t) * 0.032
        + np.sin(2.0 * np.pi * 100.0 * t) * 0.018
        + np.sin(2.0 * np.pi * 40.43 * t) * 0.025
    )
    hiss_l = butter_filter(pink_noise(n), sr, "band", (400.0, 4200.0), order=2) * 0.028
    hiss_r = butter_filter(pink_noise(n), sr, "band", (450.0, 4000.0), order=2) * 0.026
    stereo = convolve_ir(np.column_stack([crt + hiss_l, crt * 0.96 + hiss_r]), ir_wet, wet_mix=0.18)
    return normalize_rms(make_seamless_loop(stereo, sr, crossfade_s=fade_s, trim_edge_s=0.0), target_dbfs=-19.5, peak_ceil_db=-3.0)


def synth_zeta_ambient_loop(ir_wet: np.ndarray) -> np.ndarray:
    """2014 port warehouse storage room: muffled harbor fog waves + faint dry watch room stillness."""
    sr = SR_HI
    dur_s = 24.0
    fade_s = 2.4
    n = int(sr * (dur_s + fade_s))
    t = np.arange(n) / sr
    harbor = butter_filter(pink_noise(n), sr, "band", (65.0, 480.0), order=2) * (0.12 + 0.07 * np.sin(2.0 * np.pi * 0.11 * t))
    air = butter_filter(pink_noise(n), sr, "band", (260.0, 1800.0), order=2) * 0.016
    # Subtle mechanical watch balance ticks that pause halfway through
    ticks = np.zeros(n, dtype=np.float64)
    for k in range(36):
        dt_s = 1.0 + k * 0.25
        idx = int(dt_s * sr)
        m = min(n - idx, int(0.014 * sr))
        tt = np.arange(m) / sr
        ticks[idx : idx + m] += np.sin(2.0 * np.pi * 2400.0 * tt) * np.exp(-tt / 0.0025) * 0.028
    stereo = convolve_ir(np.column_stack([harbor + air + ticks, np.roll(harbor, 120) + air * 0.92 + ticks * 0.85]), ir_wet, wet_mix=0.22)
    return normalize_rms(make_seamless_loop(stereo, sr, crossfade_s=fade_s, trim_edge_s=0.0), target_dbfs=-20.0, peak_ceil_db=-3.0)


# ───────────────────────── 4. Physical-Modeling Jumpscares & Static ─────────────────────────


def build_tuner_static() -> np.ndarray:
    """12s seamless shortwave + hydrophone heterodyne static loop for SpectrumTuner."""
    sr = SR_HI
    dur_s = 12.0
    n = int(sr * (dur_s + 2.5))
    t = np.arange(n) / sr
    noise = pink_noise(n)
    band = butter_filter(noise, sr, "band", (220.0, 4200.0), order=2)
    # Slow drifting heterodyne carrier tone
    drift = 640.0 + 180.0 * np.sin(2.0 * np.pi * 0.14 * t) + 55.0 * np.sin(2.0 * np.pi * 0.43 * t)
    phase = 2.0 * np.pi * np.cumsum(drift) / sr
    het = np.sin(phase) * 0.055
    crackle = butter_filter(np.where(RNG.random(n) > 0.996, RNG.standard_normal(n), 0.0), sr, "band", (1000.0, 5200.0), order=2) * 0.22
    l = band * 0.25 + het + crackle
    r = band * 0.22 - het * 0.8 + np.roll(crackle, 90)
    stereo = np.column_stack([l, r])
    looped = make_seamless_loop(stereo, sr, crossfade_s=2.5, trim_edge_s=0.0)
    return normalize_rms(looped, target_dbfs=-18.5, peak_ceil_db=-3.0)


def build_scare_glass_face(ir_wet: np.ndarray) -> np.ndarray:
    sr = SR_HI
    n = int(sr * 2.35)
    t = np.arange(n) / sr
    hit_idx = int(0.145 * sr)
    gap_idx = int(0.125 * sr)
    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)

    # 1. Reverse suction riser (0..125ms) -> 20ms vacuum silence snap -> Hit
    riser_noise = butter_filter(pink_noise(gap_idx), sr, "band", (450.0, 4600.0), order=2)
    riser_env = np.exp(np.linspace(-4.5, 0.0, gap_idx))
    l[:gap_idx] += riser_noise * riser_env * 0.42
    r[:gap_idx] += np.roll(riser_noise, 40) * riser_env * 0.42

    # 2. Sub-bass chest drop
    th = t[hit_idx:] - t[hit_idx]
    sub_freq = 36.0 + 78.0 * np.exp(-th / 0.075)
    sub_phase = 2.0 * np.pi * np.cumsum(sub_freq) / sr
    sub = np.sin(sub_phase) * np.exp(-th / 0.55) * 0.85
    l[hit_idx:] += sub
    r[hit_idx:] += sub

    # 3. 240-grain brittle glass shatter cascade
    for i in range(240):
        delay = abs(RNG.normal(0.0, 0.095))
        if i > 170:
            delay += RNG.uniform(0.12, 0.65)
        idx = hit_idx + int(delay * sr)
        if idx >= n - 64:
            continue
        f_shard = RNG.uniform(1700.0, 9600.0)
        decay = RNG.uniform(0.014, 0.068)
        amp = RNG.uniform(0.05, 0.24) * (1.0 if delay < 0.08 else 0.58)
        m = min(n - idx, int(decay * 5.0 * sr))
        tt = np.arange(m) / sr
        ping = np.sin(2.0 * np.pi * f_shard * tt) * np.exp(-tt / decay) * amp
        pan = RNG.uniform(0.12, 0.88)
        l[idx : idx + m] += ping * math.sqrt(1.0 - pan)
        r[idx : idx + m] += ping * math.sqrt(pan)

    # 4. Bowed waterphone dissonant metallic shriek
    wp_ratios = [512.0, 541.0, 760.0, 1412.0, 2110.0, 3040.0]
    wp = np.zeros_like(th)
    bend = 1.0 + 0.14 * np.exp(-th / 0.12) - 0.18 * (1.0 - np.exp(-th / 0.65))
    vibrato = 1.0 + 0.012 * np.sin(2.0 * np.pi * 11.5 * th)
    for k, f0 in enumerate(wp_ratios):
        phase = 2.0 * np.pi * np.cumsum(f0 * bend * vibrato) / sr
        amp = (0.34 / (1.0 + 0.35 * k)) * (1.0 - np.exp(-th / 0.012)) * np.exp(-th / 0.88)
        wp += np.sin(phase) * amp
    burst = butter_filter(RNG.standard_normal(len(th)), sr, "band", (750.0, 5200.0), order=2) * np.exp(-th / 0.14) * 0.55
    l[hit_idx:] += wp * 0.85 + burst
    r[hit_idx:] += wp * 0.92 - burst * 0.85

    stereo = np.column_stack([l, r])
    stereo = convolve_ir(stereo, ir_wet, wet_mix=0.42)
    stereo = np.tanh(stereo * 1.45)
    return fade_edges(normalize_peak(stereo, target_db=-1.0), sr, 0.005, 0.18)


def build_scare_airlock_breach(ir_wet: np.ndarray) -> np.ndarray:
    sr = SR_HI
    n = int(sr * 2.55)
    t = np.arange(n) / sr
    hit_idx = int(0.14 * sr)
    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)

    # 1. Pressurized sea-water intake hiss riser
    pre_n = int(0.125 * sr)
    pre = butter_filter(RNG.standard_normal(pre_n), sr, "band", (900.0, 6200.0), order=2) * np.exp(np.linspace(-4.0, 0.0, pre_n))
    l[:pre_n] += pre * 0.38
    r[:pre_n] += np.roll(pre, 30) * 0.38

    # 2. Colossal 32 Hz submarine steel bulkhead slam
    th = t[hit_idx:] - t[hit_idx]
    f_slam = 30.0 + 135.0 * np.exp(-th / 0.032)
    slam = np.sin(2.0 * np.pi * np.cumsum(f_slam) / sr) * np.exp(-th / 0.38) * 1.05
    thump_crunch = butter_filter(RNG.standard_normal(len(th)), sr, "band", (70.0, 1200.0), order=3) * np.exp(-th / 0.09) * 0.9

    # 3. Stressed steel hull groan (FM metallic resonance)
    mod = np.sin(2.0 * np.pi * 24.0 * th) * (14.0 * np.exp(-th / 0.9))
    groan_f = 74.0 * (1.0 - 0.34 * (1.0 - np.exp(-th / 1.1))) + mod
    groan_p = 2.0 * np.pi * np.cumsum(groan_f) / sr
    groan = (np.sin(groan_p) + 0.55 * np.sin(groan_p * 2.38) + 0.35 * np.sin(groan_p * 3.74)) * np.exp(-th / 0.95) * 0.42

    # 4. Turbulent floodwater burst & bubble cavitation grains
    surge = butter_filter(pink_noise(len(th)), sr, "band", (180.0, 2900.0), order=2) * np.exp(-th / 0.72) * 0.62
    l[hit_idx:] += slam + thump_crunch + groan + surge
    r[hit_idx:] += slam + thump_crunch * 0.85 - groan * 0.9 + np.roll(surge, 180)
    for _ in range(95):
        idx = hit_idx + int(RNG.uniform(0.02, 1.1) * sr)
        if idx >= n - 256:
            continue
        fb = RNG.uniform(220.0, 1150.0)
        m = min(n - idx, int(0.055 * sr))
        tb = np.arange(m) / sr
        bub = np.sin(2.0 * np.pi * np.cumsum(fb * (1.0 + 1.8 * tb / 0.055)) / sr) * np.exp(-tb / 0.015) * 0.14
        pan = RNG.uniform(0.15, 0.85)
        l[idx : idx + m] += bub * (1.0 - pan)
        r[idx : idx + m] += bub * pan

    stereo = np.column_stack([l, r])
    stereo = convolve_ir(stereo, ir_wet, wet_mix=0.45)
    stereo = np.tanh(stereo * 1.45)
    return fade_edges(normalize_peak(stereo, target_db=-1.0), sr, 0.005, 0.22)


def build_scare_freq_phantom(ir_wet: np.ndarray) -> np.ndarray:
    sr = SR_HI
    n = int(sr * 2.35)
    t = np.arange(n) / sr
    hit_idx = int(0.11 * sr)
    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)

    # 1. Reversed sonar chirp riser
    pre_n = int(0.095 * sr)
    tp = np.arange(pre_n) / sr
    f_rev = 340.0 * np.exp(tp * 15.0)
    rev = np.sin(2.0 * np.pi * np.cumsum(f_rev) / sr) * np.exp(np.linspace(-3.5, 0.0, pre_n)) * 0.35
    l[:pre_n] += rev
    r[:pre_n] += rev

    # 2. Acoustic snap + screaming harmonic feedback shriek sweep
    th = t[hit_idx:] - t[hit_idx]
    snap = butter_filter(RNG.standard_normal(int(0.04 * sr)), sr, "band", (1100.0, 6800.0), order=2) * np.exp(-np.arange(int(0.04 * sr)) / (sr * 0.006)) * 1.1
    l[hit_idx : hit_idx + len(snap)] += snap
    r[hit_idx : hit_idx + len(snap)] += snap * 0.9

    base_f = 404.3 + 1420.0 * np.exp(-th / 0.18) * np.sin(np.pi * np.minimum(1.0, th / 0.28))
    p1 = 2.0 * np.pi * np.cumsum(base_f) / sr
    p2 = 2.0 * np.pi * np.cumsum(base_f * 1.414) / sr  # Tritone dissonance
    p3 = 2.0 * np.pi * np.cumsum(base_f * 2.03) / sr
    shriek = (0.5 * np.sin(p1) + 0.38 * np.sin(p2) + 0.28 * np.sin(p3)) * np.exp(-th / 0.72)

    # Distorted 40.43 Hz sub shudder (flutter AM @ 18 Hz)
    flutter = 0.55 + 0.45 * np.sin(2.0 * np.pi * 18.0 * th)
    sub = np.sin(2.0 * np.pi * 40.43 * th) * flutter * np.exp(-th / 0.95) * 0.85

    l[hit_idx:] += shriek * 0.78 + sub
    r[hit_idx:] += np.roll(shriek, 28) * 0.82 + sub

    stereo = np.column_stack([l, r])
    stereo = convolve_ir(stereo, ir_wet, wet_mix=0.40)
    stereo = np.tanh(stereo * 1.5)
    return fade_edges(normalize_peak(stereo, target_db=-1.0), sr, 0.004, 0.2)


# ───────────────────────── 5. Era-Authentic Mechanical / UI Foley ─────────────────────────


def synth_foley_bank(ir_browser: np.ndarray) -> None:
    sr = SR_LO

    def save(folder: Path, name: str, wave_arr: np.ndarray) -> None:
        write_wav_pcm16(folder / name, fade_edges(normalize_peak(wave_arr, -3.5), sr, 0.002, 0.012), sr)

    # Copy shared browser room IRs
    for folder in (HUB_AUDIO, ALPHA_AUDIO, BETA_AUDIO, GAMMA_AUDIO, DELTA_AUDIO, EPSILON_AUDIO, ZETA_AUDIO):
        write_wav_pcm16(folder / "ir-corridor.wav", ir_browser, sr)

    # ── Hub Foley (Refined modern architectural shutter & glass resonance) ──
    n = int(sr * 0.042)
    t = np.arange(n) / sr
    hub_click = (
        np.sin(2.0 * np.pi * 1950.0 * t) * np.exp(-t / 0.003) * 0.5
        + butter_filter(RNG.standard_normal(n), sr, "band", (2200.0, 6800.0), order=2) * np.exp(-t / 0.004) * 0.45
    )
    save(HUB_AUDIO, "cue-click.wav", hub_click)

    n = int(sr * 0.65)
    t = np.arange(n) / sr
    hub_salvage = (
        np.sin(2.0 * np.pi * 587.33 * t) * np.exp(-t / 0.22) * 0.45
        + np.sin(2.0 * np.pi * 880.0 * t) * np.exp(-np.maximum(0.0, t - 0.06) / 0.24) * np.where(t > 0.06, 1.0, 0.0) * 0.35
    )
    hub_salvage = convolve_ir(hub_salvage, ir_browser, wet_mix=0.35)
    save(HUB_AUDIO, "cue-salvage.wav", hub_salvage)

    n = int(sr * 0.72)
    t = np.arange(n) / sr
    f_drop = 155.0 * np.exp(-t * 1.15) + 42.0
    hub_anom = np.sin(2.0 * np.pi * np.cumsum(f_drop) / sr) * np.exp(-t / 0.35) * 0.7
    hub_anom += butter_filter(pink_noise(n), sr, "band", (180.0, 720.0), order=2) * np.exp(-t / 0.25) * 0.28
    hub_anom = convolve_ir(hub_anom, ir_browser, wet_mix=0.28)
    save(HUB_AUDIO, "cue-anomaly.wav", hub_anom)

    n = int(sr * 0.18)
    t = np.arange(n) / sr
    hub_err = np.sin(2.0 * np.pi * 135.0 * t * np.exp(-t * 2.0)) * np.exp(-t / 0.045) * 0.75
    save(HUB_AUDIO, "cue-error.wav", hub_err)

    # ── Alpha Foley (2004 Windows microswitch, modem cache chirp, CRT degauss) ──
    n = int(sr * 0.035)
    t = np.arange(n) / sr
    a_click = (
        butter_filter(RNG.standard_normal(n), sr, "band", (1200.0, 5200.0), order=2) * np.exp(-t / 0.0035) * 0.7
        + np.sin(2.0 * np.pi * 920.0 * t) * np.exp(-t / 0.004) * 0.35
    )
    save(ALPHA_AUDIO, "cue-click.wav", a_click)

    n = int(sr * 0.42)
    t = np.arange(n) / sr
    chirp = np.where(t < 0.09, np.sin(2.0 * np.pi * 1650.0 * t) * 0.32, 0.0)
    chirp += np.where((t >= 0.11) & (t < 0.22), np.sin(2.0 * np.pi * 2200.0 * t) * 0.36, 0.0)
    latch = butter_filter(RNG.standard_normal(n), sr, "band", (450.0, 2200.0), order=2) * np.exp(-np.maximum(0.0, t - 0.23) / 0.015) * np.where(t >= 0.23, 0.5, 0.0)
    save(ALPHA_AUDIO, "cue-salvage.wav", chirp * np.exp(-t / 0.22) + latch)

    n = int(sr * 0.65)
    t = np.arange(n) / sr
    crt = np.sin(2.0 * np.pi * 100.0 * t) * np.exp(-t / 0.28) * 0.6 + np.sin(2.0 * np.pi * 50.0 * t) * np.exp(-t / 0.35) * 0.55
    drop = np.sin(2.0 * np.pi * (420.0 + 380.0 * np.exp(-np.maximum(0.0, t - 0.2) / 0.02)) * t) * np.where(t >= 0.2, np.exp(-(t - 0.2) / 0.04), 0.0) * 0.35
    save(ALPHA_AUDIO, "cue-anomaly.wav", crt + drop)

    n = int(sr * 0.20)
    t = np.arange(n) / sr
    a_err = (np.sin(2.0 * np.pi * 190.0 * t) + 0.4 * np.sin(2.0 * np.pi * 285.0 * t)) * np.exp(-t / 0.065) * 0.65
    save(ALPHA_AUDIO, "cue-error.wav", a_err)

    # ── Beta Foley (Industrial switch, hydraulic latch, hydrophone ping, BNC relay) ──
    n = int(sr * 0.052)
    t = np.arange(n) / sr
    b_click = (
        butter_filter(RNG.standard_normal(n), sr, "band", (800.0, 4200.0), order=2) * np.exp(-t / 0.005) * 0.7
        + np.sin(2.0 * np.pi * 640.0 * t) * np.exp(-t / 0.007) * 0.45
    )
    save(BETA_AUDIO, "cue-click.wav", b_click)

    n = int(sr * 0.52)
    t = np.arange(n) / sr
    b_latch = butter_filter(RNG.standard_normal(n), sr, "band", (320.0, 2100.0), order=2) * np.exp(-t / 0.018) * 0.55
    b_tone = np.sin(2.0 * np.pi * 440.0 * t) * np.where(t > 0.06, np.exp(-(t - 0.06) / 0.16), 0.0) * 0.42
    save(BETA_AUDIO, "cue-salvage.wav", convolve_ir(b_latch + b_tone, ir_browser, wet_mix=0.22))

    n = int(sr * 0.78)
    t = np.arange(n) / sr
    b_anom = np.sin(2.0 * np.pi * 1240.0 * t) * np.exp(-t / 0.14) * 0.38 + np.sin(2.0 * np.pi * 58.0 * t) * np.exp(-t / 0.42) * 0.6
    save(BETA_AUDIO, "cue-anomaly.wav", convolve_ir(b_anom, ir_browser, wet_mix=0.35))

    n = int(sr * 0.24)
    t = np.arange(n) / sr
    b_err = np.tanh((np.sin(2.0 * np.pi * 142.0 * t) + np.sin(2.0 * np.pi * 150.0 * t)) * 1.4) * np.exp(-t / 0.08) * 0.55
    save(BETA_AUDIO, "cue-error.wav", b_err)

    # Heavy BNC analog video switcher relay matrix clack + brief scanline static blip
    n = int(sr * 0.16)
    t = np.arange(n) / sr
    clack1 = butter_filter(RNG.standard_normal(n), sr, "band", (650.0, 3800.0), order=2) * np.exp(-t / 0.008) * 0.8
    clack2 = np.where(t >= 0.038, np.sin(2.0 * np.pi * 410.0 * (t - 0.038)) * np.exp(-(t - 0.038) / 0.012), 0.0) * 0.45
    scan = butter_filter(RNG.standard_normal(n), sr, "band", (1400.0, 6200.0), order=2) * np.exp(-t / 0.025) * 0.32
    save(BETA_AUDIO, "cue-cam-switch.wav", clack1 + clack2 + scan)

    # Hydrophone resonance frequency lock confirmation
    n = int(sr * 0.85)
    t = np.arange(n) / sr
    tlock = (
        np.sin(2.0 * np.pi * 523.25 * t) * np.exp(-t / 0.18) * 0.36
        + np.sin(2.0 * np.pi * 659.25 * t) * np.where(t > 0.08, np.exp(-(t - 0.08) / 0.24), 0.0) * 0.38
        + np.sin(2.0 * np.pi * 40.43 * t) * np.where(t > 0.14, np.exp(-(t - 0.14) / 0.45), 0.0) * 0.48
    )
    save(BETA_AUDIO, "cue-tuner-lock.wav", convolve_ir(tlock, ir_browser, wet_mix=0.3))

    # ── Gamma / Delta / Epsilon / Zeta Era-Authentic Foley ──
    for folder, f_click, f_salv in (
        (GAMMA_AUDIO, 1180.0, 523.25),
        (DELTA_AUDIO, 1480.0, 587.33),
        (EPSILON_AUDIO, 880.0, 1000.0),
        (ZETA_AUDIO, 1620.0, 659.25),
    ):
        n = int(sr * 0.04)
        t = np.arange(n) / sr
        ck = (
            butter_filter(RNG.standard_normal(n), sr, "band", (900.0, 4600.0), order=2) * np.exp(-t / 0.004) * 0.55
            + np.sin(2.0 * np.pi * f_click * t) * np.exp(-t / 0.0045) * 0.38
        )
        save(folder, "cue-click.wav", ck)

        n = int(sr * 0.52)
        t = np.arange(n) / sr
        sv = (
            np.sin(2.0 * np.pi * f_salv * t) * np.exp(-t / 0.18) * 0.44
            + np.sin(2.0 * np.pi * (f_salv * 1.25) * t) * np.where(t > 0.06, np.exp(-(t - 0.06) / 0.2), 0.0) * 0.34
        )
        save(folder, "cue-salvage.wav", convolve_ir(sv, ir_browser, wet_mix=0.28))

        n = int(sr * 0.68)
        t = np.arange(n) / sr
        an = np.sin(2.0 * np.pi * (145.0 * np.exp(-t * 1.1) + 40.43) * t) * np.exp(-t / 0.34) * 0.62
        save(folder, "cue-anomaly.wav", convolve_ir(an, ir_browser, wet_mix=0.32))

        n = int(sr * 0.2)
        t = np.arange(n) / sr
        er = (np.sin(2.0 * np.pi * 165.0 * t) + 0.4 * np.sin(2.0 * np.pi * 240.0 * t)) * np.exp(-t / 0.06) * 0.6
        save(folder, "cue-error.wav", er)


# ───────────────────────── Orchestrator ─────────────────────────


def main() -> int:
    parser = argparse.ArgumentParser(description="Build PROJECT REFRACT studio audio assets")
    parser.add_argument(
        "--only",
        default="all",
        help="Comma-separated sections: all,voices,lyria,scares,static,foley or specific voice/ambient IDs",
    )
    parser.add_argument("--force-api", action="store_true", help="Regenerate cached Gemini/Lyria raw files")
    args = parser.parse_args()

    tokens = {tok.strip().lower() for tok in args.only.split(",") if tok.strip()}
    run_all = "all" in tokens

    ir_browser, ir_wet_44k = build_room_irs()
    client: genai.Client | None = None

    def get_client() -> genai.Client:
        nonlocal client
        if client is None:
            client = make_client()
        return client

    # 1. Voices (Gemini 3.8 Flash TTS)
    for spec in VOICE_SPECS:
        if run_all or "voices" in tokens or spec.id.lower() in tokens:
            raw_wav = fetch_tts_raw(get_client(), spec, force_api=args.force_api)
            voice_mono = read_audio_f64(raw_wav, target_sr=SR_HI, channels=1)
            processed = spec.post_fx(voice_mono, SR_HI, ir_wet_44k)
            export_mp3(spec.out_path, processed, sr=SR_HI, bitrate="160k", limiter_ceiling=0.84)
            print(f"  [MASTERED] {spec.out_path.relative_to(ROOT_DIR)} ({len(processed)/SR_HI:.2f}s)")

    # 2. Ambient Loops (Curated Lyria dark drone for Hub + physical-modeling horror acoustic spaces for Alpha & Beta)
    for spec in AMBIENT_SPECS:
        if run_all or "lyria" in tokens or spec.id.lower() in tokens:
            if spec.id == "ambience-hub":
                raw_mp3 = fetch_lyria_raw(get_client(), spec, force_api=args.force_api)
                mastered = master_hub_ambient_loop(raw_mp3)
            elif spec.id == "ambience-alpha":
                mastered = synth_alpha_ambient_loop(ir_wet_44k)
            elif spec.id == "ambience-beta":
                mastered = synth_beta_ambient_loop(ir_wet_44k)
            elif spec.id == "ambience-gamma":
                mastered = synth_gamma_ambient_loop(ir_wet_44k)
            elif spec.id == "ambience-delta":
                mastered = synth_delta_ambient_loop(ir_wet_44k)
            elif spec.id == "ambience-epsilon":
                mastered = synth_epsilon_ambient_loop(ir_wet_44k)
            else:
                mastered = synth_zeta_ambient_loop(ir_wet_44k)
            export_mp3(spec.out_path, mastered, sr=SR_HI, bitrate="144k", limiter_ceiling=0.75)
            print(f"  [MASTERED] {spec.out_path.relative_to(ROOT_DIR)} ({len(mastered)/SR_HI:.2f}s seamless)")

    # 3. Tuner static loop (Beta + Epsilon)
    if run_all or "static" in tokens:
        static_loop = build_tuner_static()
        for out in (BETA_AUDIO / "tuner-static.mp3", EPSILON_AUDIO / "tuner-static.mp3"):
            export_mp3(out, static_loop, sr=SR_HI, bitrate="128k", limiter_ceiling=0.75)
            print(f"  [MASTERED] {out.relative_to(ROOT_DIR)} ({len(static_loop)/SR_HI:.2f}s seamless)")

    # 4. Jumpscares (Python + SciPy + Concrete IR)
    if run_all or "scares" in tokens:
        scares = [
            ("scare-glass-face.mp3", build_scare_glass_face(ir_wet_44k)),
            ("scare-airlock-breach.mp3", build_scare_airlock_breach(ir_wet_44k)),
            ("scare-freq-phantom.mp3", build_scare_freq_phantom(ir_wet_44k)),
        ]
        for fname, arr in scares:
            out = BETA_AUDIO / fname
            export_mp3(out, arr, sr=SR_HI, bitrate="160k", limiter_ceiling=0.84)
            print(f"  [MASTERED] {out.relative_to(ROOT_DIR)} ({len(arr)/SR_HI:.2f}s)")

    # 5. Foley & Room IR WAVs
    if run_all or "foley" in tokens:
        synth_foley_bank(ir_browser)
        print("  [MASTERED] All 14 Foley + 3 ir-corridor.wav files exported (24kHz PCM WAV)")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""
Upbeat 124 BPM Electro-Pop + Frame-Synced Tactile UI SFX Synthesizer (48kHz Stereo WAV).
Adapt event cue timestamps in `add_cues()` to match your storyboard Act & beat transitions.

Usage:
  python synth_promo_audio.py <output.wav> [--duration 15.20] [--bpm 124]
"""
import argparse
import os
import wave
import numpy as np

SR = 48000


def make_kick():
    tt = np.arange(int(SR * 0.22)) / SR
    f = 48.0 + 135.0 * np.exp(-tt * 34.0)
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.exp(-tt * 15.5) * (1 - np.exp(-tt * 800))
    return np.tanh(np.sin(ph) * 1.45) * env


def make_clap():
    tt = np.arange(int(SR * 0.14)) / SR
    nz = np.random.default_rng(42).standard_normal(len(tt))
    env = np.exp(-tt * 38) + 0.65 * np.exp(-np.maximum(0, tt - 0.012) * 45) * (tt > 0.012)
    return np.diff(nz, prepend=0) * env * 0.45


def make_hat(open_h=False):
    tt = np.arange(int(SR * (0.14 if open_h else 0.045))) / SR
    nz = np.random.default_rng(99 if open_h else 7).standard_normal(len(tt))
    hp = np.diff(np.diff(nz, prepend=0), prepend=0)
    return hp * np.exp(-tt * (18 if open_h else 85)) * (0.14 if open_h else 0.09)


def make_bass(freq, dur=0.22):
    tt = np.arange(int(SR * dur)) / SR
    w = (
        np.sin(2 * np.pi * freq * tt) * 0.72
        + np.sin(4 * np.pi * freq * tt) * 0.28 * np.exp(-tt * 9)
        + np.sin(6 * np.pi * freq * tt) * 0.14 * np.exp(-tt * 14)
    )
    return np.tanh(w * 1.2) * np.exp(-tt * 8.5) * np.minimum(1.0, tt / 0.008)


def make_chord(freqs, dur=1.9):
    tt = np.arange(int(SR * dur)) / SR
    sl, sr = np.zeros_like(tt), np.zeros_like(tt)
    for k, f in enumerate(freqs):
        det = 1.0025 if k % 2 == 0 else 0.9975
        sl += np.sin(2 * np.pi * f * tt) + 0.22 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 2.5)
        sr += np.sin(2 * np.pi * f * det * tt) + 0.22 * np.sin(4 * np.pi * f * det * tt) * np.exp(-tt * 2.5)
    env = np.minimum(1.0, tt / 0.04) * np.exp(-tt * 1.15) * 0.11
    return sl * env, sr * env


def make_pop(pitch=640, up=1.55, dur=0.095):
    tt = np.arange(int(SR * dur)) / SR
    f = pitch * (1.0 + (up - 1.0) * (1 - np.exp(-tt * 55)))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 42) * np.minimum(1.0, tt / 0.003)


def make_whoosh(dur=0.26, bright=1.0):
    tt = np.arange(int(SR * dur)) / SR
    nz = np.random.default_rng(123).standard_normal(len(tt))
    env = np.sin(np.pi * tt / dur) ** 1.6
    s1 = np.convolve(nz, np.ones(12) / 12, mode="same")
    sweep = np.sin(2 * np.pi * np.cumsum(260 + 820 * bright * (tt / dur)) / SR) * 0.22
    return (s1 * 0.35 + sweep) * env


def make_chime(base_f=880, dur=0.75):
    tt = np.arange(int(SR * dur)) / SR
    sig = (
        np.sin(2 * np.pi * base_f * tt) * np.exp(-tt * 5.0)
        + 0.45 * np.sin(2 * np.pi * base_f * 1.5 * tt) * np.exp(-tt * 7.5)
        + 0.25 * np.sin(2 * np.pi * base_f * 2.0 * tt) * np.exp(-tt * 9.5)
    )
    return sig * np.minimum(1.0, tt / 0.004) * 0.28


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out_wav")
    ap.add_argument("--duration", type=float, default=15.20)
    ap.add_argument("--bpm", type=float, default=124.0)
    args = ap.parse_args()

    N = int(SR * args.duration)
    L, R = np.zeros(N), np.zeros(N)

    def add_sig(t0, sig_l, sig_r=None, gain=1.0):
        if sig_r is None:
            sig_r = sig_l
        i0 = int(round(t0 * SR))
        ln = min(len(sig_l), N - i0)
        if i0 < N and ln > 0:
            L[i0:i0 + ln] += sig_l[:ln] * gain
            R[i0:i0 + ln] += sig_r[:ln] * gain

    beat = 60.0 / args.bpm
    kick, clap, hat_c, hat_o = make_kick(), make_clap(), make_hat(False), make_hat(True)
    chords = [
        ([349.23, 440.00, 523.25, 659.25], 87.31),   # Fmaj7
        ([392.00, 493.88, 587.33, 659.25], 98.00),   # G6
        ([329.63, 392.00, 493.88, 587.33], 82.41),   # Em7
        ([220.00, 329.63, 392.00, 523.25], 110.00),  # Am7
    ]

    stop_groove = max(0.0, args.duration - 1.55)
    idx = 0
    while True:
        tb = 0.20 + idx * beat
        if tb > stop_groove:
            break
        bar, in_bar = (idx // 4) % 4, idx % 4
        add_sig(tb, kick, gain=0.46)
        if in_bar in (1, 3) and tb > 0.8:
            add_sig(tb, clap, gain=0.28)
        add_sig(tb + beat * 0.5, hat_o, hat_o * 0.9, gain=0.35)
        add_sig(tb + beat * 0.25, hat_c * 0.8, hat_c, gain=0.22)
        add_sig(tb + beat * 0.75, hat_c, hat_c * 0.8, gain=0.22)
        cfreqs, bfreq = chords[bar]
        if in_bar == 0:
            pl, pr = make_chord(cfreqs, beat * 3.8)
            add_sig(tb, pl, pr, gain=0.72)
            add_sig(tb, make_bass(bfreq, 0.26), gain=0.34)
            add_sig(tb + beat * 0.75, make_bass(bfreq * 2.0, 0.16), gain=0.26)
        elif in_bar == 2:
            add_sig(tb, make_bass(bfreq * 1.5, 0.20), gain=0.28)
            add_sig(tb + beat * 0.5, make_bass(bfreq * 1.25, 0.18), gain=0.26)
        idx += 1

    # Default promo transition & hero logo shimmer cues (customize per storyboard)
    add_sig(0.12, make_whoosh(0.28, 0.8), gain=0.35)
    add_sig(stop_groove - 0.10, make_pop(620, 1.7, 0.12), gain=0.44)
    add_sig(stop_groove - 0.06, make_chime(523.25, 1.5), make_chime(659.25, 1.5), gain=0.55)
    add_sig(stop_groove + 0.10, make_chime(1046.5, 1.35), make_chime(783.99, 1.35), gain=0.45)

    fade_n = int(SR * 0.35)
    fade = np.linspace(1.0, 0.0, fade_n)
    L[-fade_n:] *= fade
    R[-fade_n:] *= fade

    peak = max(np.max(np.abs(L)), np.max(np.abs(R)), 1e-6)
    L = np.tanh((L / peak) * 1.15) * 0.88
    R = np.tanh((R / peak) * 1.15) * 0.88

    inter = np.empty(N * 2, dtype=np.int16)
    inter[0::2] = np.clip(L * 32767, -32767, 32767).astype(np.int16)
    inter[1::2] = np.clip(R * 32767, -32767, 32767).astype(np.int16)

    os.makedirs(os.path.dirname(os.path.abspath(args.out_wav)), exist_ok=True)
    with wave.open(args.out_wav, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(inter.tobytes())
    print(f"Synthesized {args.duration:.2f}s @ {args.bpm:.0f} BPM -> {args.out_wav}")


if __name__ == "__main__":
    main()

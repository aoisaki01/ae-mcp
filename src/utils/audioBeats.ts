import { spawn } from "node:child_process";
import fs from "node:fs";

export interface BeatMarker {
  timeSec: number;
  strength: number; // normalized 0..1
}

export interface SilenceSegment {
  startSec: number;
  endSec: number;
  durationSec: number;
}

export interface AudioBeatAnalysis {
  audioPath: string;
  durationSec: number;
  estimatedBpm: number | null;
  beatCount: number;
  beats: BeatMarker[];
  silenceSegments: SilenceSegment[];
}

export function resolveFfmpegPath(): string {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
  }
  const winFallback = "C:\\ffmpeg\\bin\\ffmpeg.exe";
  if (fs.existsSync(winFallback)) return winFallback;
  return "ffmpeg";
}

function decodeToMonoFloat32(audioPath: string, sampleRate: number): Promise<Float32Array> {
  const ffmpeg = resolveFfmpegPath();
  return new Promise((resolve, reject) => {
    const child = spawn(
      ffmpeg,
      ["-v", "error", "-i", audioPath, "-ac", "1", "-ar", String(sampleRate), "-f", "f32le", "pipe:1"],
      { windowsHide: true }
    );
    const chunks: Buffer[] = [];
    let stderr = "";
    child.stdout.on("data", (d: Buffer) => chunks.push(d));
    child.stderr.on("data", (d: Buffer) => (stderr += d.toString("utf8")));
    child.on("error", (err) => reject(new Error(`Failed to spawn ffmpeg (${ffmpeg}): ${err.message}`)));
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`ffmpeg exited with code ${code}: ${stderr.trim()}`));
        return;
      }
      const buf = Buffer.concat(chunks);
      const count = Math.floor(buf.byteLength / 4);
      const out = new Float32Array(count);
      for (let i = 0; i < count; i++) out[i] = buf.readFloatLE(i * 4);
      resolve(out);
    });
  });
}

export async function detectAudioBeats(params: {
  audioPath: string;
  sensitivity?: number; // 0.1..1.0 (higher = more beats detected)
  minIntervalSec?: number;
  maxBeats?: number;
  minSilenceSec?: number;
}): Promise<AudioBeatAnalysis> {
  if (!fs.existsSync(params.audioPath)) {
    throw new Error(`Audio file not found: ${params.audioPath}`);
  }

  const sampleRate = 16000;
  const samples = await decodeToMonoFloat32(params.audioPath, sampleRate);
  const durationSec = Math.round((samples.length / sampleRate) * 1000) / 1000;

  const hopSamples = 320; // 20 ms
  const winSamples = 640; // 40 ms
  const hopSec = hopSamples / sampleRate;
  const frameCount = Math.max(0, Math.floor((samples.length - winSamples) / hopSamples));

  const rms = new Float32Array(frameCount);
  let maxRms = 1e-6;
  for (let f = 0; f < frameCount; f++) {
    const start = f * hopSamples;
    let sumSq = 0;
    for (let j = 0; j < winSamples; j++) {
      const s = samples[start + j];
      sumSq += s * s;
    }
    const r = Math.sqrt(sumSq / winSamples);
    rms[f] = r;
    if (r > maxRms) maxRms = r;
  }

  // Positive log-energy onset flux
  const flux = new Float32Array(frameCount);
  let maxFlux = 1e-6;
  for (let f = 1; f < frameCount; f++) {
    const prev = Math.log1p(12 * (rms[f - 1] / maxRms));
    const curr = Math.log1p(12 * (rms[f] / maxRms));
    const diff = Math.max(0, curr - prev);
    flux[f] = diff;
    if (diff > maxFlux) maxFlux = diff;
  }

  // Adaptive local threshold peak picking
  const sensitivity = Math.max(0.1, Math.min(1.0, params.sensitivity ?? 0.6));
  const threshMult = 2.1 - sensitivity * 1.1; // sensitivity 0.6 -> ~1.44x local mean
  const minIntervalSec = params.minIntervalSec ?? 0.35;
  const maxBeats = params.maxBeats ?? 200;
  const localRadius = 25; // +/- 0.5s

  const beats: BeatMarker[] = [];
  let lastBeatTime = -minIntervalSec;

  for (let f = 2; f < frameCount - 2; f++) {
    const val = flux[f];
    if (val < maxFlux * 0.08) continue;
    // Strict local peak within +/- 2 frames
    if (val < flux[f - 1] || val < flux[f + 1] || val < flux[f - 2] || val < flux[f + 2]) continue;

    const lo = Math.max(0, f - localRadius);
    const hi = Math.min(frameCount - 1, f + localRadius);
    let localSum = 0;
    for (let k = lo; k <= hi; k++) localSum += flux[k];
    const localMean = localSum / (hi - lo + 1);

    if (val >= localMean * threshMult) {
      const t = Math.round(f * hopSec * 1000) / 1000;
      if (t - lastBeatTime >= minIntervalSec) {
        beats.push({
          timeSec: t,
          strength: Math.round(Math.min(1, val / maxFlux) * 1000) / 1000,
        });
        lastBeatTime = t;
        if (beats.length >= maxBeats) break;
      }
    }
  }

  // Estimate BPM from median inter-onset interval
  let estimatedBpm: number | null = null;
  if (beats.length >= 4) {
    const intervals: number[] = [];
    for (let i = 1; i < beats.length; i++) {
      const dt = beats[i].timeSec - beats[i - 1].timeSec;
      if (dt >= 0.25 && dt <= 2.0) intervals.push(dt);
    }
    if (intervals.length >= 3) {
      intervals.sort((a, b) => a - b);
      const medianDt = intervals[Math.floor(intervals.length / 2)];
      let bpm = 60 / medianDt;
      while (bpm < 70) bpm *= 2;
      while (bpm > 160) bpm /= 2;
      estimatedBpm = Math.round(bpm * 10) / 10;
    }
  }

  // Silence segment detection
  const silenceThresh = maxRms * 0.04;
  const minSilenceSec = params.minSilenceSec ?? 0.35;
  const silenceSegments: SilenceSegment[] = [];
  let silStart: number | null = null;

  for (let f = 0; f < frameCount; f++) {
    const isSilent = rms[f] < silenceThresh;
    const t = f * hopSec;
    if (isSilent && silStart === null) {
      silStart = t;
    } else if (!isSilent && silStart !== null) {
      const dur = t - silStart;
      if (dur >= minSilenceSec) {
        silenceSegments.push({
          startSec: Math.round(silStart * 1000) / 1000,
          endSec: Math.round(t * 1000) / 1000,
          durationSec: Math.round(dur * 1000) / 1000,
        });
      }
      silStart = null;
    }
  }
  if (silStart !== null) {
    const dur = durationSec - silStart;
    if (dur >= minSilenceSec) {
      silenceSegments.push({
        startSec: Math.round(silStart * 1000) / 1000,
        endSec: durationSec,
        durationSec: Math.round(dur * 1000) / 1000,
      });
    }
  }

  return {
    audioPath: params.audioPath,
    durationSec,
    estimatedBpm,
    beatCount: beats.length,
    beats,
    silenceSegments,
  };
}

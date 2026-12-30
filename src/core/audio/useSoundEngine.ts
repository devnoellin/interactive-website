import { ref } from 'vue';

type CatSoundMood = 'sleep' | 'purr' | 'yawn' | 'angry';

const AUDIO_ENVELOPE_FLOOR_GAIN = 0.001;
const AUDIO_ENVELOPE_TAIL_GAIN = 0.0008;

const BREEZE_BUFFER_SECONDS = 3;
const BREEZE_BROWN_NOISE_BLEND = 0.02;
const BREEZE_BROWN_NOISE_NORM = 1.02;
const BREEZE_NOISE_GAIN = 0.6;
const BREEZE_FILTER_FREQ_HZ = 340;
const BREEZE_FADE_IN_TARGET_GAIN = 0.032;
const BREEZE_FADE_IN_DURATION_SEC = 1.1;
const BREEZE_FADE_OUT_MIN_GAIN = 0.0001;
const BREEZE_FADE_OUT_DURATION_SEC = 0.35;
const BREEZE_STOP_CLEANUP_DELAY_MS = 400;

const PAPER_TAP_START_FREQ_HZ = 340;
const PAPER_TAP_END_FREQ_HZ = 190;
const PAPER_TAP_FREQ_RAMP_SEC = 0.07;
const PAPER_TAP_PEAK_GAIN = 0.06;
const PAPER_TAP_GAIN_RAMP_SEC = 0.08;
const PAPER_TAP_STOP_SEC = 0.085;

const CHIME_NOTE_C5_HZ = 523.25;
const CHIME_NOTE_E5_HZ = 659.25;
const CHIME_NOTE_G5_HZ = 783.99;
const CERAMIC_CHIME_NOTES_HZ = [CHIME_NOTE_C5_HZ, CHIME_NOTE_E5_HZ, CHIME_NOTE_G5_HZ] as const;
const CHIME_NOTE_STAGGER_SEC = 0.09;
const CHIME_PEAK_GAIN = 0.055;
const CHIME_ATTACK_SEC = 0.02;
const CHIME_DECAY_SEC = 0.55;
const CHIME_STOP_SEC = 0.6;

const CAT_SLEEP_START_FREQ_HZ = 240;
const CAT_SLEEP_END_FREQ_HZ = 190;
const CAT_SLEEP_FREQ_RAMP_SEC = 0.32;
const CAT_SLEEP_PEAK_GAIN = 0.022;
const CAT_SLEEP_ATTACK_SEC = 0.08;
const CAT_SLEEP_DECAY_SEC = 0.35;
const CAT_SLEEP_STOP_SEC = 0.36;

const CAT_YAWN_START_FREQ_HZ = 520;
const CAT_YAWN_END_FREQ_HZ = 290;
const CAT_YAWN_FREQ_RAMP_SEC = 0.36;
const CAT_YAWN_PEAK_GAIN = 0.045;
const CAT_YAWN_ATTACK_SEC = 0.08;
const CAT_YAWN_DECAY_SEC = 0.4;
const CAT_YAWN_STOP_SEC = 0.42;

const CAT_PURR_START_FREQ_HZ = 380;
const CAT_PURR_MID_FREQ_HZ = 520;
const CAT_PURR_MID_RAMP_SEC = 0.14;
const CAT_PURR_END_FREQ_HZ = 420;
const CAT_PURR_END_RAMP_SEC = 0.28;
const CAT_PURR_START_GAIN = 0.032;
const CAT_PURR_DECAY_SEC = 0.32;
const CAT_PURR_STOP_SEC = 0.34;

const CAT_ANGRY_START_FREQ_HZ = 310;
const CAT_ANGRY_END_FREQ_HZ = 195;
const CAT_ANGRY_FREQ_RAMP_SEC = 0.18;
const CAT_ANGRY_START_GAIN = 0.032;
const CAT_ANGRY_DECAY_SEC = 0.21;
const CAT_ANGRY_STOP_SEC = 0.22;

const BAMBOO_CLACK_SECOND_OFFSET_SEC = 0.032;
const BAMBOO_CLACK_THIRD_OFFSET_SEC = 0.068;
const BAMBOO_CLACK_OFFSETS_SEC = [
  0,
  BAMBOO_CLACK_SECOND_OFFSET_SEC,
  BAMBOO_CLACK_THIRD_OFFSET_SEC,
] as const;
const BAMBOO_BASE_FREQ_HZ = 680;
const BAMBOO_FREQ_STEP_HZ = 145;
const BAMBOO_FREQ_JITTER_HZ = 120;
const BAMBOO_FREQ_DECAY_RATIO = 0.62;
const BAMBOO_FREQ_RAMP_SEC = 0.038;
const BAMBOO_FILTER_FREQ_HZ = 1150;
const BAMBOO_FILTER_Q = 2.4;
const BAMBOO_PEAK_GAIN = 0.048;
const BAMBOO_ATTACK_SEC = 0.006;
const BAMBOO_DECAY_SEC = 0.048;
const BAMBOO_STOP_SEC = 0.055;

let audioCtx: AudioContext | null = null;
let breezeGain: GainNode | null = null;
let breezeSource: AudioBufferSourceNode | null = null;
const isMuted = ref(true);

export function setMuted(muted: boolean): void {
  if (isMuted.value === muted) {
    return;
  }
  isMuted.value = muted;
  if (muted) {
    stopGentleBreeze();
  } else {
    startGentleBreeze();
  }
}

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!AudioContextClass) {
      return null;
    }
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }

  return audioCtx;
}

function startGentleBreeze() {
  const ctx = ensureAudioContext();

  if (!ctx || breezeSource) {
    return;
  }

  const bufferLength = ctx.sampleRate * BREEZE_BUFFER_SECONDS;
  const noiseBuffer = ctx.createBuffer(1, bufferLength, ctx.sampleRate);
  const channelData = noiseBuffer.getChannelData(0);
  let lastOut = 0;

  for (let i = 0; i < bufferLength; i++) {
    const white = Math.random() * 2 - 1;
    const nextOut = (lastOut + BREEZE_BROWN_NOISE_BLEND * white) / BREEZE_BROWN_NOISE_NORM;

    lastOut = nextOut;
    channelData[i] = nextOut * BREEZE_NOISE_GAIN;
  }

  const source = ctx.createBufferSource();

  source.buffer = noiseBuffer;
  source.loop = true;

  const filter = ctx.createBiquadFilter();

  filter.type = 'lowpass';
  filter.frequency.value = BREEZE_FILTER_FREQ_HZ;

  const gain = ctx.createGain();

  gain.gain.setValueAtTime(AUDIO_ENVELOPE_FLOOR_GAIN, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    BREEZE_FADE_IN_TARGET_GAIN,
    ctx.currentTime + BREEZE_FADE_IN_DURATION_SEC,
  );

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();

  breezeSource = source;
  breezeGain = gain;
}

function stopGentleBreeze() {
  if (!audioCtx || !breezeSource || !breezeGain) {
    return;
  }

  try {
    breezeGain.gain.exponentialRampToValueAtTime(
      BREEZE_FADE_OUT_MIN_GAIN,
      audioCtx.currentTime + BREEZE_FADE_OUT_DURATION_SEC,
    );
    const refSource = breezeSource;

    window.setTimeout(() => {
      try {
        refSource.stop();
      } catch {
        // 音源已停止，略過重複停止錯誤
      }
    }, BREEZE_STOP_CLEANUP_DELAY_MS);
  } catch {
    // 略過音訊環境狀態切換錯誤
  }

  breezeSource = null;
  breezeGain = null;
}

function playPaperTapSound(ctx: AudioContext) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(PAPER_TAP_START_FREQ_HZ, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(
    PAPER_TAP_END_FREQ_HZ,
    ctx.currentTime + PAPER_TAP_FREQ_RAMP_SEC,
  );

  gain.gain.setValueAtTime(PAPER_TAP_PEAK_GAIN, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    AUDIO_ENVELOPE_FLOOR_GAIN,
    ctx.currentTime + PAPER_TAP_GAIN_RAMP_SEC,
  );

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + PAPER_TAP_STOP_SEC);
}

function playCeramicChimeSound(ctx: AudioContext) {
  CERAMIC_CHIME_NOTES_HZ.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const startTime = ctx.currentTime + idx * CHIME_NOTE_STAGGER_SEC;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(AUDIO_ENVELOPE_FLOOR_GAIN, startTime);
    gain.gain.linearRampToValueAtTime(CHIME_PEAK_GAIN, startTime + CHIME_ATTACK_SEC);
    gain.gain.exponentialRampToValueAtTime(AUDIO_ENVELOPE_TAIL_GAIN, startTime + CHIME_DECAY_SEC);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + CHIME_STOP_SEC);
  });
}

function playCatReactionSound(ctx: AudioContext, mood: CatSoundMood) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  if (mood === 'sleep') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(CAT_SLEEP_START_FREQ_HZ, now);
    osc.frequency.exponentialRampToValueAtTime(CAT_SLEEP_END_FREQ_HZ, now + CAT_SLEEP_FREQ_RAMP_SEC);
    gain.gain.setValueAtTime(AUDIO_ENVELOPE_FLOOR_GAIN, now);
    gain.gain.linearRampToValueAtTime(CAT_SLEEP_PEAK_GAIN, now + CAT_SLEEP_ATTACK_SEC);
    gain.gain.exponentialRampToValueAtTime(AUDIO_ENVELOPE_TAIL_GAIN, now + CAT_SLEEP_DECAY_SEC);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + CAT_SLEEP_STOP_SEC);

    return;
  }

  if (mood === 'yawn') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(CAT_YAWN_START_FREQ_HZ, now);
    osc.frequency.exponentialRampToValueAtTime(CAT_YAWN_END_FREQ_HZ, now + CAT_YAWN_FREQ_RAMP_SEC);
    gain.gain.setValueAtTime(AUDIO_ENVELOPE_FLOOR_GAIN, now);
    gain.gain.linearRampToValueAtTime(CAT_YAWN_PEAK_GAIN, now + CAT_YAWN_ATTACK_SEC);
    gain.gain.exponentialRampToValueAtTime(AUDIO_ENVELOPE_TAIL_GAIN, now + CAT_YAWN_DECAY_SEC);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + CAT_YAWN_STOP_SEC);

    return;
  }

  if (mood === 'purr') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(CAT_PURR_START_FREQ_HZ, now);
    osc.frequency.exponentialRampToValueAtTime(CAT_PURR_MID_FREQ_HZ, now + CAT_PURR_MID_RAMP_SEC);
    osc.frequency.exponentialRampToValueAtTime(CAT_PURR_END_FREQ_HZ, now + CAT_PURR_END_RAMP_SEC);
    gain.gain.setValueAtTime(CAT_PURR_START_GAIN, now);
    gain.gain.exponentialRampToValueAtTime(AUDIO_ENVELOPE_TAIL_GAIN, now + CAT_PURR_DECAY_SEC);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + CAT_PURR_STOP_SEC);

    return;
  }

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(CAT_ANGRY_START_FREQ_HZ, now);
  osc.frequency.exponentialRampToValueAtTime(CAT_ANGRY_END_FREQ_HZ, now + CAT_ANGRY_FREQ_RAMP_SEC);
  gain.gain.setValueAtTime(CAT_ANGRY_START_GAIN, now);
  gain.gain.exponentialRampToValueAtTime(AUDIO_ENVELOPE_TAIL_GAIN, now + CAT_ANGRY_DECAY_SEC);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + CAT_ANGRY_STOP_SEC);
}

function playBambooRattleSound(ctx: AudioContext) {
  const now = ctx.currentTime;

  BAMBOO_CLACK_OFFSETS_SEC.forEach((offset, idx) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const baseFreq =
      BAMBOO_BASE_FREQ_HZ + idx * BAMBOO_FREQ_STEP_HZ + Math.random() * BAMBOO_FREQ_JITTER_HZ;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now + offset);
    osc.frequency.exponentialRampToValueAtTime(
      baseFreq * BAMBOO_FREQ_DECAY_RATIO,
      now + offset + BAMBOO_FREQ_RAMP_SEC,
    );

    filter.type = 'bandpass';
    filter.frequency.value = BAMBOO_FILTER_FREQ_HZ;
    filter.Q.value = BAMBOO_FILTER_Q;

    gain.gain.setValueAtTime(AUDIO_ENVELOPE_FLOOR_GAIN, now + offset);
    gain.gain.linearRampToValueAtTime(BAMBOO_PEAK_GAIN, now + offset + BAMBOO_ATTACK_SEC);
    gain.gain.exponentialRampToValueAtTime(
      AUDIO_ENVELOPE_TAIL_GAIN,
      now + offset + BAMBOO_DECAY_SEC,
    );

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + BAMBOO_STOP_SEC);
  });
}

function runIfSoundEnabled(isEnabled: boolean, callback: (ctx: AudioContext) => void) {
  if (!isEnabled) {
    return;
  }
  const ctx = ensureAudioContext();

  if (!ctx) {
    return;
  }
  callback(ctx);
}

export function useSoundEngine() {
  return {
    isMuted,
    setMuted,
    playPaperTap: () => runIfSoundEnabled(!isMuted.value, playPaperTapSound),
    playCeramicChime: () => runIfSoundEnabled(!isMuted.value, playCeramicChimeSound),
    playCatReaction: (mood: CatSoundMood) =>
      runIfSoundEnabled(!isMuted.value, (ctx) => playCatReactionSound(ctx, mood)),
    playBambooRattle: () => runIfSoundEnabled(!isMuted.value, playBambooRattleSound),
  };
}

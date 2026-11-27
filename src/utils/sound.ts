type SoundEffect = 'click' | 'move' | 'correct' | 'wrong' | 'eat' | 'win' | 'gameover' | 'draw';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainValue = 0.08,
  delay = 0
) {
  const startTime = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainValue, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function playSound(effect: SoundEffect, muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (effect) {
    case 'click':
      playTone(ctx, 520, 0.055, 'triangle', 0.05);
      break;
    case 'move':
      playTone(ctx, 380, 0.065, 'sine', 0.06);
      break;
    case 'eat':
      playTone(ctx, 587.33, 0.07, 'sine', 0.07, 0);
      playTone(ctx, 880, 0.09, 'sine', 0.07, 0.045);
      break;
    case 'correct':
      playTone(ctx, 523.25, 0.1, 'triangle', 0.07, 0);
      playTone(ctx, 659.25, 0.14, 'triangle', 0.07, 0.07);
      break;
    case 'wrong':
      playTone(ctx, 260, 0.12, 'sawtooth', 0.04, 0);
      playTone(ctx, 210, 0.16, 'sawtooth', 0.04, 0.08);
      break;
    case 'draw':
      playTone(ctx, 440, 0.11, 'sine', 0.05, 0);
      playTone(ctx, 440, 0.14, 'sine', 0.04, 0.12);
      break;
    case 'win':
      playTone(ctx, 523.25, 0.12, 'triangle', 0.07, 0);
      playTone(ctx, 659.25, 0.12, 'triangle', 0.07, 0.09);
      playTone(ctx, 783.99, 0.22, 'triangle', 0.08, 0.18);
      break;
    case 'gameover':
      playTone(ctx, 349.23, 0.14, 'triangle', 0.06, 0);
      playTone(ctx, 293.66, 0.14, 'triangle', 0.06, 0.11);
      playTone(ctx, 220, 0.26, 'triangle', 0.06, 0.22);
      break;
  }
}

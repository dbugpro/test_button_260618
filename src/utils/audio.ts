/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Simple, robust synthesizer engine for tactile button feedback
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export type SoundType = 'click' | 'pop' | 'sweep' | 'synth' | 'none';

export function playButtonSound(type: SoundType, frequency = 440) {
  const ctx = getAudioContext();
  if (!ctx) return;

  // Make sure we are in running state
  if (ctx.state === 'suspended') {
    ctx.resume();
  }

  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  const now = ctx.currentTime;

  switch (type) {
    case 'click':
      // Very short high-damped noise spike for mechanical keyboard style sound
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(frequency * 0.8, now);
      osc.frequency.exponentialRampToValueAtTime(100, now + 0.05);
      gainNode.gain.setValueAtTime(0.3, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.06);
      break;

    case 'pop':
      // Bubble / liquid pop sound
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, now);
      osc.frequency.exponentialRampToValueAtTime(frequency * 2.2, now + 0.08);
      gainNode.gain.setValueAtTime(0.25, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.09);
      break;

    case 'sweep':
      // Sci-fi high-pitch upward sweep
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency * 0.4, now);
      osc.frequency.exponentialRampToValueAtTime(frequency * 3, now + 0.2);
      gainNode.gain.setValueAtTime(0.15, now);
      gainNode.gain.linearRampToValueAtTime(0.05, now + 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.21);
      break;

    case 'synth':
      // Saturated deep analog feel
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(frequency * 0.5, now);
      osc.frequency.exponentialRampToValueAtTime(frequency * 0.2, now + 0.15);
      
      // Simple custom low-pass filter simulator
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, now);
      filter.frequency.exponentialRampToValueAtTime(100, now + 0.15);
      
      osc.disconnect(gainNode);
      osc.connect(filter);
      filter.connect(gainNode);

      gainNode.gain.setValueAtTime(0.2, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
      break;

    case 'none':
    default:
      // Play nothing
      break;
  }
}

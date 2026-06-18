/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SoundType } from './utils/audio';

export type ButtonTheme = 
  | 'slate' 
  | 'cyber' 
  | 'sunset' 
  | 'emerald' 
  | 'retro' 
  | 'minimal'
  | 'glam';

export type ButtonShape = 'pill' | 'rounded' | 'square' | 'circle';

export type GlowIntensity = 'none' | 'subtle' | 'bloom' | 'strobe';

export type AnimationStyle = 'elastic' | 'smooth' | 'bouncy' | 'rigid';

export interface ButtonConfig {
  text: string;
  theme: ButtonTheme;
  shape: ButtonShape;
  glow: GlowIntensity;
  animation: AnimationStyle;
  soundType: SoundType;
  soundFrequency: number;
  particlesEnabled: boolean;
  vibrationEnabled: boolean;
  fontSize: 'sm' | 'base' | 'lg' | 'xl' | '2xl';
  borderWidth: '0' | '1' | '2' | '4';
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  speedX: number;
  speedY: number;
  rotation: number;
  targetScale: number;
  lifecycle: number; // 0 to 1
}

export interface MetricStats {
  totalClicks: number;
  doubleClicks: number;
  tripleClicks: number;
  maxCps: number;
  currentCps: number;
  longestHoldMs: number;
  recentClicks: Array<{ time: number }>;
  streakCount: number;
  totalEnergyReleased: number; // calculated visual unit
}

export interface ClickHistoryEvent {
  id: string;
  timestamp: string;
  durationMs: number;
  speedCps: number;
  theme: ButtonTheme;
  energy: number;
}

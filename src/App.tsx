/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Volume2, 
  Flame, 
  RotateCcw, 
  Sliders, 
  Info, 
  Play, 
  Settings, 
  Fingerprint, 
  Zap, 
  Activity, 
  Hand,
  Disc,
  HelpCircle,
  ToggleLeft,
  Tv,
  FileCode,
  Music4
} from 'lucide-react';

import { playButtonSound, SoundType } from './utils/audio';
import { 
  ButtonTheme, 
  ButtonShape, 
  GlowIntensity, 
  AnimationStyle, 
  ButtonConfig, 
  Particle, 
  MetricStats, 
  ClickHistoryEvent 
} from './types';
import { MetricCard } from './components/MetricCard';
import { HistoryLog } from './components/HistoryLog';
import { ButtonParticleGroup } from './components/ButtonParticleGroup';

const PRESETS: Array<{ name: string; desc: string; config: ButtonConfig }> = [
  {
    name: "Cyberpunk Overdrive",
    desc: "Vibrant high-contrast laser gradients with electric strobe effects.",
    config: {
      text: "⚡ SUPERCHARGE",
      theme: "cyber",
      shape: "rounded",
      glow: "strobe",
      animation: "elastic",
      soundType: "sweep",
      soundFrequency: 680,
      particlesEnabled: true,
      vibrationEnabled: true,
      fontSize: "lg",
      borderWidth: "2",
    }
  },
  {
    name: "Mechanical Blues",
    desc: "The vintage feel of a highly tactile clicky keyboard switch.",
    config: {
      text: "ENTER FEED",
      theme: "slate",
      shape: "square",
      glow: "subtle",
      animation: "rigid",
      soundType: "click",
      soundFrequency: 820,
      particlesEnabled: true,
      vibrationEnabled: false,
      fontSize: "base",
      borderWidth: "1",
    }
  },
  {
    name: "Liquid Amber Pop",
    desc: "A warm, smooth round bubble popping under high pressure.",
    config: {
      text: "🫧 POP BUBBLE",
      theme: "sunset",
      shape: "circle",
      glow: "bloom",
      animation: "bouncy",
      soundType: "pop",
      soundFrequency: 450,
      particlesEnabled: true,
      vibrationEnabled: true,
      fontSize: "base",
      borderWidth: "0",
    }
  },
  {
    name: "Faded Jade Glass",
    desc: "Translucent high-end glassmorphism with an organic spring vibe.",
    config: {
      text: "TOUCH GLASS",
      theme: "emerald",
      shape: "pill",
      glow: "bloom",
      animation: "smooth",
      soundType: "pop",
      soundFrequency: 520,
      particlesEnabled: true,
      vibrationEnabled: false,
      fontSize: "sm",
      borderWidth: "2",
    }
  },
  {
    name: "Retro Terminal",
    desc: "Monochromatic scanline cathode green clicker for command-line geeks.",
    config: {
      text: "[ SYS_TEST_IMPULSE ]",
      theme: "retro",
      shape: "square",
      glow: "subtle",
      animation: "rigid",
      soundType: "synth",
      soundFrequency: 220,
      particlesEnabled: false,
      vibrationEnabled: false,
      fontSize: "sm",
      borderWidth: "1",
    }
  },
  {
    name: "Pure Premium Matte",
    desc: "Understated minimalist chalk-white on pitch-black design.",
    config: {
      text: "Perform action",
      theme: "minimal",
      shape: "rounded",
      glow: "none",
      animation: "smooth",
      soundType: "none",
      soundFrequency: 440,
      particlesEnabled: false,
      vibrationEnabled: false,
      fontSize: "base",
      borderWidth: "2",
    }
  },
  {
    name: "Cosmic Nebula Glitter",
    desc: "Shimmering purple and golden metallic dust burst.",
    config: {
      text: "✨ CRITICAL STRIKE",
      theme: "glam",
      shape: "pill",
      glow: "strobe",
      animation: "bouncy",
      soundType: "synth",
      soundFrequency: 880,
      particlesEnabled: true,
      vibrationEnabled: true,
      fontSize: "xl",
      borderWidth: "4",
    }
  }
];

export default function App() {
  // Preset or customized state configuration
  const [config, setConfig] = useState<ButtonConfig>(PRESETS[0].config);
  const [customText, setCustomText] = useState("");

  // Statistics tracker
  const [stats, setStats] = useState<MetricStats>({
    totalClicks: 0,
    doubleClicks: 0,
    tripleClicks: 0,
    maxCps: 0,
    currentCps: 0,
    longestHoldMs: 0,
    recentClicks: [],
    streakCount: 0,
    totalEnergyReleased: 0
  });

  // Telemetry logs
  const [logs, setLogs] = useState<ClickHistoryEvent[]>([]);

  // Particle list
  const [particles, setParticles] = useState<Particle[]>([]);
  const particleIdCounter = useRef(0);

  // Interaction times for tracking hold duration & clicks
  const [isPressing, setIsPressing] = useState(false);
  const pressStartTime = useRef<number | null>(null);
  const lastClickTime = useRef<number>(0);
  const clickStreakTimeout = useRef<NodeJS.Timeout | null>(null);

  // UI state variables
  const [activePresetIndex, setActivePresetIndex] = useState<number>(0);
  const [vibrationBlocked, setVibrationBlocked] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Clean particles on life-cycle ticker
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const updateParticles = (time: number) => {
      setParticles((prev) => {
        if (prev.length === 0) return prev;
        // Age particles and remove when dead
        return prev
          .map((p) => ({
            ...p,
            lifecycle: p.lifecycle - 0.04, // slide downstream
          }))
          .filter((p) => p.lifecycle > 0);
      });
      animationFrameId = requestAnimationFrame(updateParticles);
    };

    animationFrameId = requestAnimationFrame(updateParticles);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  // Slide-window click rate calculations (executed every 200ms)
  useEffect(() => {
    const handleCpsCalculation = () => {
      const now = Date.now();
      setStats((prev) => {
        // filter out clicks older than 1 second
        const activeClicks = prev.recentClicks.filter((c) => now - c.time < 1000);
        const currentSpeed = activeClicks.length;
        const newMaxCps = Math.max(prev.maxCps, currentSpeed);
        
        let decayStreak = prev.streakCount;
        // decay streak if not clicked for 1.8 seconds
        if (prev.recentClicks.length > 0) {
          const lastRegisteredClick = prev.recentClicks[prev.recentClicks.length - 1].time;
          if (now - lastRegisteredClick > 1800) {
            decayStreak = 0;
          }
        }

        return {
          ...prev,
          recentClicks: activeClicks,
          currentCps: currentSpeed,
          maxCps: newMaxCps,
          streakCount: decayStreak
        };
      });
    };

    const intervalId = setInterval(handleCpsCalculation, 200);
    return () => clearInterval(intervalId);
  }, []);

  // Handle Preset Selection
  const applyPreset = useCallback((presetIndex: number) => {
    setConfig(PRESETS[presetIndex].config);
    setCustomText(PRESETS[presetIndex].config.text);
    setActivePresetIndex(presetIndex);

    // Warm touch telemetry event
    const nowStr = new Date().toLocaleTimeString();
    setLogs((prev) => [
      {
        id: `preset-${Date.now()}`,
        timestamp: nowStr,
        durationMs: 0,
        speedCps: 0,
        theme: PRESETS[presetIndex].config.theme,
        energy: 5,
      },
      ...prev.slice(0, 49),
    ]);
  }, []);

  // Update specific configuration key
  const updateConfig = (key: keyof ButtonConfig, value: any) => {
    setConfig((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'text') {
        setCustomText(value);
      }
      return next;
    });
    // Break active preset index if modified manually
    setActivePresetIndex(-1);
  };

  // Helper colors for particle outbursts based on active theme
  const getThemeParticleColors = (theme: ButtonTheme): string[] => {
    switch (theme) {
      case 'cyber':
        return ['#22d3ee', '#ec4899', '#a855f7', '#3b82f6'];
      case 'sunset':
        return ['#f97316', '#ef4444', '#f59e0b', '#dc2626'];
      case 'emerald':
        return ['#34d399', '#10b981', '#059669', '#6ee7b7'];
      case 'retro':
        return ['#f59e0b', '#d97706', '#b45309', '#fef3c7'];
      case 'minimal':
        return ['#94a3b8', '#cbd5e1', '#e2e8f0', '#64748b'];
      case 'glam':
        return ['#a855f7', '#fbbf24', '#f43f5e', '#d946ef'];
      case 'slate':
      default:
        return ['#64748b', '#475569', '#334155', '#94a3b8'];
    }
  };

  // Button Action Click Handler
  const handleButtonPressStart = (event: React.MouseEvent<HTMLButtonElement> | React.TouchEvent<HTMLButtonElement>) => {
    // Prevent duplicate firing on touches
    if (event.type === 'touchstart') {
      event.preventDefault();
    }
    
    pressStartTime.current = Date.now();
    setIsPressing(true);

    // Dynamic Haptic Feedback
    if (config.vibrationEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(20);
      } catch (err) {
        setVibrationBlocked(true);
      }
    }
  };

  const handleButtonPressEnd = (event: React.MouseEvent<HTMLButtonElement> | React.TouchEvent<HTMLButtonElement>) => {
    // Prevent duplicate firing on touches
    if (event.type === 'touchend') {
      event.preventDefault();
    }

    if (!pressStartTime.current) return;
    setIsPressing(false);

    const now = Date.now();
    const duration = now - pressStartTime.current;
    pressStartTime.current = null;

    // Evaluate click multi-rate
    const timeSinceLast = now - lastClickTime.current;
    lastClickTime.current = now;

    let clickType: 'single' | 'double' | 'triple' = 'single';
    let addedDouble = 0;
    let addedTriple = 0;

    if (timeSinceLast < 250) {
      clickType = 'triple';
      addedTriple = 1;
    } else if (timeSinceLast < 450) {
      clickType = 'double';
      addedDouble = 1;
    }

    // Play Custom Synthesized sound
    // Note: Pitch increases marginally when stacking high speed clicks
    const pitchOffset = Math.min(stats.currentCps * 25, 300);
    playButtonSound(config.soundType, config.soundFrequency + pitchOffset);

    // Calculate energy allocation
    const calculatedEnergy = Math.round(
      (duration > 10 ? Math.min(duration / 4, 150) : 10) + 
      (stats.currentCps * 2) + 
      (clickType === 'triple' ? 30 : clickType === 'double' ? 15 : 0)
    );

    // Track state stats
    setStats((prev) => {
      const nextRecent = [...prev.recentClicks, { time: now }];
      const nextCps = nextRecent.filter((c) => now - c.time < 1000).length;
      
      return {
        ...prev,
        totalClicks: prev.totalClicks + 1,
        doubleClicks: prev.doubleClicks + addedDouble,
        tripleClicks: prev.tripleClicks + addedTriple,
        streakCount: prev.streakCount + 1,
        totalEnergyReleased: prev.totalEnergyReleased + calculatedEnergy,
        recentClicks: nextRecent,
        currentCps: nextCps,
        longestHoldMs: Math.max(prev.longestHoldMs, duration)
      };
    });

    // Populate particles if triggered
    if (config.particlesEnabled) {
      const colors = getThemeParticleColors(config.theme);
      
      // Determine click coordinate relative to button container or default center
      // For precision, try client coords or generate random vectors
      const numParticles = clickType === 'triple' ? 14 : clickType === 'double' ? 10 : 7;
      const newParticles: Particle[] = [];

      for (let i = 0; i < numParticles; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speedMultiplier = 0.4 + Math.random() * 0.9;
        
        newParticles.push({
          id: particleIdCounter.current++,
          x: 50 + (Math.random() - 0.5) * 40, // spread near parent center (percentage %)
          y: 50 + (Math.random() - 0.5) * 40,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 4 + Math.floor(Math.random() * 12),
          speedX: Math.cos(angle) * speedMultiplier,
          speedY: Math.sin(angle) * speedMultiplier,
          rotation: Math.random() * 360,
          targetScale: 0.8 + Math.random() * 1.5,
          lifecycle: 1.0, // starts full
        });
      }

      setParticles((prev) => [...prev, ...newParticles]);
    }

    // Add Telemetry Log Output
    const logTimestamp = new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }) + `.${String(now % 1000).padStart(3, '0')}`;

    const newLogEvent: ClickHistoryEvent = {
      id: `click-${now}-${Math.random()}`,
      timestamp: logTimestamp,
      durationMs: duration,
      speedCps: stats.currentCps + 1,
      theme: config.theme,
      energy: calculatedEnergy,
    };

    setLogs((prev) => [newLogEvent, ...prev.slice(0, 49)]);
  };

  // Reset metrics
  const triggerReset = () => {
    setStats({
      totalClicks: 0,
      doubleClicks: 0,
      tripleClicks: 0,
      maxCps: 0,
      currentCps: 0,
      longestHoldMs: 0,
      recentClicks: [],
      streakCount: 0,
      totalEnergyReleased: 0,
    });
    setLogs([]);
    setParticles([]);
  };

  // Determine button graphic classes based on configured attributes
  const getButtonShapeClass = (shape: ButtonShape) => {
    switch (shape) {
      case 'pill': return 'rounded-full px-10 py-5';
      case 'square': return 'rounded-none px-8 py-5';
      case 'circle': return 'rounded-full h-32 w-32 flex items-center justify-center p-0';
      case 'rounded':
      default: return 'rounded-2xl px-8 py-5';
    }
  };

  const getButtonFontSizeClass = (size: string) => {
    switch (size) {
      case 'sm': return 'text-xs tracking-wider';
      case 'lg': return 'text-lg';
      case 'xl': return 'text-xl font-bold';
      case '2xl': return 'text-2xl font-black tracking-widest';
      case 'base':
      default: return 'text-base';
    }
  };

  const getButtonBorderClass = (width: string) => {
    switch (width) {
      case '0': return 'border-0';
      case '1': return 'border';
      case '4': return 'border-4';
      case '2':
      default: return 'border-2';
    }
  };

  const getButtonThemeClasses = (theme: ButtonTheme) => {
    switch (theme) {
      case 'cyber':
        return 'bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black tracking-wide border-fuchsia-400/80 shadow-[0_4px_20px_rgba(236,72,153,0.35)]';
      case 'sunset':
        return 'bg-gradient-to-tr from-amber-500 via-orange-600 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-extrabold border-orange-400/40 shadow-[0_4px_15px_rgba(249,115,22,0.35)]';
      case 'emerald':
        return 'bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-400 font-bold border-emerald-500/50 backdrop-blur-md shadow-[0_0_15px_rgba(16,185,129,0.15)]';
      case 'retro':
        return 'bg-black text-[#39ff14] border-[#39ff14]/70 font-mono tracking-widest hover:bg-[#39ff14]/10 shadow-[0_0_12px_rgba(57,255,20,0.25)]';
      case 'minimal':
        return 'bg-white hover:bg-neutral-100 text-neutral-950 font-semibold border-neutral-200 shadow-md';
      case 'glam':
        return 'bg-gradient-to-r from-violet-600 via-deep-purple-500 to-amber-500 text-white font-black border-amber-400 hover:shadow-[0_0_25px_rgba(251,191,36,0.5)]';
      case 'slate':
      default:
        return 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700 shadow-lg';
    }
  };

  const getButtonGlowClass = (glow: GlowIntensity) => {
    switch (glow) {
      case 'subtle':
        return 'shadow-inner group-hover:blur-sm opacity-40';
      case 'bloom':
        return 'shadow-[0_0_25px_currentColor] opacity-60';
      case 'strobe':
        return 'shadow-[0_0_35px_currentColor] animate-pulse opacity-85';
      case 'none':
      default:
        return 'opacity-0';
    }
  };

  // Physical motion animations
  const getAnimationProps = (style: AnimationStyle) => {
    switch (style) {
      case 'elastic':
        return {
          whileHover: { scale: 1.07 },
          whileTap: { scale: 0.92, rotate: -1.5 },
          transition: { type: "spring", stiffness: 450, damping: 10 }
        };
      case 'bouncy':
        return {
          whileHover: { scale: 1.05, y: -4 },
          whileTap: { scale: 0.88 },
          transition: { type: "spring", stiffness: 300, damping: 12 }
        };
      case 'rigid':
        return {
          whileHover: { scale: 1.01 },
          whileTap: { scale: 0.97 },
          transition: { duration: 0.05, ease: "linear" }
        };
      case 'smooth':
      default:
        return {
          whileHover: { scale: 1.03 },
          whileTap: { scale: 0.95 },
          transition: { type: "spring", stiffness: 200, damping: 20 }
        };
    }
  };

  // Gauge filling logic
  const speedRatio = Math.min((stats.currentCps / 8) * 100, 100);
  const isSupercharged = stats.currentCps >= 6;

  return (
    <div id="main-container" className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white flex flex-col items-center">
      
      {/* Header Bar */}
      <header id="app-header" className="w-full border-b border-slate-900 bg-slate-950/70 py-4 px-6 sticky top-0 backdrop-blur-md z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-fuchsia-500 to-amber-500 p-[1.5px] flex items-center justify-center shadow-lg">
              <div className="h-full w-full rounded-[10px] bg-slate-950 flex items-center justify-center">
                <Fingerprint size={20} className="text-indigo-400 group-hover:scale-110 duration-200" />
              </div>
            </div>
            <div>
              <h1 className="font-sans text-base font-bold tracking-tight text-white flex items-center gap-2">
                Test Button Workspace
                <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/20 font-mono font-medium">
                  v2.5_Stable
                </span>
              </h1>
              <p className="text-xs text-slate-400">High-fidelity tactile test bench and sound synthesizer</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowHelp(!showHelp)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/40 px-3 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition"
            >
              <HelpCircle size={14} />
              <span>{showHelp ? "Settings Panel" : "Bench Manual"}</span>
            </button>
            <button
              onClick={triggerReset}
              className="flex items-center gap-1.5 rounded-lg border border-rose-900/30 bg-rose-950/10 px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition"
              title="Reset metrics state"
            >
              <RotateCcw size={14} />
              <span>Reset State</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main id="workspace-layout" className="w-full max-w-7xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-stretch">
        
        {/* Left Side: Preset and custom controls (Grid col span 4) */}
        {!showHelp ? (
          <div id="controls-panel" className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Quick Presets Selector */}
            <div className="rounded-2xl border border-slate-900 bg-slate-900/30 p-5 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#39ff14] flex items-center gap-2">
                <Zap size={14} /> Preset Signal Generatrices
              </h2>
              
              <div className="grid grid-cols-1 gap-2 max-h-[220px] overflow-y-auto pr-1">
                {PRESETS.map((preset, idx) => {
                  const isActive = activePresetIndex === idx;
                  return (
                    <button
                      key={preset.name}
                      onClick={() => applyPreset(idx)}
                      className={`w-full text-left p-2.5 rounded-xl border transition-all flex flex-col gap-1 ${
                        isActive 
                          ? 'bg-slate-800/80 border-indigo-500/50 shadow-[0_0_12px_rgba(99,102,241,0.15)]' 
                          : 'bg-slate-900/45 border-slate-900 hover:border-slate-800 hover:bg-slate-900/70'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-sans text-xs font-bold text-slate-100">{preset.name}</span>
                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                        )}
                      </div>
                      <span className="font-sans text-[10px] text-slate-400 line-clamp-1">{preset.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* In-depth Mechanical Configurator */}
            <div className="flex-1 rounded-2xl border border-slate-900 bg-slate-900/30 p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-400 flex items-center gap-2">
                  <Sliders size={14} /> Tactile Hardware Config.
                </h2>
                <span className="font-mono text-[9px] text-slate-500">CUSTOMIZER</span>
              </div>

              {/* Custom Label Text */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider">Button Engraving Text</label>
                <input
                  type="text"
                  value={customText}
                  onChange={(e) => updateConfig('text', e.target.value)}
                  placeholder="CLICK ME"
                  maxLength={18}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              {/* Theme & Palette Selector */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider">Theme Profile</label>
                  <select
                    value={config.theme}
                    onChange={(e) => updateConfig('theme', e.target.value as ButtonTheme)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="slate">Slate Metal</option>
                    <option value="cyber">Cyberpunk Multi</option>
                    <option value="sunset">Sunset Heat</option>
                    <option value="emerald">Emerald Glass</option>
                    <option value="retro">Green Terminal</option>
                    <option value="minimal">Plain Minimal</option>
                    <option value="glam">Nebula Glam</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider">Button Outline Size</label>
                  <select
                    value={config.borderWidth}
                    onChange={(e) => updateConfig('borderWidth', e.target.value)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="0">Borderless (0px)</option>
                    <option value="1">Thin (1px)</option>
                    <option value="2">Medium (2px)</option>
                    <option value="4">Thick (4px)</option>
                  </select>
                </div>
              </div>

              {/* Physics & Shape Controls */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider">Ergomeric Shape</label>
                  <select
                    value={config.shape}
                    onChange={(e) => updateConfig('shape', e.target.value as ButtonShape)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="rounded">Rounded Corners</option>
                    <option value="pill">Fluid Pill</option>
                    <option value="square">Raw Industrial</option>
                    <option value="circle">Perfect Circle</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider">Haptic Springs</label>
                  <select
                    value={config.animation}
                    onChange={(e) => updateConfig('animation', e.target.value as AnimationStyle)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2 py-1.5 text-xs text-slate-300 focus:outline-none"
                  >
                    <option value="smooth">Smooth damp</option>
                    <option value="elastic">Hyper Elastic</option>
                    <option value="bouncy">Bouncy rebound</option>
                    <option value="rigid">Rigid Snapshot</option>
                  </select>
                </div>
              </div>

              {/* Glow Intensity & Size */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider">Glow Flare</label>
                  <select
                    value={config.glow}
                    onChange={(e) => updateConfig('glow', e.target.value as GlowIntensity)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2 py-1.5 text-xs text-slate-300 focus:outline-none"
                  >
                    <option value="none">No Glow</option>
                    <option value="subtle">Subtle halo</option>
                    <option value="bloom">Bloom aura</option>
                    <option value="strobe">Strobe pulse</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider">Font Frame Size</label>
                  <select
                    value={config.fontSize}
                    onChange={(e) => updateConfig('fontSize', e.target.value)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2 py-1.5 text-xs text-slate-300 focus:outline-none"
                  >
                    <option value="sm">Small text</option>
                    <option value="base">Normal text</option>
                    <option value="lg">Large title</option>
                    <option value="xl">X-Large label</option>
                    <option value="2xl">Retro Header</option>
                  </select>
                </div>
              </div>

              {/* Synthesizer Signal Wave Config */}
              <div className="border-t border-slate-900/60 pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1">
                    <Music4 size={12} /> Audio Synthesis Preset
                  </span>
                  <span className="font-mono text-[9px] text-slate-600">44.1kHz PCM</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider">Acoustic Signal</label>
                    <select
                      value={config.soundType}
                      onChange={(e) => updateConfig('soundType', e.target.value as SoundType)}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2 py-1.5 text-xs text-slate-300 focus:outline-none"
                    >
                      <option value="click">Click switch</option>
                      <option value="pop">Liquid Pop</option>
                      <option value="sweep">Fuzz Sweep</option>
                      <option value="synth">Analog Saw</option>
                      <option value="none">Muted (Silent)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider">Frequency</label>
                      <span className="font-mono text-[9px] text-amber-500 font-bold">{config.soundFrequency}Hz</span>
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={1500}
                      step={10}
                      value={config.soundFrequency}
                      onChange={(e) => updateConfig('soundFrequency', parseInt(e.target.value))}
                      className="w-full accent-indigo-500 h-1 bg-slate-950 rounded cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Extra toggles */}
              <div className="border-t border-slate-900/60 pt-4 grid grid-cols-2 gap-4">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={config.particlesEnabled}
                    onChange={(e) => updateConfig('particlesEnabled', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-8 h-4 bg-slate-950 rounded-full peer peer-checked:bg-emerald-500 relative transition-colors duration-200">
                    <div className="absolute top-0.5 left-0.5 bg-slate-400 peer-checked:bg-white w-3 h-3 rounded-full transition-transform duration-200 peer-checked:translate-x-4" 
                         style={{ transform: config.particlesEnabled ? 'translateX(16px)' : 'translateX(0px)' }} />
                  </div>
                  <span className="text-[10px] font-medium text-slate-400 group-hover:text-slate-300 transition uppercase tracking-wider">Sparks FX</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={config.vibrationEnabled}
                    onChange={(e) => updateConfig('vibrationEnabled', e.target.checked)}
                    disabled={vibrationBlocked}
                    className="sr-only peer"
                  />
                  <div className={`w-8 h-4 bg-slate-950 rounded-full ${vibrationBlocked ? 'opacity-40 cursor-not-allowed' : 'peer-checked:bg-amber-500'} relative transition-colors duration-200`}>
                    <div className="absolute top-0.5 left-0.5 bg-slate-400 w-3 h-3 rounded-full transition-transform duration-200"
                         style={{ transform: config.vibrationEnabled && !vibrationBlocked ? 'translateX(16px)' : 'translateX(0px)' }} />
                  </div>
                  <span className="text-[10px] font-medium text-slate-400 group-hover:text-slate-300 transition uppercase tracking-wider">
                    {vibrationBlocked ? "No Vibe" : "Haptics"}
                  </span>
                </label>
              </div>

            </div>
          </div>
        ) : (
          /* Manual bench guide when ShowHelp is toggled active */
          <div id="help-panel" className="lg:col-span-4 flex flex-col rounded-2xl border border-slate-900 bg-slate-900/30 p-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#39ff14] flex items-center gap-2">
              <Info size={14} /> Button Test Guidelines
            </h2>
            
            <div className="text-xs text-slate-300 space-y-3 font-sans leading-relaxed">
              <p>
                Welcome to the high-fidelity button verification workbench. This simulator measures mechanical resistance, speed latency, clicking energy output, and custom synthesizer acoustics.
              </p>
              
              <div className="border-l-2 border-indigo-500 pl-3 py-1 space-y-1.5 bg-indigo-500/5 rounded-r">
                <p className="font-bold text-white text-[11px]">How Click Energy is Computed:</p>
                <p className="text-[10px] text-slate-400">
                  Energy = Hold Duration + Click Frequency (CPS) + Multitap Multipliers (Double / Triple bursts).
                </p>
              </div>

              <div className="space-y-1 text-slate-400 text-[11px]">
                <p className="font-bold text-slate-300 uppercase tracking-wide">Key Telemetry Metrics:</p>
                <ul className="list-disc list-inside space-y-1 pl-1">
                  <li><strong>CPS Rate:</strong> Live clicks registered in the sliding 1s window.</li>
                  <li><strong>Streaks:</strong> Resets when button remains untouched for over 1.8 seconds.</li>
                  <li><strong>Supercharge Mode:</strong> Ignites when you exceed 6.0 clicks per second.</li>
                  <li><strong>Synth Pitch:</strong> Dynamically elevates with faster rhythmic clicks.</li>
                </ul>
              </div>

              <p className="text-[10px] text-amber-500 font-mono">
                * Simulated click vibration uses standard navigator.vibrate. In nested sandboxes, the browser blocks standard device vibrating hardware.
              </p>

              <button
                onClick={() => setShowHelp(false)}
                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-xl text-xs transition"
              >
                Close Manual & Edit Custom Button
              </button>
            </div>
          </div>
        )}

        {/* Center Sandbox: Giant Satisfying Button Stage & Gauges (Grid col span 5) */}
        <div id="sandbox-stage" className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Main Visualizer Playground Canvas */}
          <div className="flex-1 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-900 relative p-6 flex flex-col items-center justify-between overflow-visible min-h-[420px] shadow-2xl">
            
            {/* Ambient Background Grid Pattern overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#020617_1px,transparent_1px),linear-gradient(to_bottom,#020617_1px,transparent_1px)] bg-[size:24px_24px] rounded-2xl opacity-40 pointer-events-none" />

            {/* Glowing background halo of active button color theme */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full blur-[120px] opacity-20 pointer-events-none transition-all duration-300"
              style={{
                backgroundColor: 
                  config.theme === 'cyber' ? '#ec4899' :
                  config.theme === 'sunset' ? '#ea580c' :
                  config.theme === 'emerald' ? '#10b981' :
                  config.theme === 'retro' ? '#22c55e' :
                  config.theme === 'minimal' ? '#ffffff' :
                  config.theme === 'glam' ? '#a855f7' : '#475569'
              }}
            />

            {/* Top Stat: Velocity fire indicator */}
            <div className="w-full space-y-1.5 relative z-10">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                  <Activity size={12} className="text-emerald-500 animate-pulse" /> Clicking Velocity Meter
                </span>
                <AnimatePresence mode="wait">
                  {isSupercharged ? (
                    <motion.span
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1, rotate: [0, -5, 5, 0] }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      className="text-[10px] font-black uppercase bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-500 text-white rounded px-2 py-0.5 border border-amber-300/30 animate-bounce"
                    >
                      🔥 Supercharged!
                    </motion.span>
                  ) : (
                    <span className="text-[10px] font-mono text-slate-500 font-bold">
                      {stats.currentCps.toFixed(1)} CPS
                    </span>
                  )}
                </AnimatePresence>
              </div>

              {/* Thermal Fire-Meter Slider representation */}
              <div className="w-full h-2.5 rounded-full bg-slate-950 p-[2px] border border-slate-900 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${ speedRatio }%` }}
                  transition={{ type: "tween", ease: "easeOut", duration: 0.1 }}
                  className={`h-full rounded-full ${
                    isSupercharged 
                      ? 'bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-500 shadow-[0_0_8px_rgba(236,72,153,0.5)]' 
                      : 'bg-indigo-500'
                  }`}
                />
              </div>
            </div>

            {/* Giant Centered Trigger Sandbox with state particles boundary */}
            <div className="w-full flex-1 flex items-center justify-center relative overflow-visible py-12">
              
              <div className="relative overflow-visible p-12">
                
                {/* Active Dynamic Glow Shadow underlayer */}
                <span 
                  style={{
                    backgroundColor: 
                      config.theme === 'cyber' ? '#d946ef' :
                      config.theme === 'sunset' ? '#ea580c' :
                      config.theme === 'emerald' ? '#10b981' :
                      config.theme === 'retro' ? '#22c55e' :
                      config.theme === 'minimal' ? '#94a3b8' :
                      config.theme === 'glam' ? '#a855f7' : '#64748b'
                  }}
                  className={`absolute inset-4 blur-xl pointer-events-none rounded-xl transition-all duration-300 ${getButtonGlowClass(config.glow)}`} 
                />

                {/* Animated Particles rendered relative to outer box constraint */}
                <ButtonParticleGroup particles={particles} />

                {/* The Real Interactive Physical Button */}
                <motion.button
                  id="primary-interactive-button"
                  {...getAnimationProps(config.animation)}
                  onMouseDown={handleButtonPressStart}
                  onMouseUp={handleButtonPressEnd}
                  onMouseLeave={() => isPressing && setIsPressing(false)}
                  onTouchStart={handleButtonPressStart}
                  onTouchEnd={handleButtonPressEnd}
                  className={`relative select-none outline-none cursor-pointer select-none active:outline-none focus:outline-none transition-all active:ring-0 ${getButtonShapeClass(config.shape)} ${getButtonFontSizeClass(config.fontSize)} ${getButtonBorderClass(config.borderWidth)} ${getButtonThemeClasses(config.theme)}`}
                >
                  {/* Internal button tactile text wrapper */}
                  <span className="relative z-10 block pointer-events-none select-none tracking-wide text-center">
                    {customText || 'CLICK ME'}
                  </span>

                  {/* High specular lighting mock highlight overlay */}
                  <div className="absolute inset-[1px] bg-gradient-to-b from-white/10 to-transparent pointer-events-none rounded-[inherit]" />
                </motion.button>

              </div>
            </div>

            {/* Footer feedback indicators */}
            <div className="w-full flex justify-between items-center text-[10px] text-slate-500 border-t border-slate-900/60 pt-4 z-10">
              <div className="flex items-center gap-1.5">
                <div className={`h-1.5 w-1.5 rounded-full ${isPressing ? 'bg-amber-400 animate-ping' : 'bg-indigo-500'}`} />
                <span>Contact: {isPressing ? 'DEPRESSED' : 'RELEASED'}</span>
              </div>

              <span>Streak: <strong className="font-mono text-indigo-400">{stats.streakCount}x</strong></span>
              
              <div className="flex items-center gap-1">
                <span>Sound:</span>
                <span className="font-mono uppercase text-[#39ff14]/80 font-bold bg-slate-950 px-1.5 py-0.5 rounded">
                  {config.soundType === 'none' ? 'MUTED' : config.soundType}
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: Dashboard Stats + Event Telemetry Logs (Grid col span 3) */}
        <div id="analytics-panel" className="lg:col-span-3 flex flex-col gap-6">
          
          <div className="grid grid-cols-1 gap-4">
            
            {/* Total clicks */}
            <MetricCard
              id="stat-total-clicks"
              title="Total Impulse clicks"
              value={stats.totalClicks}
              subtitle="All registered taps"
              icon={Fingerprint}
              iconColor="text-indigo-400"
              badge={stats.doubleClicks > 0 ? `+${stats.doubleClicks} DBL` : null}
            />

            {/* Click-rate Speedometer */}
            <MetricCard
              id="stat-max-cps"
              title="Peak Velocity"
              value={stats.maxCps}
              unit="CPS"
              subtitle="Highest registered click speed"
              icon={Activity}
              iconColor="text-emerald-400"
              badge={stats.currentCps > 0 ? `${stats.currentCps} live` : null}
            />

            {/* Total Energy Accumulated */}
            <MetricCard
              id="stat-energy"
              title="Total Kinetic Energy"
              value={stats.totalEnergyReleased}
              unit="e"
              subtitle="Calculated pressure work"
              icon={Zap}
              iconColor="text-[#39ff14]"
              badge={config.particlesEnabled ? "Sparks ON" : null}
            />

            {/* Longest Press Duration */}
            <MetricCard
              id="stat-longest-hold"
              title="Longest Press"
              value={stats.longestHoldMs}
              unit="ms"
              subtitle="Peak switch hold-duration"
              icon={Hand}
              iconColor="text-amber-400"
            />

          </div>

          {/* Bottom terminal logs */}
          <div className="flex-1 flex flex-col min-h-0">
            <HistoryLog 
              id="telemetry-logs-trace"
              logs={logs}
              onClear={() => setLogs([])}
            />
          </div>

        </div>

      </main>

      {/* Decorative footer */}
      <footer className="w-full max-w-7xl mx-auto py-8 px-6 text-center border-t border-slate-900/60 mt-12 text-slate-500 font-sans text-xs">
        <p className="flex items-center justify-center gap-2">
          <span>Bench Terminal System</span>
          <span className="h-1 w-1 bg-slate-700 rounded-full" />
          <span>Synthesizer Waveform Generator</span>
          <span className="h-1 w-1 bg-slate-700 rounded-full" />
          <span>Created using modern React & Tailwind CSS</span>
        </p>
      </footer>

    </div>
  );
}

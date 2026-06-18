/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Trash2, Cpu } from 'lucide-react';
import { ClickHistoryEvent } from '../types';

interface HistoryLogProps {
  id: string;
  logs: ClickHistoryEvent[];
  onClear: () => void;
}

export const HistoryLog: React.FC<HistoryLogProps> = ({ id, logs, onClear }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll down to see new entries automatically
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getThemeColorClass = (theme: string) => {
    switch (theme) {
      case 'cyber': return 'text-fuchsia-400 bg-fuchsia-400/10 border-fuchsia-400/30';
      case 'sunset': return 'text-orange-400 bg-orange-400/10 border-orange-400/30';
      case 'emerald': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30';
      case 'retro': return 'text-amber-400 bg-amber-400/10 border-amber-400/30';
      case 'minimal': return 'text-slate-300 bg-slate-100/10 border-slate-300/30';
      case 'glam': return 'text-violet-400 bg-violet-400/10 border-violet-400/30';
      default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
    }
  };

  return (
    <div id={id} className="rounded-xl border border-slate-800/80 bg-slate-950/80 p-4 font-mono">
      <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
          <Terminal size={14} className="text-indigo-400 animate-pulse" />
          <span>Telemetry Impulse Feed</span>
        </div>
        
        {logs.length > 0 && (
          <button
            onClick={onClear}
            className="flex items-center gap-1.5 rounded bg-slate-900 border border-slate-800 px-2 py-1 text-[10px] text-slate-400 hover:text-rose-400 hover:border-rose-900/50 hover:bg-rose-950/10 transition-colors"
          >
            <Trash2 size={11} />
            <span>Flush Logs</span>
          </button>
        )}
      </div>

      <div 
        ref={scrollRef}
        className="h-44 overflow-y-auto pr-1 text-xs space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent"
      >
        <AnimatePresence initial={false}>
          {logs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              className="flex flex-col items-center justify-center p-8 text-center text-slate-600 gap-1"
            >
              <Cpu size={24} className="stroke-1 animate-pulse" />
              <p className="text-[11px]">System Idle. Tap the center button above to register high-fidelity tactile test impulses.</p>
            </motion.div>
          ) : (
            logs.map((event) => (
              <motion.div
                key={event.id}
                initial={{ transform: 'translateX(-10px)', opacity: 0 }}
                animate={{ transform: 'translateX(0)', opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex items-start justify-between border-b border-slate-900/50 py-1 font-mono tracking-tight text-[11px] hover:bg-slate-900/20 rounded px-1"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] text-slate-600 font-medium">
                    [{event.timestamp}]
                  </span>
                  <span className="text-slate-300 font-medium">
                    IMPULSE
                  </span>
                  <span className={`rounded border px-1 py-0.2 text-[9px] font-bold ${getThemeColorClass(event.theme)}`}>
                    #{event.theme.toUpperCase()}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-right">
                  <span className="text-slate-400">
                    Hold: <strong className="text-indigo-300">{event.durationMs}ms</strong>
                  </span>
                  <span className="text-slate-400">
                    CPS: <strong className="text-emerald-400">{event.speedCps.toFixed(1)}</strong>
                  </span>
                  <span className="text-indigo-500 font-semibold text-[10px]">
                    +{event.energy}e
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
      
      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-600">
        <span>Channel: WebAudioSynth</span>
        <span>Storage: RAM Cache</span>
      </div>
    </div>
  );
};

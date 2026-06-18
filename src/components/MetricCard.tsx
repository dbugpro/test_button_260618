/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  id: string;
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconColor: string;
  unit?: string;
  badge?: string | number | null;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  id,
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor,
  unit,
  badge,
}) => {
  return (
    <motion.div
      id={id}
      whileHover={{ y: -3, transition: { duration: 0.15 } }}
      className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-800/80 bg-slate-900/50 p-4 font-sans backdrop-blur-sm shadow-md"
    >
      {/* Background glow vignette */}
      <div className="absolute -top-12 -right-12 h-24 w-24 rounded-full bg-slate-800/20 blur-xl pointer-events-none" />

      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </span>
        <div className={`rounded-lg bg-slate-950/60 p-2 ${iconColor}`}>
          <Icon size={16} />
        </div>
      </div>

      <div className="mt-4 flex items-baseline gap-1">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={String(value)}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className="font-mono text-2xl font-bold tracking-tight text-white"
          >
            {value}
          </motion.span>
        </AnimatePresence>
        
        {unit && (
          <span className="font-sans text-xs text-slate-500 font-medium">
            {unit}
          </span>
        )}
      </div>

      {/* Footer / info */}
      <div className="mt-2 flex items-center justify-between border-t border-slate-800/50 pt-2 text-xs text-slate-500">
        <span>{subtitle || 'Real-time telemetry'}</span>
        {badge !== undefined && badge !== null && (
          <motion.span
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
          >
            {badge}
          </motion.span>
        )}
      </div>
    </motion.div>
  );
};

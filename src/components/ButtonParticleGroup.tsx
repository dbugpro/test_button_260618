/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Particle } from '../types';

interface ButtonParticleGroupProps {
  particles: Particle[];
}

export const ButtonParticleGroup: React.FC<ButtonParticleGroupProps> = ({ particles }) => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible z-20">
      {particles.map((p) => {
        return (
          <motion.div
            key={p.id}
            initial={{
              x: p.x,
              y: p.y,
              scale: 0.1,
              opacity: p.lifecycle,
              rotate: p.rotation,
            }}
            animate={{
              x: p.x + p.speedX * 120, // push outward
              y: p.y + p.speedY * 120,
              scale: p.targetScale,
              opacity: 0,
              rotate: p.rotation + (Math.random() > 0.5 ? 180 : -180),
            }}
            transition={{
              duration: p.lifecycle * 0.9, // liftime decay speed
              ease: 'easeOut',
            }}
            className="absolute rounded-full pointer-events-none"
            style={{
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              filter: `drop-shadow(0 0 4px ${p.color})`,
            }}
          />
        );
      })}
    </div>
  );
};

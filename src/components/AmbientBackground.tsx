import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useAppearance } from '../contexts/AppearanceContext';

interface ParticleSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: number;
  delay: number;
  driftX: number;
  driftY: number;
}

const PARTICLES: ParticleSpec[] = [
  { id: 1, left: '8%', top: '18%', size: 4, duration: 14, delay: 0, driftX: 18, driftY: -36 },
  { id: 2, left: '16%', top: '62%', size: 3, duration: 18, delay: 1.5, driftX: -14, driftY: -42 },
  { id: 3, left: '24%', top: '34%', size: 5, duration: 16, delay: 0.8, driftX: 22, driftY: -30 },
  { id: 4, left: '33%', top: '78%', size: 3, duration: 20, delay: 2.2, driftX: -20, driftY: -48 },
  { id: 5, left: '41%', top: '22%', size: 4, duration: 15, delay: 1.1, driftX: 16, driftY: -35 },
  { id: 6, left: '57%', top: '14%', size: 5, duration: 17, delay: 0.4, driftX: 15, driftY: -28 },
  { id: 7, left: '64%', top: '70%', size: 4, duration: 16, delay: 2.6, driftX: -22, driftY: -44 },
  { id: 8, left: '76%', top: '16%', size: 4, duration: 20, delay: 1.4, driftX: 18, driftY: -36 },
  { id: 9, left: '84%', top: '78%', size: 4, duration: 15, delay: 0.6, driftX: -16, driftY: -36 },
  { id: 10, left: '91%', top: '42%', size: 3, duration: 18, delay: 2.1, driftX: -15, driftY: -40 },
];

export const AmbientBackground: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { prefs, isDark } = useAppearance();

  if (prefs.backgroundStyle === 'clean') {
    return (
      <div
        aria-hidden="true"
        data-testid="ambient-background"
        data-bg-style="clean"
        className="fixed inset-0 z-0 pointer-events-none select-none bg-[var(--app-canvas)]"
      />
    );
  }

  if (prefs.backgroundStyle === 'grid') {
    return (
      <div
        aria-hidden="true"
        data-testid="ambient-background"
        data-bg-style="grid"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--app-grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--app-grid-line) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      >
        <div
          className="absolute -top-40 left-1/4 w-[540px] h-[540px] rounded-full blur-[130px]"
          style={{ backgroundColor: 'var(--accent-orb)' }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      data-testid="ambient-background"
      data-bg-style="mesh"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* 1. Gradientes Ambientales Tintados con el Acento Elegido */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: [0, 40, -20, 0],
                y: [0, -30, 20, 0],
                scale: [1, 1.06, 0.96, 1],
              }
        }
        transition={{
          duration: 24,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full blur-[125px]"
        style={{ backgroundColor: 'var(--accent-orb)' }}
      />

      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: [0, -45, 25, 0],
                y: [0, 35, -25, 0],
                scale: [1, 0.95, 1.05, 1],
              }
        }
        transition={{
          duration: 28,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute top-1/4 -right-32 w-[540px] h-[540px] rounded-full blur-[135px]"
        style={{ backgroundColor: 'var(--accent-orb-alt)' }}
      />

      {/* 2. Partículas Flotantes Sutiles (solo en temas oscuros para mantener el modo claro editorial limpio) */}
      {isDark &&
        PARTICLES.map((p) => (
          <motion.span
            key={p.id}
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: 'var(--accent-primary)',
            }}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    x: [0, p.driftX, 0],
                    y: [0, p.driftY, 0],
                    opacity: [0.12, 0.38, 0.12],
                    scale: [1, 1.2, 1],
                  }
            }
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full"
          />
        ))}
    </div>
  );
};

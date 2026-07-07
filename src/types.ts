export type AppPhase = 'intro' | 'fuse' | 'launching' | 'cosmic';

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number | null;
  targetY: number | null;
  color: string;
  size: number;
  alpha: number;
  baseAlpha: number;
  brightness: number;
  angle: number;
  speed: number;
  decay: number;
  life: number;
  maxLife: number;
  isSpark: boolean;
  pulseSpeed: number;
  isKeyNode?: boolean;
  keyNodeSize?: number;
  label?: string;
}

export type ThemeType = 'rainbow' | 'aurora' | 'cosmic' | 'gold' | 'neon-blue' | 'nebula-gold' | 'electric-violet' | 'deep-sea';

export interface FireworkExplosion {
  x: number;
  y: number;
  color: string;
  particles: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    alpha: number;
    color: string;
    size: number;
    decay: number;
  }[];
}

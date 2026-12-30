import type { PixiParticleSystem } from '@/engine/pixi/pixiParticles';

/**
 * 拋出茶葉飛入陶壺粒子群。
 */
export function emitTeaLeafBurst(
  particles: PixiParticleSystem,
  fromX: number,
  fromY: number,
  targetX: number,
  targetY: number,
): void {
  for (let i = 0; i < 6; i++) {
    const flightTime = 0.58 + i * 0.05;

    particles.spawn({
      x: fromX + (Math.random() - 0.5) * 26,
      y: fromY + (Math.random() - 0.5) * 14,
      vx: (targetX - fromX) / flightTime + (Math.random() - 0.5) * 30,
      vy: (targetY - fromY - 0.5 * 540 * flightTime * flightTime) / flightTime,
      gravity: 540,
      drag: 0.996,
      lifeSec: flightTime,
      startScale: 0.28 + Math.random() * 0.08,
      endScale: 0.14,
      startAlpha: 0.95,
      endAlpha: 0.2,
      tint: i % 2 === 0 ? 0x3b6347 : 0x5c8358,
      spin: (Math.random() - 0.5) * 8,
    });
  }
}

/**
 * 激起注水落點細微水花粒子。
 */
export function emitTeaSplashParticle(
  particles: PixiParticleSystem,
  targetX: number,
  targetY: number,
): void {
  particles.spawn({
    x: targetX + (Math.random() - 0.5) * 10,
    y: targetY - 2,
    vx: (Math.random() - 0.5) * 75,
    vy: -55 - Math.random() * 45,
    gravity: 320,
    drag: 0.98,
    lifeSec: 0.34,
    startScale: 0.11,
    endScale: 0.02,
    startAlpha: 0.85,
    tint: 0xfff3cf,
  });
}

/**
 * 產生茶湯嬝嬝上升的熱氣柔霧粒子。
 */
export function emitTeaSteamParticle(
  particles: PixiParticleSystem,
  cupX: number,
  cupY: number,
  elapsedSec: number,
): void {
  particles.spawn({
    x: cupX + (Math.random() - 0.5) * 44,
    y: cupY - 30,
    vx: (Math.random() - 0.5) * 16 + Math.sin(elapsedSec * 1.6) * 8,
    vy: -36 - Math.random() * 20,
    gravity: -6,
    drag: 0.995,
    lifeSec: 1.9 + Math.random() * 0.7,
    startScale: 0.36,
    endScale: 1.15,
    startAlpha: 0.34,
    endAlpha: 0,
    tint: 0xfffaf0,
  });
}

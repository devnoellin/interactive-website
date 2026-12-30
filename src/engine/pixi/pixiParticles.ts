import { Container, Sprite, type Texture } from 'pixi.js';
import { getSoftCircleTexture } from './createPixiStage';

export interface ParticleSpawnConfig {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity?: number;
  drag?: number;
  lifeSec: number;
  startScale: number;
  endScale: number;
  startAlpha: number;
  endAlpha?: number;
  tint: number;
  spin?: number;
  blendMode?: 'normal' | 'add' | 'screen';
  texture?: Texture;
}

interface ActiveParticle {
  sprite: Sprite;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  age: number;
  lifeSec: number;
  startScale: number;
  endScale: number;
  startAlpha: number;
  endAlpha: number;
  spin: number;
}

/** 輕量高效 PixiJS 8 通用 60fps 粒子系統（熱氣、水花、星火、花瓣、茶葉共用） */
export class PixiParticleSystem {
  public readonly layer: Container;
  private particles: ActiveParticle[] = [];

  constructor(zIndex = 50) {
    this.layer = new Container();
    this.layer.zIndex = zIndex;
    this.layer.eventMode = 'none';
  }

  public spawn(config: ParticleSpawnConfig) {
    const sprite = new Sprite(config.texture ?? getSoftCircleTexture());

    sprite.anchor.set(0.5);
    sprite.position.set(config.x, config.y);
    sprite.tint = config.tint;
    sprite.alpha = config.startAlpha;
    sprite.scale.set(config.startScale);
    if (config.blendMode && config.blendMode !== 'normal') {
      sprite.blendMode = config.blendMode;
    }
    this.layer.addChild(sprite);

    this.particles.push({
      sprite,
      vx: config.vx,
      vy: config.vy,
      gravity: config.gravity ?? 0,
      drag: config.drag ?? 0.99,
      age: 0,
      lifeSec: Math.max(0.08, config.lifeSec),
      startScale: config.startScale,
      endScale: config.endScale,
      startAlpha: config.startAlpha,
      endAlpha: config.endAlpha ?? 0,
      spin: config.spin ?? 0,
    });
  }

  /** 爆發式噴發暖金星塵（海報拼好、藥包折好、點燈成功、摸貓反應共用） */
  public burstSparkles(x: number, y: number, count = 16, palette = [0xf7e09b, 0xe8a856, 0xd86e4c, 0xfff8e2]) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 75 + Math.random() * 140;
      const tint = palette[i % palette.length] ?? 0xf7e09b;

      this.spawn({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        gravity: 160,
        drag: 0.96,
        lifeSec: 0.55 + Math.random() * 0.45,
        startScale: 0.22 + Math.random() * 0.2,
        endScale: 0.02,
        startAlpha: 0.95,
        endAlpha: 0,
        tint,
        blendMode: 'add',
      });
    }
  }

  public update(dtSec: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];

      if (!p) {
        continue;
      }

      p.age += dtSec;
      if (p.age >= p.lifeSec) {
        this.layer.removeChild(p.sprite);
        p.sprite.destroy();
        this.particles.splice(i, 1);
        continue;
      }

      const t = p.age / p.lifeSec;

      p.vx *= Math.pow(p.drag, dtSec * 60);
      p.vy = p.vy * Math.pow(p.drag, dtSec * 60) + p.gravity * dtSec;
      p.sprite.x += p.vx * dtSec;
      p.sprite.y += p.vy * dtSec;
      p.sprite.rotation += p.spin * dtSec;

      const scale = p.startScale + (p.endScale - p.startScale) * t;

      p.sprite.scale.set(scale);
      // 柔和淡入再淡出，避免粒子突然閃現
      const fadeIn = Math.min(1, t / 0.16);
      const baseAlpha = p.startAlpha + (p.endAlpha - p.startAlpha) * t;

      p.sprite.alpha = Math.max(0, fadeIn * baseAlpha);
    }
  }

  public clear() {
    for (const p of this.particles) {
      this.layer.removeChild(p.sprite);
      p.sprite.destroy();
    }
    this.particles = [];
  }
}

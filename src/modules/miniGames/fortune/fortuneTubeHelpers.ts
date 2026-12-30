import { Container, Sprite, type FederatedPointerEvent, type Texture } from 'pixi.js';
import type { PixiParticleSystem } from '@/engine/pixi/pixiParticles';

export type FortuneTubePhase = 'shaking' | 'stick-ready' | 'drawing' | 'revealed';

export interface FortuneTubeRuntime {
  isDestroyed: boolean;
  phase: FortuneTubePhase;
  shakeProgress: number;
  isDragging: boolean;
  dragMovedDist: number;
  lastPointerX: number;
  lastPointerY: number;
  targetTubeX: number;
  targetTubeY: number;
  tubeX: number;
  tubeY: number;
  tubeVelX: number;
  tubeVelY: number;
  tubeRot: number;
  tubeRotVel: number;
  tapShakeTimer: number;
  tapShakeSign: number;
  lastRattleMs: number;
  drawAnimT: number;
  elapsed: number;
  sticks: BambooStickState[];
  winnerHalo: Sprite | null;
  particles: PixiParticleSystem | null;
}

export interface BambooStickState {
  sprite: Sprite;
  baseX: number;
  baseY: number;
  baseRot: number;
  offsetY: number;
  vy: number;
  rotOffset: number;
  vRot: number;
  isWinner: boolean;
  phaseSeed: number;
}

export interface IncenseMote {
  sp: Sprite;
  vx: number;
  vy: number;
  phase: number;
  baseAlpha: number;
}

export const FORTUNE_STAGE_W = 1280;
export const FORTUNE_STAGE_H = 720;
export const TUBE_REST_X = 640;
export const TUBE_REST_Y = 618;
export const TUBE_SCALE = 0.68;
export const STICK_SCALE = 0.44;
export const WINNER_INDEX = 6;

export const STICK_LAYOUT = [
  { x: -56, y: -330, rot: -0.23 },
  { x: -46, y: -340, rot: -0.18 },
  { x: -35, y: -336, rot: -0.13 },
  { x: -25, y: -344, rot: -0.09 },
  { x: -15, y: -338, rot: -0.05 },
  { x: -7, y: -342, rot: -0.02 },
  { x: 0, y: -348, rot: 0.01 },
  { x: 9, y: -341, rot: 0.04 },
  { x: 18, y: -345, rot: 0.08 },
  { x: 27, y: -337, rot: 0.12 },
  { x: 37, y: -342, rot: 0.16 },
  { x: 47, y: -334, rot: 0.2 },
  { x: 56, y: -328, rot: 0.24 },
] as const;

const LANTERN_GLOW_COORDS = [
  { x: 230, y: 120, s: 2.2 },
  { x: 486, y: 146, s: 1.9 },
  { x: 572, y: 152, s: 1.9 },
  { x: 706, y: 152, s: 1.9 },
  { x: 794, y: 146, s: 1.9 },
  { x: 1052, y: 120, s: 2.2 },
] as const;

export function buildTempleAtmosphere(
  world: Container,
  softTex: Texture,
): { lanternGlows: Sprite[]; incenseMotes: IncenseMote[] } {
  const lanternGlows: Sprite[] = [];

  for (const lc of LANTERN_GLOW_COORDS) {
    const g = new Sprite(softTex);

    g.anchor.set(0.5);
    g.position.set(lc.x, lc.y);
    g.scale.set(lc.s);
    g.tint = 0xf4a852;
    g.blendMode = 'add';
    g.alpha = 0.24;
    world.addChild(g);
    lanternGlows.push(g);
  }

  const incenseMotes: IncenseMote[] = [];

  for (let i = 0; i < 18; i += 1) {
    const m = new Sprite(softTex);

    m.anchor.set(0.5);
    m.position.set(220 + Math.random() * 840, 140 + Math.random() * 420);
    m.scale.set(0.08 + Math.random() * 0.14);
    m.tint = i % 3 === 0 ? 0xf7d794 : 0xefe5d5;
    m.blendMode = 'add';
    const baseAlpha = 0.14 + Math.random() * 0.22;

    m.alpha = baseAlpha;
    world.addChild(m);
    incenseMotes.push({
      sp: m,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.25 - Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      baseAlpha,
    });
  }

  return { lanternGlows, incenseMotes };
}

export function createInitialFortuneRuntime(isInitiallyRevealed: boolean): FortuneTubeRuntime {
  return {
    isDestroyed: false,
    phase: isInitiallyRevealed ? 'revealed' : 'shaking',
    shakeProgress: isInitiallyRevealed ? 100 : 0,
    isDragging: false,
    dragMovedDist: 0,
    lastPointerX: TUBE_REST_X,
    lastPointerY: TUBE_REST_Y,
    targetTubeX: TUBE_REST_X,
    targetTubeY: TUBE_REST_Y,
    tubeX: TUBE_REST_X,
    tubeY: TUBE_REST_Y,
    tubeVelX: 0,
    tubeVelY: 0,
    tubeRot: 0,
    tubeRotVel: 0,
    tapShakeTimer: 0,
    tapShakeSign: 1,
    lastRattleMs: 0,
    drawAnimT: 0,
    elapsed: 0,
    sticks: [],
    winnerHalo: null,
    particles: null,
  };
}

export function buildFortuneSticksLayer(
  sticksLayer: Container,
  stickTex: Texture,
  softTex: Texture,
  rt: FortuneTubeRuntime,
  onPullWinnerStick: () => void,
): void {
  rt.winnerHalo = new Sprite(softTex);
  rt.winnerHalo.anchor.set(0.5);
  rt.winnerHalo.scale.set(1.65);
  rt.winnerHalo.tint = 0xf7d074;
  rt.winnerHalo.blendMode = 'add';
  rt.winnerHalo.alpha = 0;
  sticksLayer.addChild(rt.winnerHalo);

  rt.sticks = STICK_LAYOUT.map((cfg, idx) => {
    const sp = new Sprite(stickTex);

    sp.anchor.set(0.5, 0.22);
    sp.scale.set(STICK_SCALE);
    sp.position.set(cfg.x, cfg.y);
    sp.rotation = cfg.rot;
    const isWinner = idx === WINNER_INDEX;

    if (isWinner) {
      sp.eventMode = 'static';
      sp.cursor = 'pointer';
      sp.on('pointerdown', (e: FederatedPointerEvent) => {
        if (rt.phase === 'stick-ready') {
          e.stopPropagation();
          onPullWinnerStick();
        }
      });
    }
    sticksLayer.addChild(sp);

    return {
      sprite: sp,
      baseX: cfg.x,
      baseY: cfg.y,
      baseRot: cfg.rot,
      offsetY: 0,
      vy: 0,
      rotOffset: 0,
      vRot: 0,
      isWinner,
      phaseSeed: idx * 0.77,
    };
  });
}

import { Application, Container, Graphics, Sprite, Text, Texture, type FederatedPointerEvent } from 'pixi.js';
import { CAT_RIG_ASSETS, type CatMoodId } from '@/core/data/catReactionsData';
import { getSoftCircleTexture, loadPixiTextures, mountPixiStage } from '@/engine/pixi/createPixiStage';
import { PixiParticleSystem } from '@/engine/pixi/pixiParticles';

export interface StreetCatCallbacks {
  onPetTap: (nextMood: CatMoodId, xPct: number, yPct: number) => void;
  onMoodAutoChange?: (nextMood: CatMoodId) => void;
  onReady?: () => void;
}

export interface StreetCatController {
  setMood: (mood: CatMoodId) => void;
  destroy: () => void;
}

const LOGICAL_W = 960;
const LOGICAL_H = 720;
const CAT_CENTER_X = 438;
const CAT_MAT_BOTTOM_Y = 644;
const RIG_SCALE = 0.66;
const AUTO_NAP_SEC = 6.2;

const ACTIVE_PET_MOODS: CatMoodId[] = ['purr', 'yawn', 'angry'];
const MOOD_PALETTES: Record<CatMoodId, number[]> = {
  sleep: [0xfff4d6, 0xf7e6cb],
  purr: [0xfff1e2, 0xf7d8cc],
  yawn: [0xfff4d6, 0xe7edd8],
  angry: [0xf7d9c4, 0xffe4b8],
};

interface ZzzParticle {
  node: Text;
  phase: number;
}

interface CatRigNodes {
  catShadow: Sprite;
  tailPivot: Container;
  bodyPivot: Container;
  headPivot: Container;
  bodyW: number;
  bodyH: number;
  headBaseX: number;
  headBaseY: number;
  sleepSprites: ZzzParticle[];
}

interface CatSceneRuntime {
  activeMood: CatMoodId;
  moodElapsedSec: number;
  elapsedSec: number;
  tapSquish: number;
  pointerOffsetX: number;
  pointerOffsetY: number;
  curBodySx: number;
  curBodySy: number;
  curHeadX: number;
  curHeadY: number;
  curHeadRot: number;
  curTailRot: number;
  zzzGlobalAlpha: number;
  particles: PixiParticleSystem | null;
  headSprites: Map<CatMoodId, Sprite>;
}

interface CatTargetPose {
  bodySx: number;
  bodySy: number;
  headX: number;
  headY: number;
  headRot: number;
  tailRot: number;
}

function syncVisibleHead(headSprites: Map<CatMoodId, Sprite>, mood: CatMoodId) {
  for (const [key, sp] of headSprites.entries()) {
    sp.visible = key === mood;
    sp.alpha = 1;
  }
}

function computeCatTargetPose(rt: CatSceneRuntime, headBaseX: number, headBaseY: number): CatTargetPose {
  const t = rt.elapsedSec;

  if (rt.activeMood === 'sleep') {
    const breath = Math.sin(t * 1.55);

    return {
      bodySx: 1 - breath * 0.014,
      bodySy: 1 + breath * 0.032,
      headX: headBaseX,
      headY: headBaseY - breath * 4.5 + 3,
      headRot: Math.sin(t * 0.85) * 0.032 - 0.02,
      tailRot: Math.sin(t * 1.25) * 0.16 + Math.sin(t * 2.5) * 0.035,
    };
  }
  if (rt.activeMood === 'purr') {
    const breath = Math.sin(t * 2.4);
    const purrHum = Math.sin(t * 16) * 0.004;

    return {
      bodySx: 1 - breath * 0.01 - purrHum,
      bodySy: 1 + breath * 0.022 + purrHum,
      headX: headBaseX + rt.pointerOffsetX * 8,
      headY: headBaseY - breath * 3.5 + rt.pointerOffsetY * 4,
      headRot: Math.sin(t * 2.1) * 0.065 + rt.pointerOffsetX * 0.11,
      tailRot: -0.06 + Math.sin(t * 3.6) * 0.2,
    };
  }
  if (rt.activeMood === 'yawn') {
    const yawnPeak = Math.sin(Math.min(1, rt.moodElapsedSec / 2.8) * Math.PI);
    const breath = Math.sin(t * 1.7);

    if (rt.moodElapsedSec > 3.2) {
      syncVisibleHead(rt.headSprites, 'sleep');
    }

    return {
      bodySx: 1 + yawnPeak * 0.065 - breath * 0.01,
      bodySy: 1 - yawnPeak * 0.055 + breath * 0.022,
      headX: headBaseX - yawnPeak * 8,
      headY: headBaseY - yawnPeak * 12 - breath * 3,
      headRot: -yawnPeak * 0.11 + Math.sin(t * 1.4) * 0.02,
      tailRot: -0.16 * yawnPeak + Math.sin(t * 1.8) * 0.12,
    };
  }
  const breath = Math.sin(t * 3.1);

  return {
    bodySx: 1.02 - breath * 0.012,
    bodySy: 1 + breath * 0.025,
    headX: headBaseX + rt.pointerOffsetX * 5,
    headY: headBaseY + 2 - breath * 2.5,
    headRot: Math.sin(t * 4.2) * 0.05 + rt.pointerOffsetX * 0.07,
    tailRot: Math.sin(t * 6.4) * 0.26,
  };
}

function buildCatRig(
  world: Container,
  textures: Record<string, Texture>,
  rt: CatSceneRuntime,
): CatRigNodes {
  const catShadow = new Sprite(getSoftCircleTexture());

  catShadow.anchor.set(0.5);
  catShadow.tint = 0x3b2a1a;
  catShadow.alpha = 0.25;
  catShadow.width = 365;
  catShadow.height = 48;
  catShadow.position.set(CAT_CENTER_X + 6, CAT_MAT_BOTTOM_Y - 10);
  catShadow.zIndex = 8;
  world.addChild(catShadow);

  const catRoot = new Container();

  catRoot.position.set(CAT_CENTER_X, CAT_MAT_BOTTOM_Y);
  catRoot.zIndex = 15;
  world.addChild(catRoot);

  const bodyTex = textures[CAT_RIG_ASSETS.body] ?? Texture.EMPTY;
  const bodyW = bodyTex.width * RIG_SCALE;
  const bodyH = bodyTex.height * RIG_SCALE;

  const tailPivot = new Container();

  tailPivot.position.set(bodyW * 0.31, -bodyH * 0.34);
  catRoot.addChild(tailPivot);
  const tailSprite = new Sprite(textures[CAT_RIG_ASSETS.tail]);

  tailSprite.anchor.set(0.14, 0.86);
  tailSprite.scale.set(RIG_SCALE * 0.92);
  tailPivot.addChild(tailSprite);

  const bodyPivot = new Container();

  catRoot.addChild(bodyPivot);
  const bodySprite = new Sprite(bodyTex);

  bodySprite.anchor.set(0.5, 1);
  bodySprite.scale.set(RIG_SCALE);
  bodyPivot.addChild(bodySprite);

  const headBaseX = -bodyW * 0.26;
  const headBaseY = -bodyH * 0.56;
  const headPivot = new Container();

  headPivot.position.set(headBaseX, headBaseY);
  catRoot.addChild(headPivot);

  const headEntries: Array<[CatMoodId, string]> = [
    ['sleep', CAT_RIG_ASSETS.heads.sleep],
    ['purr', CAT_RIG_ASSETS.heads.purr],
    ['yawn', CAT_RIG_ASSETS.heads.yawn],
    ['angry', CAT_RIG_ASSETS.heads.angry],
  ];

  for (const [moodId, url] of headEntries) {
    const sp = new Sprite(textures[url]);

    sp.anchor.set(0.5, 0.88);
    sp.scale.set(RIG_SCALE * 0.9);
    sp.visible = moodId === rt.activeMood;
    headPivot.addChild(sp);
    rt.headSprites.set(moodId, sp);
  }

  const zzzLayer = new Container();

  zzzLayer.zIndex = 24;
  world.addChild(zzzLayer);
  const sleepSprites: ZzzParticle[] = [
    { char: 'z', size: 22, phase: 0 },
    { char: 'z', size: 27, phase: 0.33 },
    { char: 'Z', size: 33, phase: 0.66 },
  ].map((cfg) => {
    const node = new Text({
      text: cfg.char,
      style: {
        fontFamily: '"Noto Serif TC", "Georgia", serif',
        fontSize: cfg.size,
        fontWeight: '700',
        fontStyle: 'italic',
        fill: 0x5c4632,
        stroke: { color: 0xfaf5eb, width: 3.5 },
      },
    });

    node.anchor.set(0.5);
    node.alpha = 0;
    zzzLayer.addChild(node);

    return { node, phase: cfg.phase };
  });

  return { catShadow, tailPivot, bodyPivot, headPivot, bodyW, bodyH, headBaseX, headBaseY, sleepSprites };
}

function stepCatAnimation(
  rt: CatSceneRuntime,
  rig: CatRigNodes,
  dtSec: number,
  callbacks: StreetCatCallbacks,
) {
  rt.elapsedSec += dtSec;
  rt.moodElapsedSec += dtSec;

  if (rt.activeMood !== 'sleep' && rt.moodElapsedSec >= AUTO_NAP_SEC) {
    rt.activeMood = 'sleep';
    rt.moodElapsedSec = 0;
    syncVisibleHead(rt.headSprites, 'sleep');
    callbacks.onMoodAutoChange?.('sleep');
  }

  rt.tapSquish *= Math.exp(-6.5 * dtSec);
  const squishWave = Math.sin(rt.tapSquish * Math.PI * 1.4) * rt.tapSquish;
  const pose = computeCatTargetPose(rt, rig.headBaseX, rig.headBaseY);

  pose.bodySx += squishWave * 0.055;
  pose.bodySy -= squishWave * 0.05;
  pose.headY += squishWave * 8;

  const smooth = 1 - Math.exp(-7.5 * dtSec);

  rt.curBodySx += (pose.bodySx - rt.curBodySx) * smooth;
  rt.curBodySy += (pose.bodySy - rt.curBodySy) * smooth;
  rt.curHeadX += (pose.headX - rt.curHeadX) * smooth;
  rt.curHeadY += (pose.headY - rt.curHeadY) * smooth;
  rt.curHeadRot += (pose.headRot - rt.curHeadRot) * smooth;
  rt.curTailRot += (pose.tailRot - rt.curTailRot) * (1 - Math.exp(-9 * dtSec));

  rig.bodyPivot.scale.set(rt.curBodySx, rt.curBodySy);
  rig.headPivot.position.set(rt.curHeadX, rt.curHeadY);
  rig.headPivot.rotation = rt.curHeadRot;
  rig.tailPivot.rotation = rt.curTailRot;
  rig.tailPivot.position.set(rig.bodyW * 0.31 * rt.curBodySx, -rig.bodyH * 0.34 * rt.curBodySy);
  rig.catShadow.width = 365 * rt.curBodySx;

  const targetZzz = rt.activeMood === 'sleep' ? 1 : 0;

  rt.zzzGlobalAlpha += (targetZzz - rt.zzzGlobalAlpha) * (1 - Math.exp(-4 * dtSec));
  const originX = CAT_CENTER_X + rig.headBaseX + 54;
  const originY = CAT_MAT_BOTTOM_Y + rig.headBaseY - 88;

  for (const item of rig.sleepSprites) {
    const cycle = (rt.elapsedSec * 0.24 + item.phase) % 1;
    const fade = Math.min(1, cycle / 0.2) * Math.min(1, (1 - cycle) / 0.3);

    item.node.alpha = fade * rt.zzzGlobalAlpha * 0.85;
    item.node.position.set(
      originX + cycle * 44 + Math.sin(cycle * Math.PI * 2) * 8,
      originY - cycle * 96,
    );
    item.node.scale.set(0.75 + cycle * 0.35);
    item.node.rotation = Math.sin(cycle * Math.PI * 2) * 0.14;
  }
  rt.particles?.update(dtSec);
}

async function setupStreetCatWorld(
  app: Application,
  world: Container,
  rt: CatSceneRuntime,
  callbacks: StreetCatCallbacks,
) {
  const textures = await loadPixiTextures([
    CAT_RIG_ASSETS.stage,
    CAT_RIG_ASSETS.body,
    CAT_RIG_ASSETS.tail,
    CAT_RIG_ASSETS.heads.sleep,
    CAT_RIG_ASSETS.heads.purr,
    CAT_RIG_ASSETS.heads.yawn,
    CAT_RIG_ASSETS.heads.angry,
  ]);

  const bgSprite = new Sprite(textures[CAT_RIG_ASSETS.stage]);

  bgSprite.width = LOGICAL_W;
  bgSprite.height = LOGICAL_H;
  bgSprite.zIndex = 0;
  world.addChild(bgSprite);

  const rig = buildCatRig(world, textures, rt);

  rt.curHeadX = rig.headBaseX;
  rt.curHeadY = rig.headBaseY;

  app.renderer.render(app.stage);
  callbacks.onReady?.();

  rt.particles = new PixiParticleSystem(18);
  world.addChild(rt.particles.layer);

  const hitOverlay = new Graphics()
    .rect(0, 0, LOGICAL_W, LOGICAL_H)
    .fill({ color: 0xffffff, alpha: 0.001 });

  hitOverlay.zIndex = 40;
  hitOverlay.eventMode = 'static';
  hitOverlay.cursor = 'pointer';
  world.addChild(hitOverlay);

  hitOverlay.on('pointermove', (e: FederatedPointerEvent) => {
    const pos = e.getLocalPosition(world);

    rt.pointerOffsetX = Math.max(-1, Math.min(1, (pos.x - (CAT_CENTER_X + rig.headBaseX)) / 320));
    rt.pointerOffsetY = Math.max(-1, Math.min(1, (pos.y - (CAT_MAT_BOTTOM_Y + rig.headBaseY)) / 260));
  });
  hitOverlay.on('pointerout', () => {
    rt.pointerOffsetX = 0;
    rt.pointerOffsetY = 0;
  });
  hitOverlay.on('pointertap', (e: FederatedPointerEvent) => {
    const pos = e.getLocalPosition(world);
    const candidates = ACTIVE_PET_MOODS.filter((m) => m !== rt.activeMood);
    const nextMood = candidates[Math.floor(Math.random() * candidates.length)] ?? 'purr';

    rt.activeMood = nextMood;
    rt.moodElapsedSec = 0;
    rt.tapSquish = 1;
    syncVisibleHead(rt.headSprites, nextMood);
    rt.particles?.burstSparkles(pos.x, pos.y, 5, MOOD_PALETTES[nextMood]);
    const xPct = Math.max(12, Math.min(88, (pos.x / LOGICAL_W) * 100));
    const yPct = Math.max(16, Math.min(82, (pos.y / LOGICAL_H) * 100));

    callbacks.onPetTap(nextMood, xPct, yPct);
  });

  app.ticker.add((ticker) => {
    stepCatAnimation(rt, rig, Math.min(0.05, ticker.deltaMS / 1000), callbacks);
  });
}

export function createStreetCatScene(
  mountEl: HTMLElement,
  initialMood: CatMoodId,
  callbacks: StreetCatCallbacks,
): StreetCatController {
  const rt: CatSceneRuntime = {
    activeMood: initialMood,
    moodElapsedSec: 0,
    elapsedSec: 0,
    tapSquish: 0,
    pointerOffsetX: 0,
    pointerOffsetY: 0,
    curBodySx: 1,
    curBodySy: 1,
    curHeadX: 0,
    curHeadY: 0,
    curHeadRot: 0,
    curTailRot: 0,
    zzzGlobalAlpha: initialMood === 'sleep' ? 1 : 0,
    particles: null,
    headSprites: new Map<CatMoodId, Sprite>(),
  };

  const unmount = mountPixiStage({
    container: mountEl,
    logicalWidth: LOGICAL_W,
    logicalHeight: LOGICAL_H,
    backgroundColor: 0xdfd3be,
    onReady: ({ app, world }) => setupStreetCatWorld(app, world, rt, callbacks),
  });

  return {
    setMood(mood: CatMoodId) {
      rt.activeMood = mood;
      rt.moodElapsedSec = 0;
      rt.tapSquish = 0.85;
      syncVisibleHead(rt.headSprites, mood);
    },
    destroy: () => unmount(),
  };
}

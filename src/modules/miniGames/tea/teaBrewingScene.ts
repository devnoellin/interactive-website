import { Application, Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import type { Locale } from '@/core/data/types';
import { loadPixiTextures, mountPixiStage } from '@/engine/pixi/createPixiStage';
import { PixiParticleSystem } from '@/engine/pixi/pixiParticles';
import {
  emitTeaLeafBurst,
  emitTeaSplashParticle,
  emitTeaSteamParticle,
} from './teaParticleHelpers';
import {
  createInitialTeaRuntime,
  createTeaTinLabelStyle,
  hexToNumber,
  renderCupTeaLiquid,
  renderTeaPourStream,
  resolveTeaTinLabel,
  stepTeaTinAnimations,
  TEA_LOGICAL_H as LOGICAL_H,
  TEA_LOGICAL_W as LOGICAL_W,
  TEA_TIN_SPECS as TIN_SPECS,
  type TeaSceneRuntime,
  type TeaStageActors,
} from './teaBrewingHelpers';

export interface TeaBrewingCallbacks {
  onSelectTea: (teaId: string) => void;
  onHoverTea: (teaId: string | null) => void;
  onPourChange: (isPouring: boolean, fillPercent: number) => void;
  onComplete: () => void;
}

export interface TeaBrewingController {
  setSelectedTea: (teaId: string | null, liquorHex?: string) => void;
  setFillPercent: (pct: number) => void;
  setLocale: (locale: Locale) => void;
  reset: () => void;
  destroy: () => void;
}

const CUP_X = 682;
const CUP_Y = 556;
const CUP_SCALE = 0.62;
const POT_REST_X = 918;
const POT_REST_Y = 514;
const POT_SCALE = 0.62;
const SPOUT_LOCAL_X = -175 * POT_SCALE;
const SPOUT_LOCAL_Y = -54 * POT_SCALE;

function buildTeaTinNodes(
  world: Container,
  textures: Record<string, Texture>,
  rt: TeaSceneRuntime,
  callbacks: TeaBrewingCallbacks,
) {
  const labelStyle = createTeaTinLabelStyle(rt.locale);

  for (const spec of TIN_SPECS) {
    const shadow = new Graphics()
      .ellipse(spec.x, spec.y + 84, 54, 15)
      .fill({ color: 0x26170b, alpha: 0.28 });

    shadow.zIndex = 8;
    world.addChild(shadow);

    const tinContainer = new Container();

    tinContainer.position.set(spec.x, spec.y);
    tinContainer.zIndex = 12;
    tinContainer.eventMode = 'static';
    tinContainer.cursor = 'pointer';

    const tinSprite = new Sprite(textures[spec.tex]);

    tinSprite.anchor.set(0.5);
    tinSprite.scale.set(0.52);
    tinContainer.addChild(tinSprite);

    const plaqueText = new Text({
      text: resolveTeaTinLabel(rt.locale, spec.id),
      style: labelStyle,
    });

    plaqueText.anchor.set(0.5);
    plaqueText.position.set(0, 14);
    tinContainer.addChild(plaqueText);

    tinContainer.on('pointerover', () => {
      rt.hoveredTinId = spec.id;
      callbacks.onHoverTea(spec.id);
    });
    tinContainer.on('pointerout', () => {
      if (rt.hoveredTinId === spec.id) {
        rt.hoveredTinId = null;
        callbacks.onHoverTea(null);
      }
    });
    tinContainer.on('pointertap', () => {
      rt.selectedTeaId = spec.id;
      rt.fillPercent = 0;
      rt.isPouring = false;
      rt.hasEmittedComplete = false;
      callbacks.onSelectTea(spec.id);
      if (rt.particles) {
        emitTeaLeafBurst(rt.particles, spec.x, spec.y - 68, POT_REST_X - 10, POT_REST_Y - 72);
      }
    });

    world.addChild(tinContainer);
    rt.tinNodes.push({
      id: spec.id,
      container: tinContainer,
      plaqueText,
      shadow,
      baseX: spec.x,
      baseY: spec.y,
      targetY: spec.y,
      targetScale: 1,
    });
  }
}

function buildCupAndTeapotActors(
  app: Application,
  world: Container,
  textures: Record<string, Texture>,
  rt: TeaSceneRuntime,
  callbacks: TeaBrewingCallbacks,
): TeaStageActors {
  const cupShadow = new Graphics().ellipse(CUP_X, CUP_Y + 62, 58, 16).fill({ color: 0x2a1c10, alpha: 0.24 });

  cupShadow.zIndex = 14;
  world.addChild(cupShadow);

  const cupBack = new Sprite(textures['./art/tea-cup-back.webp']);

  cupBack.anchor.set(0.5);
  cupBack.position.set(CUP_X, CUP_Y);
  cupBack.scale.set(CUP_SCALE);
  cupBack.zIndex = 16;
  world.addChild(cupBack);

  const cupInnerMask = new Graphics().ellipse(CUP_X, CUP_Y - 31, 65, 22).fill({ color: 0xffffff });

  cupInnerMask.zIndex = 17;
  world.addChild(cupInnerMask);

  const teaLiquidGraphics = new Graphics();

  teaLiquidGraphics.zIndex = 18;
  teaLiquidGraphics.mask = cupInnerMask;
  world.addChild(teaLiquidGraphics);

  const streamGraphics = new Graphics();

  streamGraphics.zIndex = 22;
  world.addChild(streamGraphics);

  const cupFront = new Sprite(textures['./art/tea-cup-front.webp']);

  cupFront.anchor.set(0.5);
  cupFront.position.set(CUP_X, CUP_Y);
  cupFront.scale.set(CUP_SCALE);
  cupFront.zIndex = 24;
  world.addChild(cupFront);

  const potShadow = new Graphics()
    .ellipse(POT_REST_X, POT_REST_Y + 78, 92, 22)
    .fill({ color: 0x26170b, alpha: 0.26 });

  potShadow.zIndex = 25;
  world.addChild(potShadow);

  const teapot = new Sprite(textures['./art/tea-pot-hq.webp']);

  teapot.anchor.set(0.5);
  teapot.position.set(POT_REST_X, POT_REST_Y);
  teapot.scale.set(POT_SCALE);
  teapot.zIndex = 30;
  teapot.eventMode = 'static';
  teapot.cursor = 'pointer';
  world.addChild(teapot);

  const stopPour = () => {
    if (!rt.isPouring) {
      return;
    }
    rt.isPouring = false;
    callbacks.onPourChange(false, rt.fillPercent);
  };

  teapot.on('pointerover', () => {
    rt.isPotHovered = true;
  });
  teapot.on('pointerout', () => {
    rt.isPotHovered = false;
  });
  teapot.on('pointerdown', () => {
    if (!rt.selectedTeaId) {
      rt.selectedTeaId = 'baozhong';
      callbacks.onSelectTea('baozhong');
    }
    if (rt.fillPercent < 100) {
      rt.isPouring = true;
      callbacks.onPourChange(true, rt.fillPercent);
    }
  });
  app.stage.on('pointerup', stopPour);
  app.stage.on('pointerupoutside', stopPour);

  return { teapot, potShadow, teaLiquidGraphics, streamGraphics };
}

function stepTeapotAndPour(
  rt: TeaSceneRuntime,
  actors: TeaStageActors,
  dtSec: number,
  callbacks: TeaBrewingCallbacks,
) {
  let targetPotX = POT_REST_X;
  let targetPotY = POT_REST_Y;
  let targetPotRot = 0;
  let targetPotScale = POT_SCALE;

  if (rt.isPouring) {
    targetPotX = CUP_X + 188;
    targetPotY = CUP_Y - 122;
    targetPotRot = -0.56;
    targetPotScale = POT_SCALE * 1.03;
  } else if (rt.isPotHovered && rt.fillPercent < 100) {
    targetPotY = POT_REST_Y - 12;
    targetPotRot = -0.07;
    targetPotScale = POT_SCALE * 1.04;
  }

  const potEase = 1 - Math.exp(-10 * dtSec);

  actors.teapot.x += (targetPotX - actors.teapot.x) * potEase;
  actors.teapot.y += (targetPotY - actors.teapot.y) * potEase;
  actors.teapot.rotation += (targetPotRot - actors.teapot.rotation) * potEase;
  actors.teapot.scale.set(actors.teapot.scale.x + (targetPotScale - actors.teapot.scale.x) * potEase);

  const potLift = Math.max(0, (POT_REST_Y - actors.teapot.y) / 140);

  actors.potShadow.x = actors.teapot.x - POT_REST_X;
  actors.potShadow.alpha = Math.max(0.08, 0.26 - potLift * 0.16);

  if (rt.isPouring && rt.fillPercent < 100) {
    rt.fillPercent = Math.min(100, rt.fillPercent + (dtSec / 1.55) * 100);
    callbacks.onPourChange(true, rt.fillPercent);
    if (rt.fillPercent >= 100 && !rt.hasEmittedComplete) {
      rt.hasEmittedComplete = true;
      rt.isPouring = false;
      callbacks.onPourChange(false, 100);
      callbacks.onComplete();
      rt.particles?.burstSparkles(CUP_X, CUP_Y - 30, 14, [0xffe7a8, rt.liquorColor, 0xfff8e6]);
    }
  }
}

function stepTeaBrewingFrame(
  rt: TeaSceneRuntime,
  actors: TeaStageActors,
  dtSec: number,
  callbacks: TeaBrewingCallbacks,
) {
  rt.elapsedSec += dtSec;
  stepTeaTinAnimations(rt, dtSec);
  stepTeapotAndPour(rt, actors, dtSec, callbacks);

  const liquidCenterY = renderCupTeaLiquid(
    actors.teaLiquidGraphics,
    CUP_X,
    CUP_Y,
    rt.fillPercent,
    rt.liquorColor,
    rt.isPouring,
    rt.elapsedSec,
  );

  actors.streamGraphics.clear();
  if (rt.isPouring && actors.teapot.rotation < -0.22) {
    const cos = Math.cos(actors.teapot.rotation);
    const sin = Math.sin(actors.teapot.rotation);
    const spoutX = actors.teapot.x + (SPOUT_LOCAL_X * cos - SPOUT_LOCAL_Y * sin);
    const spoutY = actors.teapot.y + (SPOUT_LOCAL_X * sin + SPOUT_LOCAL_Y * cos);
    const targetX = CUP_X + 2;
    const targetY = Math.min(CUP_Y + 6, liquidCenterY + 2);

    renderTeaPourStream(actors.streamGraphics, spoutX, spoutY, targetX, targetY, rt.liquorColor, rt.elapsedSec);
    rt.splashCooldown -= dtSec;
    if (rt.splashCooldown <= 0 && rt.particles) {
      rt.splashCooldown = 0.085;
      emitTeaSplashParticle(rt.particles, targetX, targetY);
    }
  }

  if (rt.fillPercent > 15 && rt.particles) {
    rt.steamCooldown -= dtSec;
    if (rt.steamCooldown <= 0) {
      rt.steamCooldown = rt.isPouring ? 0.14 : 0.24;
      emitTeaSteamParticle(rt.particles, CUP_X, CUP_Y, rt.elapsedSec);
    }
  }
  rt.particles?.update(dtSec);
}

async function setupTeaBrewingWorld(
  app: Application,
  world: Container,
  rt: TeaSceneRuntime,
  callbacks: TeaBrewingCallbacks,
) {
  const textures = await loadPixiTextures([
    './art/tea-table-stage.webp',
    './art/tea-tin-baozhong.webp',
    './art/tea-tin-oolong.webp',
    './art/tea-tin-beauty.webp',
    './art/tea-cup-back.webp',
    './art/tea-cup-front.webp',
    './art/tea-pot-hq.webp',
  ]);

  const bg = new Sprite(textures['./art/tea-table-stage.webp']);

  bg.width = LOGICAL_W;
  bg.height = LOGICAL_H;
  bg.zIndex = 0;
  world.addChild(bg);

  rt.particles = new PixiParticleSystem(45);
  world.addChild(rt.particles.layer);

  buildTeaTinNodes(world, textures, rt, callbacks);
  const actors = buildCupAndTeapotActors(app, world, textures, rt, callbacks);

  app.ticker.add((ticker) => {
    stepTeaBrewingFrame(rt, actors, Math.min(0.05, ticker.deltaMS / 1000), callbacks);
  });
}

export function createTeaBrewingScene(
  mountEl: HTMLElement,
  initialLocale: Locale,
  initialTeaId: string | null,
  initialFill: number,
  initialLiquorHex: string,
  callbacks: TeaBrewingCallbacks,
): TeaBrewingController {
  const rt = createInitialTeaRuntime(initialLocale, initialTeaId, initialFill, initialLiquorHex);

  const unmount = mountPixiStage({
    container: mountEl,
    logicalWidth: LOGICAL_W,
    logicalHeight: LOGICAL_H,
    backgroundColor: 0xf4efe2,
    onReady: ({ app, world }) => setupTeaBrewingWorld(app, world, rt, callbacks),
  });

  return {
    setSelectedTea(teaId: string | null, liquorHex?: string) {
      rt.selectedTeaId = teaId;
      if (liquorHex) {
        rt.liquorColor = hexToNumber(liquorHex);
      }
      if (!teaId) {
        rt.fillPercent = 0;
        rt.isPouring = false;
        rt.hasEmittedComplete = false;
      }
    },
    setFillPercent(pct: number) {
      rt.fillPercent = Math.max(0, Math.min(100, pct));
      rt.hasEmittedComplete = rt.fillPercent >= 100;
    },
    setLocale(locale: Locale) {
      rt.locale = locale;
      const nextStyle = createTeaTinLabelStyle(locale);

      for (const node of rt.tinNodes) {
        node.plaqueText.style = nextStyle;
        node.plaqueText.text = resolveTeaTinLabel(locale, node.id);
      }
    },
    reset() {
      rt.selectedTeaId = null;
      rt.fillPercent = 0;
      rt.isPouring = false;
      rt.hasEmittedComplete = false;
      rt.particles?.clear();
    },
    destroy: () => unmount(),
  };
}

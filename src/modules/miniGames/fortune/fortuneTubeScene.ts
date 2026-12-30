import { Application, Container, Graphics, Sprite, Texture, type FederatedPointerEvent } from 'pixi.js';
import { getSoftCircleTexture, loadPixiTextures, mountPixiStage } from '@/engine/pixi/createPixiStage';
import { PixiParticleSystem } from '@/engine/pixi/pixiParticles';
import { stepFortuneSticksPhysics } from './fortuneStickPhysics';
import {
  buildFortuneSticksLayer,
  buildTempleAtmosphere,
  createInitialFortuneRuntime,
  FORTUNE_STAGE_H as STAGE_H,
  FORTUNE_STAGE_W as STAGE_W,
  STICK_SCALE,
  TUBE_REST_X,
  TUBE_REST_Y,
  TUBE_SCALE,
  type FortuneTubePhase,
  type FortuneTubeRuntime,
} from './fortuneTubeHelpers';

export type { FortuneTubePhase };

export interface FortuneTubeCallbacks {
  onPhaseChange: (phase: FortuneTubePhase) => void;
  onProgressChange: (progressPct: number) => void;
  onRattle: () => void;
  onStickReady: () => void;
  onStickDrawn: () => void;
}

export interface FortuneTubeController {
  triggerTapShake: () => void;
  pullReadyStick: () => void;
  reset: () => void;
  destroy: () => void;
}

function setTubePhase(rt: FortuneTubeRuntime, next: FortuneTubePhase, callbacks: FortuneTubeCallbacks) {
  if (rt.phase === next) {
    return;
  }
  rt.phase = next;
  callbacks.onPhaseChange(next);
}

function kickFortuneSticks(rt: FortuneTubeRuntime, strength: number, callbacks: FortuneTubeCallbacks) {
  const now = performance.now();

  if (now - rt.lastRattleMs > 125) {
    rt.lastRattleMs = now;
    callbacks.onRattle();
  }
  for (const stick of rt.sticks) {
    const jitter = 0.72 + Math.random() * 0.56;

    stick.vy -= strength * jitter * (stick.isWinner ? 1.18 : 0.92);
    stick.vRot += (Math.random() - 0.5) * 0.14 * (strength / 6);
  }
}

function addShakeProgress(rt: FortuneTubeRuntime, amount: number, callbacks: FortuneTubeCallbacks) {
  if (rt.phase !== 'shaking') {
    return;
  }
  rt.shakeProgress = Math.min(100, rt.shakeProgress + amount);
  callbacks.onProgressChange(Math.round(rt.shakeProgress));
  if (rt.shakeProgress >= 100) {
    rt.isDragging = false;
    rt.targetTubeX = TUBE_REST_X;
    rt.targetTubeY = TUBE_REST_Y;
    setTubePhase(rt, 'stick-ready', callbacks);
    callbacks.onStickReady();
    rt.particles?.burstSparkles(TUBE_REST_X, 240, 18);
  }
}

function pullReadyFortuneStick(rt: FortuneTubeRuntime, callbacks: FortuneTubeCallbacks) {
  if (rt.phase !== 'stick-ready') {
    return;
  }
  rt.drawAnimT = 0;
  setTubePhase(rt, 'drawing', callbacks);
  rt.particles?.burstSparkles(TUBE_REST_X, 220, 26);
}

function triggerTubeTapShake(rt: FortuneTubeRuntime, callbacks: FortuneTubeCallbacks) {
  if (rt.phase === 'stick-ready') {
    pullReadyFortuneStick(rt, callbacks);

    return;
  }
  if (rt.phase !== 'shaking') {
    return;
  }
  rt.tapShakeSign *= -1;
  rt.tapShakeTimer = 0.42;
  rt.tubeRotVel += rt.tapShakeSign * 0.16;
  rt.tubeVelX += rt.tapShakeSign * 22;
  rt.tubeVelY -= 12;
  kickFortuneSticks(rt, 9.2, callbacks);
  addShakeProgress(rt, 35, callbacks);
}

function resetFortuneTube(rt: FortuneTubeRuntime, callbacks: FortuneTubeCallbacks) {
  rt.phase = 'shaking';
  rt.shakeProgress = 0;
  rt.isDragging = false;
  rt.tapShakeTimer = 0;
  rt.drawAnimT = 0;
  rt.targetTubeX = TUBE_REST_X;
  rt.targetTubeY = TUBE_REST_Y;
  rt.tubeX = TUBE_REST_X;
  rt.tubeY = TUBE_REST_Y;
  rt.tubeVelX = 0;
  rt.tubeVelY = 0;
  rt.tubeRot = 0;
  rt.tubeRotVel = 0;
  for (const stick of rt.sticks) {
    stick.offsetY = 0;
    stick.vy = 0;
    stick.rotOffset = 0;
    stick.vRot = 0;
    stick.sprite.scale.set(STICK_SCALE);
    stick.sprite.alpha = 1;
  }
  callbacks.onProgressChange(0);
  callbacks.onPhaseChange('shaking');
}

function bindFortuneTubeEvents(
  app: Application,
  world: Container,
  tubeGroup: Container,
  rt: FortuneTubeRuntime,
  callbacks: FortuneTubeCallbacks,
) {
  tubeGroup.on('pointerdown', (e: FederatedPointerEvent) => {
    if (rt.phase === 'stick-ready') {
      pullReadyFortuneStick(rt, callbacks);

      return;
    }
    if (rt.phase !== 'shaking') {
      return;
    }
    rt.isDragging = true;
    rt.dragMovedDist = 0;
    tubeGroup.cursor = 'grabbing';
    const local = e.getLocalPosition(world);

    rt.lastPointerX = local.x;
    rt.lastPointerY = local.y;
  });

  app.stage.on('pointermove', (e: FederatedPointerEvent) => {
    if (!rt.isDragging || rt.phase !== 'shaking') {
      return;
    }
    const local = e.getLocalPosition(world);
    const dx = local.x - rt.lastPointerX;
    const dy = local.y - rt.lastPointerY;

    rt.lastPointerX = local.x;
    rt.lastPointerY = local.y;
    const dist = Math.hypot(dx, dy);

    rt.dragMovedDist += dist;
    rt.targetTubeX = Math.max(430, Math.min(850, rt.targetTubeX + dx * 0.92));
    rt.targetTubeY = Math.max(515, Math.min(628, rt.targetTubeY + dy * 0.55));
    rt.tubeRotVel += dx * 0.0042;
    if (dist > 4.5) {
      kickFortuneSticks(rt, Math.min(11, dist * 0.24), callbacks);
      addShakeProgress(rt, dist * 0.095, callbacks);
    }
  });

  const endDrag = () => {
    if (!rt.isDragging) {
      return;
    }
    rt.isDragging = false;
    tubeGroup.cursor = rt.phase === 'stick-ready' ? 'pointer' : 'grab';
    rt.targetTubeX = TUBE_REST_X;
    rt.targetTubeY = TUBE_REST_Y;
    if (rt.dragMovedDist < 16 && rt.phase === 'shaking') {
      triggerTubeTapShake(rt, callbacks);
    }
  };

  app.stage.on('pointerup', endDrag);
  app.stage.on('pointerupoutside', endDrag);
}

function stepFortuneTubeFrame(
  rt: FortuneTubeRuntime,
  dt: number,
  tubeGroup: Container,
  tableShadow: Graphics,
  atmosphere: ReturnType<typeof buildTempleAtmosphere>,
  callbacks: FortuneTubeCallbacks,
) {
  rt.elapsed += dt;
  const { lanternGlows, incenseMotes } = atmosphere;

  lanternGlows.forEach((g, idx) => {
    const boost = rt.phase === 'revealed' || rt.phase === 'drawing' ? 0.14 : 0;

    g.alpha = 0.2 + boost + Math.sin(rt.elapsed * 2.1 + idx * 0.9) * 0.055;
  });

  for (const mote of incenseMotes) {
    mote.sp.x += mote.vx + Math.sin(rt.elapsed * 1.4 + mote.phase) * 0.18;
    mote.sp.y += mote.vy;
    mote.sp.alpha = mote.baseAlpha * (0.65 + 0.35 * Math.sin(rt.elapsed * 2 + mote.phase));
    if (mote.sp.y < 80) {
      mote.sp.y = 540;
      mote.sp.x = 240 + Math.random() * 800;
    }
  }

  if (rt.tapShakeTimer > 0) {
    rt.tapShakeTimer = Math.max(0, rt.tapShakeTimer - dt);
    const wave = Math.sin(rt.tapShakeTimer * 28) * rt.tapShakeSign;

    rt.targetTubeX = TUBE_REST_X + wave * 34;
    rt.targetTubeY = TUBE_REST_Y - Math.abs(wave) * 18;
    rt.tubeRotVel += wave * 0.018;
    if (rt.tapShakeTimer === 0) {
      rt.targetTubeX = TUBE_REST_X;
      rt.targetTubeY = TUBE_REST_Y;
    }
  }

  const springK = rt.isDragging ? 0.24 : 0.14;
  const damp = rt.isDragging ? 0.72 : 0.78;

  rt.tubeVelX = (rt.tubeVelX + (rt.targetTubeX - rt.tubeX) * springK) * damp;
  rt.tubeVelY = (rt.tubeVelY + (rt.targetTubeY - rt.tubeY) * springK) * damp;
  rt.tubeX += rt.tubeVelX;
  rt.tubeY += rt.tubeVelY;

  const targetRot = rt.isDragging ? Math.max(-0.28, Math.min(0.28, rt.tubeVelX * 0.012)) : 0;

  rt.tubeRotVel = (rt.tubeRotVel + (targetRot - rt.tubeRot) * 0.18) * 0.78;
  rt.tubeRot = Math.max(-0.34, Math.min(0.34, rt.tubeRot + rt.tubeRotVel));

  tubeGroup.position.set(rt.tubeX, rt.tubeY);
  tubeGroup.rotation = rt.tubeRot;
  if (rt.phase === 'stick-ready') {
    tubeGroup.cursor = 'pointer';
  } else {
    tubeGroup.cursor = rt.isDragging ? 'grabbing' : 'grab';
  }

  const liftRatio = Math.max(0, (TUBE_REST_Y - rt.tubeY) / 110);

  tableShadow.x = rt.tubeX;
  tableShadow.scale.set(1 - liftRatio * 0.2, 1 - liftRatio * 0.25);
  tableShadow.alpha = 0.44 * (1 - liftRatio * 0.4);

  rt.drawAnimT = stepFortuneSticksPhysics({
    sticks: rt.sticks,
    winnerHalo: rt.winnerHalo,
    phase: rt.phase,
    shakeProgress: rt.shakeProgress,
    elapsed: rt.elapsed,
    dt,
    drawAnimT: rt.drawAnimT,
    onDrawnComplete: () => {
      setTubePhase(rt, 'revealed', callbacks);
      callbacks.onStickDrawn();
    },
  });
  rt.particles?.update(dt);
}

async function setupFortuneTubeWorld(
  app: Application,
  world: Container,
  rt: FortuneTubeRuntime,
  callbacks: FortuneTubeCallbacks,
) {
  const textures = await loadPixiTextures([
    './art/temple-fortune-stage.webp',
    './art/temple-tube-back.webp',
    './art/temple-tube-front.webp',
    './art/temple-stick.webp',
  ]);

  if (rt.isDestroyed) {
    return;
  }

  const softTex = getSoftCircleTexture();
  const bgSprite = new Sprite(textures['./art/temple-fortune-stage.webp']);

  bgSprite.width = STAGE_W;
  bgSprite.height = STAGE_H;
  world.addChild(bgSprite);

  const atmosphere = buildTempleAtmosphere(world, softTex);
  const tableShadow = new Graphics();

  tableShadow.ellipse(0, 0, 96, 22).fill({ color: 0x1b0f08, alpha: 0.42 });
  tableShadow.position.set(TUBE_REST_X, TUBE_REST_Y + 2);
  world.addChild(tableShadow);

  const tubeGroup = new Container();

  tubeGroup.position.set(TUBE_REST_X, TUBE_REST_Y);
  tubeGroup.eventMode = 'static';
  tubeGroup.cursor = 'grab';
  world.addChild(tubeGroup);

  const tubeBack = new Sprite(textures['./art/temple-tube-back.webp']);

  tubeBack.anchor.set(0.5, 1);
  tubeBack.scale.set(TUBE_SCALE);
  tubeGroup.addChild(tubeBack);

  const sticksLayer = new Container();
  const stickTexture = textures['./art/temple-stick.webp'] ?? Texture.EMPTY;

  tubeGroup.addChild(sticksLayer);
  buildFortuneSticksLayer(sticksLayer, stickTexture, softTex, rt, () =>
    pullReadyFortuneStick(rt, callbacks),
  );

  const tubeFront = new Sprite(textures['./art/temple-tube-front.webp']);

  tubeFront.anchor.set(0.5, 1);
  tubeFront.scale.set(TUBE_SCALE);
  tubeGroup.addChild(tubeFront);

  rt.particles = new PixiParticleSystem(60);
  world.addChild(rt.particles.layer);

  bindFortuneTubeEvents(app, world, tubeGroup, rt, callbacks);
  app.ticker.add((ticker) => {
    const dt = Math.min(0.05, ticker.deltaMS / 1000);

    stepFortuneTubeFrame(rt, dt, tubeGroup, tableShadow, atmosphere, callbacks);
  });
}

export function createFortuneTubeScene(
  hostEl: HTMLElement,
  isInitiallyRevealed: boolean,
  callbacks: FortuneTubeCallbacks,
): FortuneTubeController {
  const rt = createInitialFortuneRuntime(isInitiallyRevealed);
  const unmountStage = mountPixiStage({
    container: hostEl,
    logicalWidth: STAGE_W,
    logicalHeight: STAGE_H,
    backgroundAlpha: 1,
    backgroundColor: 0x2c1e16,
    onReady: ({ app, world }) => setupFortuneTubeWorld(app, world, rt, callbacks),
  });

  return {
    triggerTapShake: () => triggerTubeTapShake(rt, callbacks),
    pullReadyStick: () => pullReadyFortuneStick(rt, callbacks),
    reset: () => resetFortuneTube(rt, callbacks),
    destroy() {
      rt.isDestroyed = true;
      unmountStage();
    },
  };
}

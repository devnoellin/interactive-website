import type { Sprite } from 'pixi.js';
import { STICK_SCALE, type BambooStickState } from './fortuneTubeHelpers';

export interface StickPhysicsContext {
  sticks: BambooStickState[];
  winnerHalo: Sprite | null;
  phase: 'shaking' | 'stick-ready' | 'drawing' | 'revealed';
  shakeProgress: number;
  elapsed: number;
  dt: number;
  drawAnimT: number;
  onDrawnComplete: () => void;
}

function stepWinnerReadyStick(stick: BambooStickState, ctx: StickPhysicsContext) {
  const hoverBob = Math.sin(ctx.elapsed * 4.5) * 6;
  const targetY = -108 + hoverBob;

  stick.offsetY += (targetY - stick.offsetY) * 0.12;
  stick.rotOffset += (0 - stick.rotOffset) * 0.14;
  stick.sprite.position.set(stick.baseX, stick.baseY + stick.offsetY);
  stick.sprite.rotation = stick.baseRot + stick.rotOffset;
  if (ctx.winnerHalo) {
    ctx.winnerHalo.position.set(stick.baseX, stick.baseY + stick.offsetY - 12);
    ctx.winnerHalo.alpha = 0.45 + Math.sin(ctx.elapsed * 4.5) * 0.16;
  }
}

function stepWinnerDrawingOrRevealed(
  stick: BambooStickState,
  ctx: StickPhysicsContext,
  currentDrawT: number,
): number {
  if (ctx.phase === 'revealed') {
    stick.sprite.alpha = 0.9;
    if (ctx.winnerHalo) {
      ctx.winnerHalo.alpha = 0;
    }

    return currentDrawT;
  }

  const nextDrawT = Math.min(1, currentDrawT + ctx.dt * 1.85);
  const eased = 1 - Math.pow(1 - nextDrawT, 3);

  stick.offsetY = -108 - eased * 185;
  stick.sprite.position.set(stick.baseX, stick.baseY + stick.offsetY);
  stick.sprite.rotation = stick.baseRot * (1 - eased);
  stick.sprite.scale.set(STICK_SCALE * (1 + eased * 0.16));
  if (ctx.winnerHalo) {
    ctx.winnerHalo.position.set(stick.baseX, stick.baseY + stick.offsetY);
    ctx.winnerHalo.alpha = (1 - eased) * 0.55;
  }
  if (nextDrawT >= 1) {
    ctx.onDrawnComplete();
  }

  return nextDrawT;
}

function stepNormalStick(stick: BambooStickState, shakeProgress: number) {
  const restOffset = stick.isWinner ? -(shakeProgress / 100) * 38 : 0;
  const gravity = 0.52;

  stick.vy += (restOffset - stick.offsetY) * 0.12 + gravity * (stick.offsetY < restOffset ? 0.5 : 0);
  stick.vy *= 0.82;
  stick.offsetY += stick.vy;
  if (stick.offsetY > 14) {
    stick.offsetY = 14;
    stick.vy *= -0.35;
  }
  if (stick.offsetY < -76) {
    stick.offsetY = -76;
    stick.vy *= -0.25;
  }

  stick.vRot = (stick.vRot - stick.rotOffset * 0.18) * 0.8;
  stick.rotOffset += stick.vRot;
  stick.sprite.position.set(stick.baseX, stick.baseY + stick.offsetY);
  stick.sprite.rotation = stick.baseRot + stick.rotOffset;
}

/**
 * 推進竹籤物理回彈、待抽浮動與抽出動畫，回傳更新後的 drawAnimT。
 */
export function stepFortuneSticksPhysics(ctx: StickPhysicsContext): number {
  let nextDrawAnimT = ctx.drawAnimT;

  for (const stick of ctx.sticks) {
    if (stick.isWinner && ctx.phase === 'stick-ready') {
      stepWinnerReadyStick(stick, ctx);
    } else if (stick.isWinner && (ctx.phase === 'drawing' || ctx.phase === 'revealed')) {
      nextDrawAnimT = stepWinnerDrawingOrRevealed(stick, ctx, nextDrawAnimT);
    } else {
      stepNormalStick(stick, ctx.shakeProgress);
    }
  }

  if (ctx.winnerHalo && ctx.phase === 'shaking') {
    ctx.winnerHalo.alpha = 0;
  }

  return nextDrawAnimT;
}

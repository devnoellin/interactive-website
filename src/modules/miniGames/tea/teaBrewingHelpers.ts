import { Container, Graphics, Sprite, Text, TextStyle } from 'pixi.js';
import type { Locale } from '@/core/data/types';
import { MESSAGES } from '@/core/i18n/messages';
import type { PixiParticleSystem } from '@/engine/pixi/pixiParticles';

export const TEA_LOGICAL_W = 1280;
export const TEA_LOGICAL_H = 720;

export const TEA_TIN_SPECS = [
  { id: 'baozhong', tex: './art/tea-tin-baozhong.webp', x: 205, y: 515 },
  { id: 'oolong', tex: './art/tea-tin-oolong.webp', x: 350, y: 522 },
  { id: 'oriental-beauty', tex: './art/tea-tin-beauty.webp', x: 495, y: 518 },
] as const;

export type TeaTinId = (typeof TEA_TIN_SPECS)[number]['id'];

export interface TinNode {
  id: TeaTinId;
  container: Container;
  plaqueText: Text;
  shadow: Graphics;
  baseX: number;
  baseY: number;
  targetY: number;
  targetScale: number;
}

export interface TeaSceneRuntime {
  locale: Locale;
  selectedTeaId: string | null;
  hoveredTinId: string | null;
  fillPercent: number;
  liquorColor: number;
  isPouring: boolean;
  isPotHovered: boolean;
  hasEmittedComplete: boolean;
  elapsedSec: number;
  steamCooldown: number;
  splashCooldown: number;
  particles: PixiParticleSystem | null;
  tinNodes: TinNode[];
}

export interface TeaStageActors {
  teapot: Sprite;
  potShadow: Graphics;
  teaLiquidGraphics: Graphics;
  streamGraphics: Graphics;
}

export function createInitialTeaRuntime(
  initialLocale: Locale,
  initialTeaId: string | null,
  initialFill: number,
  initialLiquorHex: string,
): TeaSceneRuntime {
  return {
    locale: initialLocale,
    selectedTeaId: initialTeaId,
    hoveredTinId: null,
    fillPercent: initialFill,
    liquorColor: hexToNumber(initialLiquorHex),
    isPouring: false,
    isPotHovered: false,
    hasEmittedComplete: initialFill >= 100,
    elapsedSec: 0,
    steamCooldown: 0,
    splashCooldown: 0,
    particles: null,
    tinNodes: [],
  };
}

export function stepTeaTinAnimations(rt: TeaSceneRuntime, dtSec: number) {
  const ease = 1 - Math.exp(-12 * dtSec);

  for (const node of rt.tinNodes) {
    if (rt.selectedTeaId === node.id) {
      node.targetY = node.baseY - 18;
      node.targetScale = 1.08;
      node.container.zIndex = 15;
    } else if (rt.hoveredTinId === node.id) {
      node.targetY = node.baseY - 10;
      node.targetScale = 1.04;
      node.container.zIndex = 14;
    } else {
      node.targetY = node.baseY;
      node.targetScale = 1;
      node.container.zIndex = 12;
    }
    node.container.y += (node.targetY - node.container.y) * ease;
    node.container.scale.set(
      node.container.scale.x + (node.targetScale - node.container.scale.x) * ease,
    );
    const liftRatio = Math.max(0, (node.baseY - node.container.y) / 20);

    node.shadow.alpha = 0.28 - liftRatio * 0.1;
    node.shadow.scale.set(1 - liftRatio * 0.12);
  }
}

export function resolveTeaTinLabel(locale: Locale, tinId: TeaTinId): string {
  return MESSAGES[locale].teaGame.tinLabels[tinId];
}

export function createTeaTinLabelStyle(locale: Locale): TextStyle {
  const isZhLocale = locale === 'zh-TW';

  return new TextStyle({
    fontFamily: isZhLocale
      ? '"LXGW WenKai TC", "PingFang TC", serif'
      : '"Georgia", "Times New Roman", serif',
    fontSize: isZhLocale ? 30 : 14,
    fontWeight: '700',
    fill: 0x3b2819,
    lineHeight: isZhLocale ? 33 : 18,
    letterSpacing: isZhLocale ? 0 : 1,
    align: 'center',
  });
}

export function hexToNumber(hex: string): number {
  return Number.parseInt(hex.replace('#', ''), 16) || 0xd4a64a;
}

export function darkenColor(color: number, factor: number): number {
  const r = Math.round(((color >> 16) & 0xff) * factor);
  const g = Math.round(((color >> 8) & 0xff) * factor);
  const b = Math.round((color & 0xff) * factor);

  return (r << 16) | (g << 8) | b;
}

export function renderCupTeaLiquid(
  gfx: Graphics,
  cupX: number,
  cupY: number,
  fillPercent: number,
  liquorColor: number,
  isPouring: boolean,
  elapsedSec: number,
): number {
  gfx.clear();
  const fillRatio = fillPercent / 100;
  const liquidCenterY = cupY - 9 - fillRatio * 18;

  if (fillPercent <= 1) {
    return liquidCenterY;
  }

  const rx = 44 + fillRatio * 23;
  const ry = 13 + fillRatio * 10;
  const wavePulse = isPouring ? Math.sin(elapsedSec * 16) * 1.4 : Math.sin(elapsedSec * 2.4) * 0.45;

  gfx
    .ellipse(cupX, liquidCenterY + 8, rx * 0.96, ry + 10)
    .fill({ color: darkenColor(liquorColor, 0.84), alpha: 0.94 });

  gfx
    .ellipse(cupX, liquidCenterY + wavePulse * 0.35, rx, ry)
    .fill({ color: liquorColor, alpha: 0.96 });

  gfx
    .ellipse(cupX - rx * 0.18, liquidCenterY - ry * 0.22, rx * 0.48, ry * 0.32)
    .fill({ color: 0xfff6dc, alpha: 0.32 });

  if (isPouring) {
    const ripplePhase = (elapsedSec * 2.6) % 1;

    gfx
      .ellipse(cupX, liquidCenterY, 8 + ripplePhase * (rx * 0.72), 3 + ripplePhase * (ry * 0.65))
      .stroke({ color: 0xfff7e0, width: 2, alpha: (1 - ripplePhase) * 0.75 });
  }

  return liquidCenterY;
}

export function renderTeaPourStream(
  gfx: Graphics,
  spoutX: number,
  spoutY: number,
  targetX: number,
  targetY: number,
  liquorColor: number,
  elapsedSec: number,
) {
  const ctrlX = spoutX - (spoutX - targetX) * 0.68;
  const ctrlY = spoutY + 10;
  const shimmer = 1 + Math.sin(elapsedSec * 26) * 0.12;

  gfx
    .moveTo(spoutX, spoutY)
    .quadraticCurveTo(ctrlX, ctrlY, targetX, targetY)
    .stroke({ color: liquorColor, width: 7.2 * shimmer, cap: 'round', alpha: 0.92 });
  gfx
    .moveTo(spoutX - 1, spoutY + 1)
    .quadraticCurveTo(ctrlX - 1, ctrlY + 1, targetX - 1, targetY)
    .stroke({ color: 0xfff5d8, width: 2.3, cap: 'round', alpha: 0.65 });
}

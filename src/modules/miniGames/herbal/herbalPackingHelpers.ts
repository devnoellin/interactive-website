import type { Graphics, Sprite } from 'pixi.js';
import type { PixiParticleSystem } from '@/engine/pixi/pixiParticles';
import type { HerbalPackingCallbacks } from './herbalPackingScene';

export interface HerbNode {
  id: string;
  sprite: Sprite;
  shadow: Graphics;
  homeX: number;
  homeY: number;
  homeRot: number;
  targetX: number;
  targetY: number;
  targetRot: number;
  targetScale: number;
  isHovered: boolean;
}

export interface HerbalSceneRuntime {
  placedIds: string[];
  isFolding: boolean;
  isPacked: boolean;
  foldProgress: number;
  draggingId: string | null;
  dragStartX: number;
  dragStartY: number;
  hasDragMoved: boolean;
  dragOffsetX: number;
  dragOffsetY: number;
  isOverPaper: boolean;
  herbNodes: HerbNode[];
  particles: PixiParticleSystem | null;
  openPaper: Sprite | null;
  paperShadow: Graphics | null;
  paperGlow: Graphics | null;
  foldedPack: Sprite | null;
  packShadow: Graphics | null;
}

export const HERBAL_LOGICAL_W = 1280;
export const HERBAL_LOGICAL_H = 720;
export const HERBAL_PAPER_X = 640;
export const HERBAL_PAPER_Y = 486;

export const HERB_SPECS = [
  { id: 'jujube', tex: './art/herb-clean-jujube.webp', x: 162, y: 365, rot: -0.1 },
  { id: 'chrysanthemum', tex: './art/herb-clean-chrysanthemum.webp', x: 300, y: 472, rot: 0.08 },
  { id: 'goji', tex: './art/herb-clean-goji.webp', x: 162, y: 582, rot: -0.07 },
  { id: 'tangerine', tex: './art/herb-clean-tangerine.webp', x: 1110, y: 365, rot: 0.1 },
  { id: 'longan', tex: './art/herb-clean-longan.webp', x: 978, y: 476, rot: -0.08 },
  { id: 'licorice', tex: './art/herb-clean-licorice.webp', x: 1112, y: 586, rot: 0.09 },
];

export const PAPER_SLOTS = [
  { x: HERBAL_PAPER_X - 54, y: HERBAL_PAPER_Y - 18, rot: -0.14 },
  { x: HERBAL_PAPER_X + 54, y: HERBAL_PAPER_Y - 12, rot: 0.12 },
  { x: HERBAL_PAPER_X, y: HERBAL_PAPER_Y + 32, rot: -0.05 },
] as const;

export function isInsidePaper(x: number, y: number): boolean {
  return Math.hypot((x - HERBAL_PAPER_X) / 215, (y - HERBAL_PAPER_Y) / 165) <= 1;
}

export function updateAllHerbTargets(rt: HerbalSceneRuntime) {
  if (!rt.isPacked && !rt.isFolding && rt.openPaper && rt.paperShadow) {
    rt.openPaper.alpha = 1;
    rt.openPaper.scale.set(0.84);
    rt.openPaper.rotation = 0;
    rt.paperShadow.alpha = 0.25;
  }
  for (const node of rt.herbNodes) {
    const slotIdx = rt.placedIds.indexOf(node.id);

    if (slotIdx >= 0) {
      const slot = PAPER_SLOTS[slotIdx] ?? PAPER_SLOTS[0];

      node.targetX = slot.x;
      node.targetY = slot.y;
      node.targetRot = slot.rot;
      node.targetScale = rt.isFolding || rt.isPacked ? 0.2 : 0.44;
    } else {
      node.targetX = node.homeX;
      node.targetY = node.homeY;
      node.targetRot = node.homeRot;
      node.targetScale = 0.52;
    }
  }
  if (rt.openPaper) {
    rt.openPaper.cursor = rt.placedIds.length >= 3 && !rt.isPacked ? 'pointer' : 'default';
  }
}

function updateHerbShadow(node: HerbNode, isBeingDragged: boolean, isPlaced: boolean) {
  let shadowAlphaFactor = 0.28;

  if (isBeingDragged) {
    shadowAlphaFactor = 0.16;
  } else if (isPlaced) {
    shadowAlphaFactor = 0.18;
  }
  let shadowScale = 1;

  if (isPlaced) {
    shadowScale = 0.78;
  } else if (isBeingDragged) {
    shadowScale = 0.85;
  }
  node.shadow.x = node.sprite.x;
  node.shadow.y = node.sprite.y + (isBeingDragged ? 56 : 38);
  node.shadow.alpha = node.sprite.alpha * shadowAlphaFactor;
  node.shadow.scale.set(shadowScale);
}

function resolveHerbTargetAlpha(rt: HerbalSceneRuntime, isPlaced: boolean): number {
  if (rt.isPacked || (rt.isFolding && isPlaced)) {
    return 0;
  }
  if (!isPlaced && rt.placedIds.length >= 3) {
    return 0.46;
  }

  return 1;
}

function stepSingleHerbNode(node: HerbNode, rt: HerbalSceneRuntime, ease: number) {
  const isBeingDragged = rt.draggingId === node.id;
  const isPlaced = rt.placedIds.includes(node.id);
  const targetAlpha = resolveHerbTargetAlpha(rt, isPlaced);

  if (isBeingDragged) {
    node.sprite.rotation += (0 - node.sprite.rotation) * ease;
  } else {
    const hoverLift = node.isHovered && !rt.isPacked ? -9 : 0;

    node.sprite.x += (node.targetX - node.sprite.x) * ease;
    node.sprite.y += (node.targetY + hoverLift - node.sprite.y) * ease;
    node.sprite.rotation += (node.targetRot - node.sprite.rotation) * ease;
  }

  let desiredScale = node.targetScale;

  if (isBeingDragged) {
    desiredScale = 0.59;
  } else if (node.isHovered && !rt.isPacked) {
    desiredScale = node.targetScale * 1.09;
  }
  node.sprite.scale.set(node.sprite.scale.x + (desiredScale - node.sprite.scale.x) * ease);
  node.sprite.alpha += (targetAlpha - node.sprite.alpha) * ease;
  node.sprite.eventMode = rt.isPacked ? 'none' : 'static';
  updateHerbShadow(node, isBeingDragged, isPlaced);
}

function stepHerbalFolding(rt: HerbalSceneRuntime, dtSec: number, callbacks: HerbalPackingCallbacks) {
  if (!rt.isFolding || !rt.openPaper || !rt.paperShadow) {
    return;
  }
  rt.foldProgress = Math.min(1, rt.foldProgress + dtSec / 0.44);
  const shrink = 1 - rt.foldProgress;

  rt.openPaper.scale.set(0.84 * (0.45 + 0.55 * shrink));
  rt.openPaper.rotation = rt.foldProgress * 0.24;
  rt.openPaper.alpha = shrink;
  rt.paperShadow.alpha = shrink * 0.25;
  if (rt.foldProgress >= 1) {
    rt.isFolding = false;
    rt.isPacked = true;
    rt.particles?.burstSparkles(HERBAL_PAPER_X, HERBAL_PAPER_Y - 12, 22, [
      0xf7e3a1,
      0xd86e4c,
      0xfff8e2,
      0xc99c62,
    ]);
    callbacks.onPacked();
  }
}

export function stepHerbalSceneFrame(
  rt: HerbalSceneRuntime,
  dtSec: number,
  callbacks: HerbalPackingCallbacks,
) {
  const ease = 1 - Math.exp(-13 * dtSec);
  const canHighlight = rt.isOverPaper || (rt.placedIds.length >= 3 && !rt.isPacked && !rt.isFolding);

  if (rt.paperGlow) {
    rt.paperGlow.alpha += ((canHighlight ? 0.5 : 0) - rt.paperGlow.alpha) * ease;
  }

  stepHerbalFolding(rt, dtSec, callbacks);

  if (rt.foldedPack && rt.packShadow) {
    const targetPackAlpha = rt.isPacked ? 1 : 0;
    const targetPackScale = rt.isPacked ? 0.88 : 0.45;

    rt.foldedPack.alpha += (targetPackAlpha - rt.foldedPack.alpha) * ease;
    rt.packShadow.alpha += (targetPackAlpha - rt.packShadow.alpha) * ease;
    rt.foldedPack.scale.set(rt.foldedPack.scale.x + (targetPackScale - rt.foldedPack.scale.x) * ease);
  }

  for (const node of rt.herbNodes) {
    stepSingleHerbNode(node, rt, ease);
  }
  rt.particles?.update(dtSec);
}

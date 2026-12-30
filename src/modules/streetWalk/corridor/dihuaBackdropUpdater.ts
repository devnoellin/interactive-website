import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { STREET_3D_CONFIG } from '@/core/data/corridorLayout';
import type { StreetCameraState } from './dihuaStreetScene';

export const STREET_BACKDROP_ASSETS = [
  './art/street-3d-sea-day.webp',
  './art/street-3d-sea-dusk.webp',
  './art/street-3d-backdrop-day.webp',
  './art/street-3d-backdrop-dusk.webp',
] as const;

export interface StreetBackdropNodes {
  skyDaySprite: Sprite;
  skyDuskSprite: Sprite;
  streetRoadContainer: Container;
  streetRoadMask: Graphics;
  streetRoadDaySprite: Sprite;
  streetRoadDuskSprite: Sprite;
  streetWallsContainer: Container;
  streetWallsMask: Graphics;
  streetWallsDaySprite: Sprite;
  streetWallsDuskSprite: Sprite;
}

const MAX_ZOOM_PROGRESS = 1.35;
const SKY_ANCHOR_Y = 0.5;
const STREET_ANCHOR_Y = 0.64;
const SKY_COVER_WIDTH_RATIO = 1.38;
const SKY_COVER_HEIGHT_RATIO = 1.08;
const STREET_COVER_WIDTH_RATIO = 1.44;
const STREET_COVER_HEIGHT_RATIO = 1.38;
const SKY_LINEAR_ZOOM_GAIN = 0.14;
const SKY_CURVE_ZOOM_GAIN = 0.05;
const SKY_CURVE_EXPONENT = 1.8;
const STREET_LINEAR_ZOOM_GAIN = 0.85;
const STREET_QUADRATIC_ZOOM_GAIN = 0.68;
const SKY_PARALLAX_X = 0.07;
const SKY_PARALLAX_Y = 0.045;
const STREET_PARALLAX_X = 0.2;
const STREET_PARALLAX_Y = 0.12;
const WALLS_FADE_START_PROGRESS = 0.88;
const WALLS_FADE_END_PROGRESS = 0.975;
const HORIZON_MASK_OVERLAP_PX = 3;

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));

  return t * t * (3 - 2 * t);
}

export function buildStreetBackdropNodes(
  stage: Container,
  textures: Record<string, Texture>,
): StreetBackdropNodes {
  const skyDaySprite = new Sprite(textures['./art/street-3d-sea-day.webp']);

  skyDaySprite.anchor.set(0.5, SKY_ANCHOR_Y);

  const skyDuskSprite = new Sprite(textures['./art/street-3d-sea-dusk.webp']);

  skyDuskSprite.anchor.set(0.5, SKY_ANCHOR_Y);
  skyDuskSprite.alpha = 0;

  // 下半部石板路與街基層（嚴格裁切於地平線以下，全程保持實底不淡出）
  const streetRoadContainer = new Container();
  const streetRoadMask = new Graphics();
  const streetRoadDaySprite = new Sprite(textures['./art/street-3d-backdrop-day.webp']);

  streetRoadDaySprite.anchor.set(0.5, STREET_ANCHOR_Y);
  const streetRoadDuskSprite = new Sprite(textures['./art/street-3d-backdrop-dusk.webp']);

  streetRoadDuskSprite.anchor.set(0.5, STREET_ANCHOR_Y);
  streetRoadDuskSprite.alpha = 0;
  streetRoadContainer.addChild(streetRoadDaySprite, streetRoadDuskSprite, streetRoadMask);
  streetRoadContainer.mask = streetRoadMask;

  // 上半部老街兩側景深建築層（隨前進放大外擴，抵達盡頭封口建築後才淡出露出海天）
  const streetWallsContainer = new Container();
  const streetWallsMask = new Graphics();
  const streetWallsDaySprite = new Sprite(textures['./art/street-3d-backdrop-day.webp']);

  streetWallsDaySprite.anchor.set(0.5, STREET_ANCHOR_Y);
  const streetWallsDuskSprite = new Sprite(textures['./art/street-3d-backdrop-dusk.webp']);

  streetWallsDuskSprite.anchor.set(0.5, STREET_ANCHOR_Y);
  streetWallsDuskSprite.alpha = 0;
  streetWallsContainer.addChild(streetWallsDaySprite, streetWallsDuskSprite, streetWallsMask);
  streetWallsContainer.mask = streetWallsMask;

  stage.addChild(skyDaySprite, skyDuskSprite, streetRoadContainer, streetWallsContainer);

  return {
    skyDaySprite,
    skyDuskSprite,
    streetRoadContainer,
    streetRoadMask,
    streetRoadDaySprite,
    streetRoadDuskSprite,
    streetWallsContainer,
    streetWallsMask,
    streetWallsDaySprite,
    streetWallsDuskSprite,
  };
}

/**
 * 驅動 2.5D 老街大背景前進縮放與海天銜接。
 */
export function updateStreetBackdropNodes(
  nodes: StreetBackdropNodes,
  cam: StreetCameraState,
  vw: number,
  vh: number,
  vpX: number,
  vpY: number,
  viewportScale: number,
  sunsetMix: number,
) {
  const progress = Math.max(0, Math.min(MAX_ZOOM_PROGRESS, cam.camZ / STREET_3D_CONFIG.maxCameraZ));

  const skyTexW = Math.max(1, nodes.skyDaySprite.texture.width);
  const skyTexH = Math.max(1, nodes.skyDaySprite.texture.height);
  const skyZoom =
    1 + progress * SKY_LINEAR_ZOOM_GAIN + Math.pow(progress, SKY_CURVE_EXPONENT) * SKY_CURVE_ZOOM_GAIN;
  const skyScale =
    Math.max((vw * SKY_COVER_WIDTH_RATIO) / skyTexW, (vh * SKY_COVER_HEIGHT_RATIO) / skyTexH) *
    skyZoom;
  const skyX = vpX - cam.camX * viewportScale * SKY_PARALLAX_X;
  const skyY = vpY - cam.camY * viewportScale * SKY_PARALLAX_Y;

  nodes.skyDaySprite.scale.set(skyScale);
  nodes.skyDaySprite.position.set(skyX, skyY);
  nodes.skyDuskSprite.scale.set(skyScale);
  nodes.skyDuskSprite.position.set(skyX, skyY);
  nodes.skyDuskSprite.alpha = sunsetMix;

  const streetTexW = Math.max(1, nodes.streetRoadDaySprite.texture.width);
  const streetTexH = Math.max(1, nodes.streetRoadDaySprite.texture.height);
  const streetZoom =
    1 + progress * STREET_LINEAR_ZOOM_GAIN + progress * progress * STREET_QUADRATIC_ZOOM_GAIN;
  const streetScale =
    Math.max(
      (vw * STREET_COVER_WIDTH_RATIO) / streetTexW,
      (vh * STREET_COVER_HEIGHT_RATIO) / streetTexH,
    ) * streetZoom;
  const streetX = vpX - cam.camX * viewportScale * STREET_PARALLAX_X;
  const streetY = vpY - cam.camY * viewportScale * STREET_PARALLAX_Y;
  const splitY = Math.max(0, Math.min(vh, streetY));

  nodes.streetRoadMask.clear();
  nodes.streetRoadMask.rect(
    0,
    Math.max(0, splitY - HORIZON_MASK_OVERLAP_PX),
    vw,
    vh - splitY + HORIZON_MASK_OVERLAP_PX + 4,
  );
  nodes.streetRoadMask.fill(0xffffff);

  nodes.streetRoadDaySprite.scale.set(streetScale);
  nodes.streetRoadDaySprite.position.set(streetX, streetY);
  nodes.streetRoadDuskSprite.scale.set(streetScale);
  nodes.streetRoadDuskSprite.position.set(streetX, streetY);
  nodes.streetRoadDuskSprite.alpha = sunsetMix;

  const wallsFade = 1 - smoothstep(WALLS_FADE_START_PROGRESS, WALLS_FADE_END_PROGRESS, progress);
  const isWallsVisible = wallsFade > 0.008;

  nodes.streetWallsContainer.visible = isWallsVisible;
  if (!isWallsVisible) {
    return;
  }

  nodes.streetWallsMask.clear();
  nodes.streetWallsMask.rect(0, 0, vw, splitY + HORIZON_MASK_OVERLAP_PX);
  nodes.streetWallsMask.fill(0xffffff);

  nodes.streetWallsDaySprite.scale.set(streetScale);
  nodes.streetWallsDaySprite.position.set(streetX, streetY);
  nodes.streetWallsDaySprite.alpha = wallsFade;

  nodes.streetWallsDuskSprite.scale.set(streetScale);
  nodes.streetWallsDuskSprite.position.set(streetX, streetY);
  nodes.streetWallsDuskSprite.alpha = wallsFade * sunsetMix;
}

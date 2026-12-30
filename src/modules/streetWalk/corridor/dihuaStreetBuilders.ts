import { Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import {
  STREET_3D_BUILDINGS,
  STREET_3D_CONFIG,
  STREET_3D_GARLANDS,
  STREET_3D_PROPS,
  projectStreetPoint,
  type StreetBuildingSpec,
  type StreetSidewalkPropSpec,
} from '@/core/data/corridorLayout';
import { getSoftCircleTexture } from '@/engine/pixi/createPixiStage';

export interface BuildingNode {
  spec: StreetBuildingSpec;
  root: Container;
  sprite: Sprite;
  hoverProgress: number;
}

export interface PropNode {
  spec: StreetSidewalkPropSpec;
  root: Container;
  aura: Sprite;
  sprite: Sprite;
  zzzText: Text | null;
  hoverProgress: number;
  phaseOffset: number;
}

export interface GarlandNode {
  worldZ: number;
  root: Container;
  glows: Sprite[];
  lanterns: Sprite[];
}

export interface EndwallPortalNodes {
  endwallRoot: Container;
  endwallSprite: Sprite;
  archSeaDaySprite: Sprite;
  archSeaDuskSprite: Sprite;
}

export interface StreetWorldCallbacks {
  setPointerHover: (id: string | null) => void;
  clearPointerHover: (id: string) => void;
  onClickBuilding: (bldg: StreetBuildingSpec) => void;
  onClickProp: (prop: StreetSidewalkPropSpec) => void;
  onClickEndwall: () => void;
}

// 橫跨左右街屋屋簷的二次貝茲燈繩（P0=(-640,-68), P1=(0,56), P2=(640,-68)），每盞燈籠精準扣於曲線
const GARLAND_LANTERNS = [
  { x: -358, y: -25.4 },
  { x: -179, y: -10.9 },
  { x: 0, y: -6 },
  { x: 179, y: -10.9 },
  { x: 358, y: -25.4 },
];

export function createGarlandGraphic(lanternTex: Texture): Omit<GarlandNode, 'worldZ'> {
  const wrap = new Container();
  const cord = new Graphics();

  cord.moveTo(-640, -68).quadraticCurveTo(0, 56, 640, -68);
  cord.stroke({ width: 2.2, color: 0x4a3525, alpha: 0.65 });
  wrap.addChild(cord);

  const glowTex = getSoftCircleTexture();
  const glows: Sprite[] = [];
  const lanterns: Sprite[] = [];
  const aspect = lanternTex.width / Math.max(1, lanternTex.height);
  const lanternH = 92;
  const lanternW = lanternH * aspect;

  for (const pos of GARLAND_LANTERNS) {
    const glow = new Sprite(glowTex);

    glow.anchor.set(0.5);
    glow.position.set(pos.x, pos.y + lanternH * 0.44);
    glow.width = 122;
    glow.height = 122;
    glow.tint = 0xf4a64a;
    glow.alpha = 0;
    wrap.addChild(glow);
    glows.push(glow);

    const lantern = new Sprite(lanternTex);

    lantern.anchor.set(0.5, 0.06);
    lantern.position.set(pos.x, pos.y);
    lantern.width = lanternW;
    lantern.height = lanternH;
    wrap.addChild(lantern);
    lanterns.push(lantern);
  }

  return { root: wrap, glows, lanterns };
}

function buildBuildingNodes(
  world: Container,
  textures: Record<string, Texture>,
  shadowTex: Texture,
  callbacks: StreetWorldCallbacks,
): BuildingNode[] {
  const nodes: BuildingNode[] = [];

  for (const spec of STREET_3D_BUILDINGS) {
    const root = new Container();
    const shadow = new Sprite(shadowTex);

    shadow.anchor.set(0.5);
    shadow.tint = 0x2b1f14;
    shadow.alpha = spec.isBackdrop ? 0.14 : 0.28;
    shadow.width = spec.worldW * 0.92;
    shadow.height = 56;
    shadow.position.set(0, spec.worldH * 0.47);
    root.addChild(shadow);

    const sprite = new Sprite(textures[spec.image]);

    sprite.anchor.set(0.5);
    sprite.width = spec.worldW;
    sprite.height = spec.worldH;
    root.addChild(sprite);

    if (spec.stationId) {
      root.cursor = 'pointer';
      root.on('pointerover', () => callbacks.setPointerHover(spec.id));
      root.on('pointerout', () => callbacks.clearPointerHover(spec.id));
      root.on('pointertap', () => callbacks.onClickBuilding(spec));
    }

    world.addChild(root);
    nodes.push({ spec, root, sprite, hoverProgress: 0 });
  }

  return nodes;
}

function buildPropNodes(
  world: Container,
  textures: Record<string, Texture>,
  shadowTex: Texture,
  callbacks: StreetWorldCallbacks,
): PropNode[] {
  const nodes: PropNode[] = [];

  for (let pIdx = 0; pIdx < STREET_3D_PROPS.length; pIdx += 1) {
    const spec = STREET_3D_PROPS[pIdx];

    if (!spec) {
      continue;
    }
    const root = new Container();

    root.cursor = 'pointer';

    const shadow = new Sprite(shadowTex);

    shadow.anchor.set(0.5);
    shadow.tint = 0x221810;
    shadow.alpha = 0.28;
    shadow.width = spec.worldW * 0.86;
    shadow.height = 24;
    shadow.position.set(0, spec.worldH * 0.44);
    root.addChild(shadow);

    const aura = new Sprite(shadowTex);

    aura.anchor.set(0.5);
    aura.tint = 0xf7d288;
    aura.alpha = 0.36;
    aura.width = spec.worldW * 1.42;
    aura.height = spec.worldH * 1.42;
    root.addChild(aura);

    const sprite = new Sprite(textures[spec.image]);

    sprite.anchor.set(0.5);
    sprite.width = spec.worldW;
    sprite.height = spec.worldH;
    root.addChild(sprite);

    let zzzText: Text | null = null;

    if (spec.actionKind === 'cat') {
      zzzText = new Text({
        text: 'Zzz',
        style: {
          fontFamily: '"Noto Serif TC", serif',
          fontSize: 18,
          fontWeight: '700',
          fill: 0xfcfbf7,
          stroke: { color: 0x2a2018, width: 3 },
        },
      });
      zzzText.anchor.set(0.5);
      root.addChild(zzzText);
    }

    root.on('pointerover', () => callbacks.setPointerHover(spec.id));
    root.on('pointerout', () => callbacks.clearPointerHover(spec.id));
    root.on('pointertap', () => callbacks.onClickProp(spec));

    world.addChild(root);
    nodes.push({ spec, root, aura, sprite, zzzText, hoverProgress: 0, phaseOffset: pIdx * 1.1 });
  }

  return nodes;
}

function buildEndwallNode(
  world: Container,
  textures: Record<string, Texture>,
  shadowTex: Texture,
  callbacks: StreetWorldCallbacks,
): EndwallPortalNodes {
  const endwallRoot = new Container();

  endwallRoot.cursor = 'pointer';
  const endShadow = new Sprite(shadowTex);

  endShadow.anchor.set(0.5);
  endShadow.tint = 0x22160e;
  endShadow.alpha = 0.34;
  endShadow.width = STREET_3D_CONFIG.endwallWorldW * 0.88;
  endShadow.height = 64;
  endShadow.position.set(0, STREET_3D_CONFIG.endwallWorldH * 0.47);
  endwallRoot.addChild(endShadow);

  // 拱門內專屬海景視窗（精準遮罩於水門拱洞內）
  const archSeaContainer = new Container();
  const archSeaMask = new Graphics();

  archSeaMask.moveTo(-148, 314);
  archSeaMask.lineTo(-148, 144);
  archSeaMask.arc(0, 144, 148, Math.PI, 0, false);
  archSeaMask.lineTo(148, 314);
  archSeaMask.closePath();
  archSeaMask.fill(0xffffff);

  const archSeaDaySprite = new Sprite(textures['./art/street-3d-sea-day.webp']);

  archSeaDaySprite.anchor.set(0.56, 0.56);
  const archSeaDuskSprite = new Sprite(textures['./art/street-3d-sea-dusk.webp']);

  archSeaDuskSprite.anchor.set(0.56, 0.56);
  archSeaDuskSprite.alpha = 0;

  archSeaContainer.addChild(archSeaDaySprite, archSeaDuskSprite, archSeaMask);
  archSeaContainer.mask = archSeaMask;
  endwallRoot.addChild(archSeaContainer);

  const endwallSprite = new Sprite(textures['./art/arcade-pier5-gate.webp']);

  endwallSprite.anchor.set(0.5);
  endwallSprite.width = STREET_3D_CONFIG.endwallWorldW;
  endwallSprite.height = STREET_3D_CONFIG.endwallWorldH;
  endwallRoot.addChild(endwallSprite);

  endwallRoot.on('pointerover', () => callbacks.setPointerHover('pier5-endwall'));
  endwallRoot.on('pointerout', () => callbacks.clearPointerHover('pier5-endwall'));
  endwallRoot.on('pointertap', () => callbacks.onClickEndwall());
  world.addChild(endwallRoot);

  return { endwallRoot, endwallSprite, archSeaDaySprite, archSeaDuskSprite };
}

export function buildStreetWorldNodes(
  world: Container,
  textures: Record<string, Texture>,
  callbacks: StreetWorldCallbacks,
) {
  const shadowTex = getSoftCircleTexture();
  const buildingNodes = buildBuildingNodes(world, textures, shadowTex, callbacks);
  const lanternTex = textures['./art/lantern-prop-lit.webp'] ?? Texture.EMPTY;
  const garlandNodes: GarlandNode[] = STREET_3D_GARLANDS.map((spec) => {
    const created = createGarlandGraphic(lanternTex);

    world.addChild(created.root);

    return { worldZ: spec.worldZ, ...created };
  });
  const propNodes = buildPropNodes(world, textures, shadowTex, callbacks);
  const endwallPortal = buildEndwallNode(world, textures, shadowTex, callbacks);

  return { buildingNodes, garlandNodes, propNodes, ...endwallPortal };
}

export function updateGarlandNodes(
  garlandNodes: GarlandNode[],
  camX: number,
  camY: number,
  camZ: number,
  vpX: number,
  vpY: number,
  viewportScale: number,
  currentSunsetMix: number,
  nowMs: number,
) {
  for (let gIdx = 0; gIdx < garlandNodes.length; gIdx += 1) {
    const garland = garlandNodes[gIdx];

    if (!garland) {
      continue;
    }
    const pose = projectStreetPoint(0, -225, garland.worldZ, camX, camY, camZ, vpX, vpY, viewportScale);

    if (!pose.isVisible) {
      garland.root.visible = false;
      continue;
    }
    const nearFactor = Math.max(0, Math.min(1, 1 - pose.dz / 1150));
    const nearZoomBoost = 1 + Math.pow(nearFactor, 1.5) * 0.52;
    let lanternAlpha = 1;

    if (pose.dz > 3850) {
      lanternAlpha = Math.max(
        0,
        (STREET_3D_CONFIG.maxRenderDz - pose.dz) / (STREET_3D_CONFIG.maxRenderDz - 3850),
      );
    } else if (pose.dz < 230) {
      lanternAlpha = Math.max(
        0,
        (pose.dz - STREET_3D_CONFIG.minRenderDz) / (230 - STREET_3D_CONFIG.minRenderDz),
      );
    }

    garland.root.visible = lanternAlpha > 0.01;
    garland.root.position.set(pose.screenX, pose.screenY);
    garland.root.scale.set(pose.scale * nearZoomBoost);
    garland.root.alpha = lanternAlpha;
    garland.root.zIndex = pose.zIndex + 2010;
    for (let lIdx = 0; lIdx < garland.lanterns.length; lIdx += 1) {
      const lantern = garland.lanterns[lIdx];

      if (lantern) {
        lantern.rotation = Math.sin(nowMs * 0.002 + gIdx * 0.9 + lIdx * 0.7) * 0.065;
      }
    }
    for (const glow of garland.glows) {
      glow.alpha = 0.16 + currentSunsetMix * 0.42 + nearFactor * 0.14;
    }
  }
}

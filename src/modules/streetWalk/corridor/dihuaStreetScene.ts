import { Application, Assets, Container, Graphics, Sprite, Texture } from 'pixi.js';
import {
  STREET_3D_BUILDINGS,
  STREET_3D_CONFIG,
  STREET_3D_PROPS,
  projectStreetPoint,
  type StreetBuildingSpec,
  type StreetSidewalkPropSpec,
} from '@/core/data/corridorLayout';
import {
  STREET_BACKDROP_ASSETS,
  buildStreetBackdropNodes,
  updateStreetBackdropNodes,
  type StreetBackdropNodes,
} from './dihuaBackdropUpdater';
import {
  buildStreetWorldNodes,
  updateGarlandNodes,
  type BuildingNode,
  type GarlandNode,
  type PropNode,
} from './dihuaStreetBuilders';
import { updateStreetPropNodes } from './dihuaPropUpdater';

export interface StreetCameraState {
  camX: number;
  camY: number;
  camZ: number;
  vpRatioX: number;
  isSunsetMode: boolean;
  canInteract: boolean;
}

export interface OverlayAnchor {
  id: string;
  screenX: number;
  screenY: number;
  scale: number;
  opacity: number;
  isVisible: boolean;
  isHovered: boolean;
  zIndex: number;
}

export interface DihuaStreetOverlayFrame {
  buildings: Record<string, OverlayAnchor>;
  props: Record<string, OverlayAnchor>;
  endwall: OverlayAnchor;
}

export interface DihuaStreetSceneOptions {
  container: HTMLElement;
  onReady: () => void;
  onClickBuilding: (bldg: StreetBuildingSpec) => void;
  onClickProp: (prop: StreetSidewalkPropSpec) => void;
  onClickEndwall: () => void;
  onOverlayFrame: (frame: DihuaStreetOverlayFrame) => void;
}

export interface DihuaStreetSceneController {
  renderCamera: (cam: StreetCameraState, nowMs: number) => void;
  setExternalHover: (id: string | null) => void;
  destroy: () => void;
}

interface StreetSceneState {
  isDisposed: boolean;
  isReady: boolean;
  app: Application | null;
  externalHoverId: string | null;
  pointerHoverId: string | null;
  currentSunsetMix: number;
  backdropNodes: StreetBackdropNodes | null;
  duskWashGfx: Graphics | null;
  buildingNodes: BuildingNode[];
  propNodes: PropNode[];
  garlandNodes: GarlandNode[];
  endwallRoot: Container | null;
  endwallSprite: Sprite | null;
  archSeaDaySprite: Sprite | null;
  archSeaDuskSprite: Sprite | null;
  endwallHoverProgress: number;
  latestCamera: StreetCameraState;
}

function applyVisibleBuildingPose(
  node: BuildingNode,
  pose: ReturnType<typeof projectStreetPoint>,
  canInteract: boolean,
  currentSunsetMix: number,
) {
  const { spec, root, sprite } = node;

  root.visible = true;
  root.position.set(pose.screenX, pose.screenY);
  root.scale.set(pose.scale);
  root.alpha = pose.opacity * (spec.baseAlpha ?? 1);
  root.zIndex = spec.isBackdrop ? Math.max(1, Math.round(pose.zIndex * 0.25)) : pose.zIndex + 2000;
  const interactiveNow = Boolean(spec.stationId) && canInteract && pose.dz > 280 && pose.dz < 3600;

  root.eventMode = interactiveNow ? 'static' : 'none';
  const backdropTint = currentSunsetMix > 0.5 ? 0xeed8c2 : 0xede8df;

  sprite.tint = spec.isBackdrop ? backdropTint : 0xffffff;
  const liftScale = 1 + node.hoverProgress * 0.035;

  sprite.scale.set(
    (spec.worldW / sprite.texture.width) * liftScale,
    (spec.worldH / sprite.texture.height) * liftScale,
  );
  sprite.position.set(0, -node.hoverProgress * 8);
}

function updateSingleBuildingNode(
  node: BuildingNode,
  cam: StreetCameraState,
  vpX: number,
  vpY: number,
  viewportScale: number,
  activeHover: string | null,
  currentSunsetMix: number,
): OverlayAnchor | null {
  const { spec, root } = node;
  const pose = projectStreetPoint(
    spec.worldX,
    spec.worldY,
    spec.worldZ,
    cam.camX,
    cam.camY,
    cam.camZ,
    vpX,
    vpY,
    viewportScale,
  );
  const isHovered = Boolean(spec.stationId) && activeHover === spec.id;

  node.hoverProgress += ((isHovered ? 1 : 0) - node.hoverProgress) * 0.18;

  if (!pose.isVisible) {
    root.visible = false;
  } else {
    applyVisibleBuildingPose(node, pose, cam.canInteract, currentSunsetMix);
  }

  if (!spec.stationId) {
    return null;
  }
  const inLabelRange = pose.isVisible && pose.dz > 320 && pose.dz < 3500;
  const labelShiftX = spec.side === 'left' ? 115 : -115;

  return {
    id: spec.id,
    screenX: pose.screenX + labelShiftX * pose.scale,
    screenY: pose.screenY + spec.worldH * 0.36 * pose.scale,
    scale: Math.max(0.55, Math.min(1.08, pose.scale)),
    opacity: inLabelRange ? pose.opacity : 0,
    isVisible: inLabelRange,
    isHovered,
    zIndex: Math.min(35, Math.max(8, Math.round((pose.zIndex / 6200) * 26) + 8)),
  };
}

function updateEndwallAnchor(
  scene: StreetSceneState,
  cam: StreetCameraState,
  vpX: number,
  vpY: number,
  viewportScale: number,
  activeHover: string | null,
): OverlayAnchor {
  const endPose = projectStreetPoint(
    0,
    STREET_3D_CONFIG.endwallWorldY,
    STREET_3D_CONFIG.endwallWorldZ,
    cam.camX,
    cam.camY,
    cam.camZ,
    vpX,
    vpY,
    viewportScale,
  );
  const isEndHovered = activeHover === 'pier5-endwall';

  scene.endwallHoverProgress += ((isEndHovered ? 1 : 0) - scene.endwallHoverProgress) * 0.16;

  if (scene.endwallRoot && scene.endwallSprite) {
    if (!endPose.isVisible) {
      scene.endwallRoot.visible = false;
    } else {
      scene.endwallRoot.visible = true;
      scene.endwallRoot.position.set(endPose.screenX, endPose.screenY);
      scene.endwallRoot.scale.set(endPose.scale);
      scene.endwallRoot.alpha = endPose.opacity;
      scene.endwallRoot.zIndex = endPose.zIndex + 2000;
      scene.endwallRoot.eventMode = cam.canInteract && endPose.dz > 280 ? 'static' : 'none';
      const boost = 1 + scene.endwallHoverProgress * 0.014;

      scene.endwallSprite.scale.set(
        (STREET_3D_CONFIG.endwallWorldW / scene.endwallSprite.texture.width) * boost,
        (STREET_3D_CONFIG.endwallWorldH / scene.endwallSprite.texture.height) * boost,
      );
      if (scene.archSeaDaySprite && scene.archSeaDuskSprite) {
        const progress = Math.max(0, Math.min(1.35, cam.camZ / STREET_3D_CONFIG.maxCameraZ));
        const seaTexH = Math.max(1, scene.archSeaDaySprite.texture.height);
        const portalScale = (405 / seaTexH) * (1 + progress * 0.16) * boost;
        const portalX = -cam.camX * 0.14;
        const portalY = 158 - cam.camY * 0.08;

        scene.archSeaDaySprite.scale.set(portalScale);
        scene.archSeaDaySprite.position.set(portalX, portalY);
        scene.archSeaDuskSprite.scale.set(portalScale);
        scene.archSeaDuskSprite.position.set(portalX, portalY);
        scene.archSeaDuskSprite.alpha = scene.currentSunsetMix;
      }
    }
  }

  const inRange = endPose.isVisible && endPose.dz < 3600;

  return {
    id: 'pier5-endwall',
    screenX: endPose.screenX,
    screenY: endPose.screenY + STREET_3D_CONFIG.endwallWorldH * 0.43 * endPose.scale,
    scale: Math.max(0.58, Math.min(1.02, endPose.scale)),
    opacity: inRange ? endPose.opacity : 0,
    isVisible: inRange,
    isHovered: isEndHovered,
    zIndex: 34,
  };
}

function renderStreetSceneCamera(
  scene: StreetSceneState,
  cam: StreetCameraState,
  nowMs: number,
  onOverlayFrame: (frame: DihuaStreetOverlayFrame) => void,
) {
  scene.latestCamera = cam;
  if (!scene.isReady || !scene.app || scene.isDisposed) {
    return;
  }
  const vw = scene.app.screen.width;
  const vh = scene.app.screen.height;

  if (vw < 100 || vh < 100) {
    return;
  }

  scene.currentSunsetMix += ((cam.isSunsetMode ? 1 : 0) - scene.currentSunsetMix) * 0.08;
  const viewportScale = Math.min(vw / 1380, vh / 860);
  const vpX = vw * cam.vpRatioX;
  const vpY = vh * STREET_3D_CONFIG.horizonRatioY;

  if (scene.backdropNodes) {
    updateStreetBackdropNodes(
      scene.backdropNodes,
      cam,
      vw,
      vh,
      vpX,
      vpY,
      viewportScale,
      scene.currentSunsetMix,
    );
  }

  const activeHover = cam.canInteract ? (scene.pointerHoverId ?? scene.externalHoverId) : null;
  const overlayBuildings: Record<string, OverlayAnchor> = {};

  for (const node of scene.buildingNodes) {
    const anchor = updateSingleBuildingNode(
      node,
      cam,
      vpX,
      vpY,
      viewportScale,
      activeHover,
      scene.currentSunsetMix,
    );

    if (anchor) {
      overlayBuildings[anchor.id] = anchor;
    }
  }

  updateGarlandNodes(
    scene.garlandNodes,
    cam.camX,
    cam.camY,
    cam.camZ,
    vpX,
    vpY,
    viewportScale,
    scene.currentSunsetMix,
    nowMs,
  );
  const overlayProps = updateStreetPropNodes(
    scene.propNodes,
    cam,
    vpX,
    vpY,
    viewportScale,
    activeHover,
    nowMs,
  );
  const endwallAnchor = updateEndwallAnchor(scene, cam, vpX, vpY, viewportScale, activeHover);

  if (scene.duskWashGfx) {
    scene.duskWashGfx.clear();
    if (scene.currentSunsetMix > 0.01) {
      scene.duskWashGfx.rect(0, 0, vw, vh);
      scene.duskWashGfx.fill({ color: 0xc97b42, alpha: scene.currentSunsetMix * 0.12 });
    }
  }

  onOverlayFrame({ buildings: overlayBuildings, props: overlayProps, endwall: endwallAnchor });
}

async function initDihuaStreetApp(scene: StreetSceneState, options: DihuaStreetSceneOptions) {
  const pixiApp = new Application();

  scene.app = pixiApp;
  await pixiApp.init({
    resizeTo: options.container,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    backgroundColor: 0xf4efe2,
    backgroundAlpha: 1,
    preference: 'webgl',
  });
  if (scene.isDisposed) {
    pixiApp.destroy({ removeView: true }, { children: true, texture: false });

    return;
  }

  pixiApp.canvas.style.display = 'block';
  pixiApp.canvas.style.width = '100%';
  pixiApp.canvas.style.height = '100%';
  options.container.appendChild(pixiApp.canvas);

  const urls = Array.from(
    new Set([
      ...STREET_BACKDROP_ASSETS,
      './art/arcade-pier5-gate.webp',
      './art/lantern-prop-lit.webp',
      ...STREET_3D_BUILDINGS.map((b) => b.image),
      ...STREET_3D_PROPS.map((p) => p.image),
    ]),
  );
  const loadedEntries = await Promise.all(
    urls.map(async (url) => [url, (await Assets.load(url)) as Texture] as const),
  );

  if (scene.isDisposed) {
    return;
  }

  const textures = Object.fromEntries(loadedEntries);

  scene.backdropNodes = buildStreetBackdropNodes(pixiApp.stage, textures);

  const world = new Container();

  world.sortableChildren = true;
  pixiApp.stage.addChild(world);

  const built = buildStreetWorldNodes(world, textures, {
    setPointerHover: (id) => {
      scene.pointerHoverId = id;
    },
    clearPointerHover: (id) => {
      if (scene.pointerHoverId === id) {
        scene.pointerHoverId = null;
      }
    },
    onClickBuilding: options.onClickBuilding,
    onClickProp: options.onClickProp,
    onClickEndwall: options.onClickEndwall,
  });

  scene.buildingNodes = built.buildingNodes;
  scene.garlandNodes = built.garlandNodes;
  scene.propNodes = built.propNodes;
  scene.endwallRoot = built.endwallRoot;
  scene.endwallSprite = built.endwallSprite;
  scene.archSeaDaySprite = built.archSeaDaySprite;
  scene.archSeaDuskSprite = built.archSeaDuskSprite;

  scene.duskWashGfx = new Graphics();
  pixiApp.stage.addChild(scene.duskWashGfx);
  scene.isReady = true;
  renderStreetSceneCamera(scene, scene.latestCamera, performance.now(), options.onOverlayFrame);
  options.onReady();
}

export function createDihuaStreetScene(
  options: DihuaStreetSceneOptions,
): DihuaStreetSceneController {
  const scene: StreetSceneState = {
    isDisposed: false,
    isReady: false,
    app: null,
    externalHoverId: null,
    pointerHoverId: null,
    currentSunsetMix: 0,
    backdropNodes: null,
    duskWashGfx: null,
    buildingNodes: [],
    propNodes: [],
    garlandNodes: [],
    endwallRoot: null,
    endwallSprite: null,
    archSeaDaySprite: null,
    archSeaDuskSprite: null,
    endwallHoverProgress: 0,
    latestCamera: { camX: 0, camY: 0, camZ: 0, vpRatioX: 0.5, isSunsetMode: false, canInteract: true },
  };

  void initDihuaStreetApp(scene, options);

  return {
    renderCamera: (cam, nowMs) => renderStreetSceneCamera(scene, cam, nowMs, options.onOverlayFrame),
    setExternalHover: (id) => {
      scene.externalHoverId = id;
    },
    destroy() {
      scene.isDisposed = true;
      scene.isReady = false;
      if (scene.app) {
        try {
          if (scene.app.canvas.parentNode === options.container) {
            options.container.removeChild(scene.app.canvas);
          }
          scene.app.destroy({ removeView: true }, { children: true, texture: false });
        } catch {
          // 忽略瀏覽器釋放 WebGL Context 誤差
        }
      }
      scene.app = null;
    },
  };
}

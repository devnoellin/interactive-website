import { Application, Container, Graphics, Sprite, Texture, type FederatedPointerEvent } from 'pixi.js';
import { loadPixiTextures, mountPixiStage } from '@/engine/pixi/createPixiStage';
import { PixiParticleSystem } from '@/engine/pixi/pixiParticles';
import {
  HERBAL_LOGICAL_H as LOGICAL_H,
  HERBAL_LOGICAL_W as LOGICAL_W,
  HERBAL_PAPER_X as PAPER_X,
  HERBAL_PAPER_Y as PAPER_Y,
  HERB_SPECS,
  isInsidePaper,
  PAPER_SLOTS,
  stepHerbalSceneFrame,
  updateAllHerbTargets,
  type HerbalSceneRuntime,
  type HerbNode,
} from './herbalPackingHelpers';

export interface HerbalPackingCallbacks {
  onPlacedChange: (placedIds: string[]) => void;
  onHoverHerb: (herbId: string | null) => void;
  onPacked: () => void;
}

export interface HerbalPackingController {
  wrapNow: () => void;
  reset: () => void;
  setInitialPacked: (ids: string[]) => void;
  destroy: () => void;
}

function toggleHerbPlacement(
  rt: HerbalSceneRuntime,
  herbId: string,
  shouldSpawnSparkle: boolean,
  callbacks: HerbalPackingCallbacks,
) {
  if (rt.isPacked || rt.isFolding) {
    return;
  }
  if (rt.placedIds.includes(herbId)) {
    rt.placedIds = rt.placedIds.filter((id) => id !== herbId);
    callbacks.onPlacedChange([...rt.placedIds]);
    updateAllHerbTargets(rt);

    return;
  }
  if (rt.placedIds.length >= 3) {
    return;
  }
  rt.placedIds = [...rt.placedIds, herbId];
  callbacks.onPlacedChange([...rt.placedIds]);
  updateAllHerbTargets(rt);
  if (shouldSpawnSparkle) {
    const slot = PAPER_SLOTS[rt.placedIds.length - 1] ?? PAPER_SLOTS[0];

    rt.particles?.burstSparkles(slot.x, slot.y, 10, [0xf6dfa0, 0xd88c4a, 0xfff7de]);
  }
}

function triggerWrap(rt: HerbalSceneRuntime) {
  if (rt.isPacked || rt.isFolding || rt.placedIds.length < 3) {
    return;
  }
  rt.isFolding = true;
  rt.foldProgress = 0;
  updateAllHerbTargets(rt);
}

function buildHerbalNodes(
  world: Container,
  textures: Record<string, Texture>,
  rt: HerbalSceneRuntime,
  callbacks: HerbalPackingCallbacks,
) {
  const herbLayer = new Container();

  herbLayer.sortableChildren = true;
  herbLayer.zIndex = 18;
  world.addChild(herbLayer);

  for (const spec of HERB_SPECS) {
    const shadow = new Graphics().ellipse(0, 0, 56, 22).fill({ color: 0x241409, alpha: 0.28 });

    shadow.position.set(spec.x, spec.y + 42);
    shadow.zIndex = 1;
    herbLayer.addChild(shadow);

    const sprite = new Sprite(textures[spec.tex]);

    sprite.anchor.set(0.5);
    sprite.position.set(spec.x, spec.y);
    sprite.rotation = spec.rot;
    sprite.scale.set(0.52);
    sprite.zIndex = 5;
    sprite.eventMode = 'static';
    sprite.cursor = 'grab';
    herbLayer.addChild(sprite);

    const node: HerbNode = {
      id: spec.id,
      sprite,
      shadow,
      homeX: spec.x,
      homeY: spec.y,
      homeRot: spec.rot,
      targetX: spec.x,
      targetY: spec.y,
      targetRot: spec.rot,
      targetScale: 0.52,
      isHovered: false,
    };

    rt.herbNodes.push(node);

    sprite.on('pointerover', () => {
      if (!rt.isPacked) {
        node.isHovered = true;
        callbacks.onHoverHerb(node.id);
      }
    });
    sprite.on('pointerout', () => {
      node.isHovered = false;
      callbacks.onHoverHerb(null);
    });
    sprite.on('pointerdown', (e: FederatedPointerEvent) => {
      if (rt.isPacked || rt.isFolding) {
        return;
      }
      const pos = e.getLocalPosition(world);

      rt.draggingId = node.id;
      rt.dragStartX = pos.x;
      rt.dragStartY = pos.y;
      rt.hasDragMoved = false;
      rt.dragOffsetX = node.sprite.x - pos.x;
      rt.dragOffsetY = node.sprite.y - pos.y;
      node.sprite.cursor = 'grabbing';
      node.sprite.zIndex = 40;
    });
  }
}

function bindHerbalDragEvents(
  app: Application,
  world: Container,
  rt: HerbalSceneRuntime,
  callbacks: HerbalPackingCallbacks,
) {
  app.stage.on('pointermove', (e: FederatedPointerEvent) => {
    if (!rt.draggingId) {
      return;
    }
    const node = rt.herbNodes.find((item) => item.id === rt.draggingId);

    if (!node) {
      return;
    }
    const pos = e.getLocalPosition(world);

    if (Math.hypot(pos.x - rt.dragStartX, pos.y - rt.dragStartY) > 10) {
      rt.hasDragMoved = true;
    }
    node.sprite.x = Math.max(80, Math.min(LOGICAL_W - 80, pos.x + rt.dragOffsetX));
    node.sprite.y = Math.max(250, Math.min(LOGICAL_H - 60, pos.y + rt.dragOffsetY));
    rt.isOverPaper = isInsidePaper(node.sprite.x, node.sprite.y);
  });

  const handleRelease = () => {
    if (!rt.draggingId) {
      return;
    }
    const node = rt.herbNodes.find((item) => item.id === rt.draggingId);
    const releasedId = rt.draggingId;
    const moved = rt.hasDragMoved;

    rt.draggingId = null;
    rt.isOverPaper = false;
    if (!node) {
      return;
    }
    node.sprite.cursor = 'grab';
    node.sprite.zIndex = 5;
    if (!moved) {
      toggleHerbPlacement(rt, releasedId, true, callbacks);

      return;
    }
    const droppedIn = isInsidePaper(node.sprite.x, node.sprite.y);
    const alreadyIn = rt.placedIds.includes(releasedId);

    if (droppedIn && !alreadyIn && rt.placedIds.length < 3) {
      toggleHerbPlacement(rt, releasedId, true, callbacks);
    } else if (!droppedIn && alreadyIn) {
      toggleHerbPlacement(rt, releasedId, false, callbacks);
    }
  };

  app.stage.on('pointerup', handleRelease);
  app.stage.on('pointerupoutside', handleRelease);
}

async function setupHerbalSceneWorld(
  app: Application,
  world: Container,
  rt: HerbalSceneRuntime,
  callbacks: HerbalPackingCallbacks,
) {
  const textures = await loadPixiTextures([
    './art/herbal-counter-stage.webp',
    './art/herbal-paper-open.webp',
    './art/herbal-pack-folded.webp',
    ...HERB_SPECS.map((item) => item.tex),
  ]);

  const bg = new Sprite(textures['./art/herbal-counter-stage.webp']);

  bg.width = LOGICAL_W;
  bg.height = LOGICAL_H;
  bg.zIndex = 0;
  world.addChild(bg);

  rt.particles = new PixiParticleSystem(60);
  world.addChild(rt.particles.layer);

  rt.paperGlow = new Graphics().ellipse(PAPER_X, PAPER_Y, 210, 148).fill({ color: 0xf7e3b2, alpha: 0.28 });
  rt.paperGlow.alpha = 0;
  rt.paperGlow.zIndex = 8;
  world.addChild(rt.paperGlow);

  rt.paperShadow = new Graphics().ellipse(PAPER_X, PAPER_Y + 18, 195, 118).fill({ color: 0x221409, alpha: 0.25 });
  rt.paperShadow.zIndex = 9;
  world.addChild(rt.paperShadow);

  rt.openPaper = new Sprite(textures['./art/herbal-paper-open.webp']);
  rt.openPaper.anchor.set(0.5);
  rt.openPaper.position.set(PAPER_X, PAPER_Y);
  rt.openPaper.scale.set(0.84);
  rt.openPaper.zIndex = 10;
  rt.openPaper.eventMode = 'static';
  rt.openPaper.on('pointertap', () => triggerWrap(rt));
  world.addChild(rt.openPaper);

  rt.packShadow = new Graphics().ellipse(PAPER_X, PAPER_Y + 72, 155, 42).fill({ color: 0x1e1108, alpha: 0.34 });
  rt.packShadow.zIndex = 24;
  rt.packShadow.alpha = rt.isPacked ? 1 : 0;
  world.addChild(rt.packShadow);

  rt.foldedPack = new Sprite(textures['./art/herbal-pack-folded.webp']);
  rt.foldedPack.anchor.set(0.5);
  rt.foldedPack.position.set(PAPER_X, PAPER_Y);
  rt.foldedPack.scale.set(rt.isPacked ? 0.88 : 0.4);
  rt.foldedPack.alpha = rt.isPacked ? 1 : 0;
  rt.foldedPack.zIndex = 25;
  world.addChild(rt.foldedPack);

  buildHerbalNodes(world, textures, rt, callbacks);
  bindHerbalDragEvents(app, world, rt, callbacks);
  updateAllHerbTargets(rt);

  if (rt.isPacked) {
    rt.openPaper.alpha = 0;
    rt.paperShadow.alpha = 0;
    rt.herbNodes.forEach((n) => {
      n.sprite.alpha = 0;
      n.shadow.alpha = 0;
    });
  }

  app.ticker.add((ticker) => {
    stepHerbalSceneFrame(rt, Math.min(0.05, ticker.deltaMS / 1000), callbacks);
  });
}

export function createHerbalPackingScene(
  mountEl: HTMLElement,
  initialPlaced: string[],
  isInitiallyPacked: boolean,
  callbacks: HerbalPackingCallbacks,
): HerbalPackingController {
  const rt: HerbalSceneRuntime = {
    placedIds: [...initialPlaced],
    isFolding: false,
    isPacked: isInitiallyPacked,
    foldProgress: isInitiallyPacked ? 1 : 0,
    draggingId: null,
    dragStartX: 0,
    dragStartY: 0,
    hasDragMoved: false,
    dragOffsetX: 0,
    dragOffsetY: 0,
    isOverPaper: false,
    herbNodes: [],
    particles: null,
    openPaper: null,
    paperShadow: null,
    paperGlow: null,
    foldedPack: null,
    packShadow: null,
  };

  const unmount = mountPixiStage({
    container: mountEl,
    logicalWidth: LOGICAL_W,
    logicalHeight: LOGICAL_H,
    backgroundColor: 0x7a5130,
    onReady: ({ app, world }) => setupHerbalSceneWorld(app, world, rt, callbacks),
  });

  return {
    wrapNow: () => triggerWrap(rt),
    reset() {
      rt.placedIds = [];
      rt.isFolding = false;
      rt.isPacked = false;
      rt.foldProgress = 0;
      rt.particles?.clear();
      updateAllHerbTargets(rt);
      callbacks.onPlacedChange([]);
    },
    setInitialPacked(ids: string[]) {
      rt.placedIds = [...ids];
      rt.isPacked = true;
      rt.isFolding = false;
      rt.foldProgress = 1;
      updateAllHerbTargets(rt);
    },
    destroy: () => unmount(),
  };
}

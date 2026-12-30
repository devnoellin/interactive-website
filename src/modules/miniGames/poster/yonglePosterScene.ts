import { Application, Container, Graphics, Sprite, Texture, type FederatedPointerEvent } from 'pixi.js';
import { loadPixiTextures, mountPixiStage } from '@/engine/pixi/createPixiStage';
import { PixiParticleSystem } from '@/engine/pixi/pixiParticles';

export interface YonglePosterCallbacks {
  onProgress: (snappedCount: number) => void;
  onComplete: () => void;
}

export interface YonglePosterController {
  reset: () => void;
  destroy: () => void;
}

interface PieceSpec {
  index: number;
  file: string;
  targetLeftPct: number;
  targetTopPct: number;
  widthPct: number;
  heightPct: number;
  scatterX: number;
  scatterY: number;
  scatterRot: number;
}

interface PieceNode {
  spec: PieceSpec;
  sprite: Sprite;
  shadow: Graphics;
  targetX: number;
  targetY: number;
  targetW: number;
  targetH: number;
  isSnapped: boolean;
  isHovered: boolean;
  desX: number;
  desY: number;
  desRot: number;
}

interface PosterSceneRuntime {
  draggingNode: PieceNode | null;
  dragOffsetX: number;
  dragOffsetY: number;
  dragStartX: number;
  dragStartY: number;
  hasDragMoved: boolean;
  topZ: number;
  isCompleted: boolean;
  nodes: PieceNode[];
  particles: PixiParticleSystem | null;
  intactPoster: Sprite | null;
  snapGuide: Graphics | null;
}

const LOGICAL_W = 1280;
const LOGICAL_H = 720;
const POSTER_W = 420;
const POSTER_H = 560;
const POSTER_X = (LOGICAL_W - POSTER_W) / 2;
const POSTER_Y = (LOGICAL_H - POSTER_H) / 2;

const PIECE_SPECS: PieceSpec[] = [
  { index: 0, file: './art/poster-piece-0.webp', targetLeftPct: 0, targetTopPct: 0, widthPct: 52.333, heightPct: 33.0, scatterX: 190, scatterY: 165, scatterRot: -0.14 },
  { index: 1, file: './art/poster-piece-1.webp', targetLeftPct: 48.0, targetTopPct: 0, widthPct: 52.0, heightPct: 33.125, scatterX: 1090, scatterY: 160, scatterRot: 0.15 },
  { index: 2, file: './art/poster-piece-2.webp', targetLeftPct: 0, targetTopPct: 29.75, widthPct: 52.0, heightPct: 38.0, scatterX: 210, scatterY: 365, scatterRot: 0.11 },
  { index: 3, file: './art/poster-piece-3.webp', targetLeftPct: 47.667, targetTopPct: 29.75, widthPct: 52.333, heightPct: 38.125, scatterX: 1075, scatterY: 370, scatterRot: -0.12 },
  { index: 4, file: './art/poster-piece-4.webp', targetLeftPct: 0, targetTopPct: 64.75, widthPct: 51.833, heightPct: 35.25, scatterX: 195, scatterY: 565, scatterRot: -0.16 },
  { index: 5, file: './art/poster-piece-5.webp', targetLeftPct: 48.0, targetTopPct: 65.0, widthPct: 52.0, heightPct: 35.0, scatterX: 1090, scatterY: 565, scatterRot: 0.14 },
];

function snapPosterPiece(rt: PosterSceneRuntime, node: PieceNode, callbacks: YonglePosterCallbacks) {
  if (node.isSnapped) {
    return;
  }
  node.isSnapped = true;
  node.desX = node.targetX;
  node.desY = node.targetY;
  node.desRot = 0;
  node.sprite.cursor = 'default';
  node.sprite.zIndex = 14 + node.spec.index;

  rt.particles?.burstSparkles(node.targetX, node.targetY, 12, [0xf8e2a2, 0xd86e4c, 0xfff8e2]);
  const snappedCount = rt.nodes.filter((n) => n.isSnapped).length;

  callbacks.onProgress(snappedCount);

  if (snappedCount >= PIECE_SPECS.length && !rt.isCompleted) {
    rt.isCompleted = true;
    rt.particles?.burstSparkles(LOGICAL_W / 2, LOGICAL_H / 2, 28, [0xffe7a0, 0xd86e4c, 0x5a94be, 0xfff8e2]);
    callbacks.onComplete();
  }
}

function buildPosterPieceNodes(
  world: Container,
  textures: Record<string, Texture>,
  rt: PosterSceneRuntime,
) {
  for (const spec of PIECE_SPECS) {
    const targetW = (spec.widthPct / 100) * POSTER_W;
    const targetH = (spec.heightPct / 100) * POSTER_H;
    const targetX = POSTER_X + (spec.targetLeftPct / 100) * POSTER_W + targetW / 2;
    const targetY = POSTER_Y + (spec.targetTopPct / 100) * POSTER_H + targetH / 2;

    const shadow = new Graphics()
      .roundRect(-targetW * 0.44, -targetH * 0.44, targetW * 0.88, targetH * 0.88, 6)
      .fill({ color: 0x1e130a, alpha: 0.28 });

    shadow.zIndex = 13;
    world.addChild(shadow);

    const sprite = new Sprite(textures[spec.file]);

    sprite.anchor.set(0.5);
    sprite.width = targetW;
    sprite.height = targetH;
    sprite.position.set(rt.isCompleted ? targetX : spec.scatterX, rt.isCompleted ? targetY : spec.scatterY);
    sprite.rotation = rt.isCompleted ? 0 : spec.scatterRot;
    sprite.zIndex = rt.isCompleted ? 14 + spec.index : 16 + spec.index;
    sprite.eventMode = 'static';
    sprite.cursor = rt.isCompleted ? 'default' : 'grab';
    world.addChild(sprite);

    const node: PieceNode = {
      spec,
      sprite,
      shadow,
      targetX,
      targetY,
      targetW,
      targetH,
      isSnapped: rt.isCompleted,
      isHovered: false,
      desX: rt.isCompleted ? targetX : spec.scatterX,
      desY: rt.isCompleted ? targetY : spec.scatterY,
      desRot: rt.isCompleted ? 0 : spec.scatterRot,
    };

    rt.nodes.push(node);

    sprite.on('pointerover', () => {
      if (!node.isSnapped) {
        node.isHovered = true;
      }
    });
    sprite.on('pointerout', () => {
      node.isHovered = false;
    });
    sprite.on('pointerdown', (e: FederatedPointerEvent) => {
      if (node.isSnapped) {
        return;
      }
      const pos = e.getLocalPosition(world);

      rt.draggingNode = node;
      rt.dragStartX = pos.x;
      rt.dragStartY = pos.y;
      rt.hasDragMoved = false;
      rt.dragOffsetX = node.sprite.x - pos.x;
      rt.dragOffsetY = node.sprite.y - pos.y;
      rt.topZ += 1;
      node.sprite.zIndex = rt.topZ;
      node.sprite.cursor = 'grabbing';
    });
  }
}

function bindPosterDragEvents(
  app: Application,
  world: Container,
  rt: PosterSceneRuntime,
  callbacks: YonglePosterCallbacks,
) {
  app.stage.on('pointermove', (e: FederatedPointerEvent) => {
    if (!rt.draggingNode) {
      return;
    }
    const pos = e.getLocalPosition(world);

    if (Math.hypot(pos.x - rt.dragStartX, pos.y - rt.dragStartY) > 8) {
      rt.hasDragMoved = true;
    }
    const nx = Math.max(90, Math.min(LOGICAL_W - 90, pos.x + rt.dragOffsetX));
    const ny = Math.max(80, Math.min(LOGICAL_H - 80, pos.y + rt.dragOffsetY));

    rt.draggingNode.sprite.position.set(nx, ny);
    rt.draggingNode.desX = nx;
    rt.draggingNode.desY = ny;
  });

  const handleRelease = () => {
    if (!rt.draggingNode) {
      return;
    }
    const node = rt.draggingNode;
    const moved = rt.hasDragMoved;

    rt.draggingNode = null;
    node.sprite.cursor = 'grab';
    const dist = Math.hypot(node.sprite.x - node.targetX, node.sprite.y - node.targetY);

    if (dist < 105 || !moved) {
      snapPosterPiece(rt, node, callbacks);
    }
  };

  app.stage.on('pointerup', handleRelease);
  app.stage.on('pointerupoutside', handleRelease);
}

function stepSinglePosterNode(node: PieceNode, isDragging: boolean, ease: number) {
  if (isDragging) {
    node.sprite.rotation += (0 - node.sprite.rotation) * ease;
  } else {
    node.sprite.x += (node.desX - node.sprite.x) * ease;
    node.sprite.y += (node.desY - node.sprite.y) * ease;
    node.sprite.rotation += (node.desRot - node.sprite.rotation) * ease;
  }

  let targetScaleMult = 1;

  if (isDragging) {
    targetScaleMult = 1.07;
  } else if (node.isHovered && !node.isSnapped) {
    targetScaleMult = 1.04;
  }
  node.sprite.width += (node.targetW * targetScaleMult - node.sprite.width) * ease;
  node.sprite.height += (node.targetH * targetScaleMult - node.sprite.height) * ease;
  node.shadow.position.set(node.sprite.x + (isDragging ? 14 : 5), node.sprite.y + (isDragging ? 18 : 6));
  node.shadow.rotation = node.sprite.rotation;
  if (node.isSnapped) {
    node.shadow.alpha = 0;
  } else {
    node.shadow.alpha = isDragging ? 0.34 : 0.22;
  }
}

function stepPosterFrame(rt: PosterSceneRuntime, dtSec: number) {
  const ease = 1 - Math.exp(-15 * dtSec);

  rt.snapGuide?.clear();

  if (rt.draggingNode && rt.snapGuide) {
    const dist = Math.hypot(
      rt.draggingNode.sprite.x - rt.draggingNode.targetX,
      rt.draggingNode.sprite.y - rt.draggingNode.targetY,
    );

    if (dist < 135) {
      rt.snapGuide
        .roundRect(
          rt.draggingNode.targetX - rt.draggingNode.targetW / 2,
          rt.draggingNode.targetY - rt.draggingNode.targetH / 2,
          rt.draggingNode.targetW,
          rt.draggingNode.targetH,
          4,
        )
        .fill({ color: 0xf7e3a8, alpha: 0.25 })
        .stroke({ color: 0xb85d43, width: 3, alpha: 0.85 });
    }
  }

  for (const node of rt.nodes) {
    stepSinglePosterNode(node, rt.draggingNode === node, ease);
  }

  if (rt.intactPoster) {
    const targetAlpha = rt.isCompleted ? 1 : 0;

    rt.intactPoster.alpha += (targetAlpha - rt.intactPoster.alpha) * (1 - Math.exp(-8 * dtSec));
  }
  rt.particles?.update(dtSec);
}

async function setupYonglePosterWorld(
  app: Application,
  world: Container,
  rt: PosterSceneRuntime,
  callbacks: YonglePosterCallbacks,
) {
  const textures = await loadPixiTextures([
    './art/kraft-texture.webp',
    './art/poster-yongle-1924.webp',
    ...PIECE_SPECS.map((s) => s.file),
  ]);

  const bgTile = new Sprite(textures['./art/kraft-texture.webp']);

  bgTile.width = LOGICAL_W;
  bgTile.height = LOGICAL_H;
  bgTile.zIndex = 0;
  world.addChild(bgTile);

  const boardTint = new Graphics().rect(0, 0, LOGICAL_W, LOGICAL_H).fill({ color: 0x7c542b, alpha: 0.16 });

  boardTint.zIndex = 1;
  world.addChild(boardTint);

  const frameShadow = new Graphics()
    .roundRect(POSTER_X + 8, POSTER_Y + 10, POSTER_W, POSTER_H, 4)
    .fill({ color: 0x26170b, alpha: 0.28 });

  frameShadow.zIndex = 3;
  world.addChild(frameShadow);

  const frameBg = new Graphics()
    .roundRect(POSTER_X, POSTER_Y, POSTER_W, POSTER_H, 4)
    .fill({ color: 0xf7efe0, alpha: 0.94 })
    .stroke({ color: 0x2a1f16, width: 3 });

  frameBg.zIndex = 4;
  world.addChild(frameBg);

  const ghostPoster = new Sprite(textures['./art/poster-yongle-1924.webp']);

  ghostPoster.position.set(POSTER_X, POSTER_Y);
  ghostPoster.width = POSTER_W;
  ghostPoster.height = POSTER_H;
  ghostPoster.alpha = 0.2;
  ghostPoster.zIndex = 5;
  world.addChild(ghostPoster);

  rt.snapGuide = new Graphics();
  rt.snapGuide.zIndex = 12;
  world.addChild(rt.snapGuide);

  rt.intactPoster = new Sprite(textures['./art/poster-yongle-1924.webp']);
  rt.intactPoster.position.set(POSTER_X, POSTER_Y);
  rt.intactPoster.width = POSTER_W;
  rt.intactPoster.height = POSTER_H;
  rt.intactPoster.alpha = rt.isCompleted ? 1 : 0;
  rt.intactPoster.zIndex = 45;
  world.addChild(rt.intactPoster);

  rt.particles = new PixiParticleSystem(60);
  world.addChild(rt.particles.layer);

  buildPosterPieceNodes(world, textures, rt);
  bindPosterDragEvents(app, world, rt, callbacks);

  app.ticker.add((ticker) => {
    stepPosterFrame(rt, Math.min(0.05, ticker.deltaMS / 1000));
  });
}

export function createYonglePosterScene(
  mountEl: HTMLElement,
  isInitiallyCompleted: boolean,
  callbacks: YonglePosterCallbacks,
): YonglePosterController {
  const rt: PosterSceneRuntime = {
    draggingNode: null,
    dragOffsetX: 0,
    dragOffsetY: 0,
    dragStartX: 0,
    dragStartY: 0,
    hasDragMoved: false,
    topZ: 20,
    isCompleted: isInitiallyCompleted,
    nodes: [],
    particles: null,
    intactPoster: null,
    snapGuide: null,
  };

  const unmount = mountPixiStage({
    container: mountEl,
    logicalWidth: LOGICAL_W,
    logicalHeight: LOGICAL_H,
    backgroundColor: 0xb68f5d,
    onReady: ({ app, world }) => setupYonglePosterWorld(app, world, rt, callbacks),
  });

  return {
    reset() {
      rt.isCompleted = false;
      rt.draggingNode = null;
      if (rt.intactPoster) {
        rt.intactPoster.alpha = 0;
      }
      rt.snapGuide?.clear();
      rt.particles?.clear();
      for (const node of rt.nodes) {
        node.isSnapped = false;
        node.desX = node.spec.scatterX;
        node.desY = node.spec.scatterY;
        node.desRot = node.spec.scatterRot;
        node.sprite.cursor = 'grab';
        node.sprite.zIndex = 16 + node.spec.index;
      }
      callbacks.onProgress(0);
    },
    destroy: () => unmount(),
  };
}

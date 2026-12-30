import { projectStreetPoint } from '@/core/data/corridorLayout';
import type { PropNode } from './dihuaStreetBuilders';
import type { OverlayAnchor, StreetCameraState } from './dihuaStreetScene';

function applyPropHoverPose(node: PropNode, nowMs: number) {
  const { spec, sprite } = node;
  const h = node.hoverProgress;
  const baseScaleX = spec.worldW / sprite.texture.width;
  const baseScaleY = spec.worldH / sprite.texture.height;

  let offsetY = 0;
  let rot = 0;
  let scaleBoost = 1 + h * 0.08;

  if (h > 0.02) {
    if (spec.hoverAnim === 'hop') {
      offsetY = -Math.abs(Math.sin(nowMs * 0.009)) * 12 * h - 4 * h;
    } else if (spec.hoverAnim === 'wiggle') {
      rot = Math.sin(nowMs * 0.012) * 0.09 * h;
      offsetY = -4 * h;
    } else {
      rot = Math.sin(nowMs * 0.007) * 0.06 * h;
      scaleBoost = 1 + h * 0.06;
    }
  }

  sprite.scale.set(baseScaleX * scaleBoost, baseScaleY * scaleBoost);
  sprite.position.set(0, offsetY);
  sprite.rotation = rot;
}

function updateVisiblePropNode(
  node: PropNode,
  pose: ReturnType<typeof projectStreetPoint>,
  canInteract: boolean,
  nowMs: number,
) {
  const { spec, root, aura, zzzText, phaseOffset } = node;

  root.visible = true;
  root.position.set(pose.screenX, pose.screenY);
  root.scale.set(pose.scale);
  root.alpha = pose.opacity;
  root.zIndex = pose.zIndex + 2025;
  root.eventMode = canInteract && pose.dz > 240 && pose.dz < 3600 ? 'static' : 'none';

  const breath = 0.5 + 0.5 * Math.sin(nowMs * 0.0024 + phaseOffset);
  const h = node.hoverProgress;

  if (spec.actionKind === 'none') {
    aura.alpha = h * 0.22;
  } else {
    aura.alpha = 0.28 + breath * 0.22 + h * 0.34;
  }
  const auraBoost = 1 + breath * 0.08 + h * 0.16;

  aura.width = spec.worldW * 1.42 * auraBoost;
  aura.height = spec.worldH * 1.42 * auraBoost;

  applyPropHoverPose(node, nowMs);

  if (zzzText) {
    const floatPhase = (nowMs * 0.0016) % 1;

    zzzText.position.set(spec.worldW * 0.28, -spec.worldH * 0.56 - floatPhase * 14);
    zzzText.alpha = (1 - h) * Math.sin(floatPhase * Math.PI);
  }
}

/**
 * 更新騎樓五件互動小物件（阿橘、蕨類、花布捲、茶罐、月老木凳）之投影姿態與懸停動畫。
 */
export function updateStreetPropNodes(
  propNodes: PropNode[],
  cam: StreetCameraState,
  vpX: number,
  vpY: number,
  viewportScale: number,
  activeHover: string | null,
  nowMs: number,
): Record<string, OverlayAnchor> {
  const overlayProps: Record<string, OverlayAnchor> = {};

  for (const node of propNodes) {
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

    const isHovered = activeHover === spec.id;

    node.hoverProgress += ((isHovered ? 1 : 0) - node.hoverProgress) * 0.2;

    if (!pose.isVisible) {
      root.visible = false;
    } else {
      updateVisiblePropNode(node, pose, cam.canInteract, nowMs);
    }

    const inInteractiveRange = pose.isVisible && isHovered && pose.dz > 240 && pose.dz < 3600;

    overlayProps[spec.id] = {
      id: spec.id,
      screenX: pose.screenX,
      screenY: pose.screenY - spec.worldH * 0.58 * pose.scale,
      scale: 1,
      opacity: pose.isVisible && isHovered ? pose.opacity : 0,
      isVisible: inInteractiveRange,
      isHovered,
      zIndex: 36,
    };
  }

  return overlayProps;
}

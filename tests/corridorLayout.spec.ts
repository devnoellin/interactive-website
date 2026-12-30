import { describe, expect, it } from 'vitest';
import {
  projectStreetPoint,
  STREET_3D_BUILDINGS,
  STREET_3D_CONFIG,
  STREET_3D_GARLANDS,
  STREET_3D_PROPS,
} from '@/core/data/corridorLayout';

describe('data/corridorLayout', () => {
  it('應正確剔除超出可視深度範圍（過近或過遠）的街景節點', () => {
    const tooClose = projectStreetPoint(0, 0, 100, 0, 0, 0, 720, 450, 1);
    const tooFar = projectStreetPoint(0, 0, 6000, 0, 0, 0, 720, 450, 1);

    expect(tooClose.isVisible).toBe(false);
    expect(tooFar.isVisible).toBe(false);
  });

  it('應依距離遞減計算透視縮放比例與 zIndex（近大遠小）', () => {
    const nearPose = projectStreetPoint(-400, 0, 1000, 0, 0, 0, 720, 450, 1);
    const farPose = projectStreetPoint(-400, 0, 2000, 0, 0, 0, 720, 450, 1);

    expect(nearPose.isVisible).toBe(true);
    expect(farPose.isVisible).toBe(true);
    expect(nearPose.scale).toBeCloseTo(STREET_3D_CONFIG.focalLength / 1000, 5);
    expect(nearPose.scale).toBeGreaterThan(farPose.scale);
    expect(nearPose.zIndex).toBeGreaterThan(farPose.zIndex);
    expect(nearPose.screenX).toBeLessThan(farPose.screenX);
  });

  it('應完整定義四大互動站點、燈籠串與唯一定位識別碼', () => {
    const buildingIds = STREET_3D_BUILDINGS.map((b) => b.id);

    expect(new Set(buildingIds).size).toBe(buildingIds.length);

    const interactiveStations = STREET_3D_BUILDINGS.filter((b) => Boolean(b.stationId)).map(
      (b) => b.stationId,
    );

    expect(interactiveStations).toEqual(
      expect.arrayContaining(['herbal', 'poster', 'tea', 'lantern']),
    );
    expect(STREET_3D_GARLANDS.length).toBeGreaterThanOrEqual(5);
    expect(STREET_3D_PROPS.length).toBeGreaterThanOrEqual(5);
  });
});

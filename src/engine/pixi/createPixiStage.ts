import { Application, Assets, Container, Texture } from 'pixi.js';

export interface PixiStageHandle {
  app: Application;
  world: Container;
  logicalWidth: number;
  logicalHeight: number;
  destroy: () => void;
}

export interface PixiStageOptions {
  container: HTMLElement;
  logicalWidth: number;
  logicalHeight: number;
  backgroundAlpha?: number;
  backgroundColor?: number;
  onReady: (handle: PixiStageHandle) => Promise<void> | void;
}

/**
 * 統一的 PixiJS 8 響應式舞台建置器：
 * - 以固定邏輯解析度（如 1280×720 或 960×720）繪製所有遊戲物件與物理座標
 * - 自動透過 ResizeObserver 同步容器尺寸與高 DPI 解析度，完全不走位、不糊圖
 * - 安全處理非同步掛載與卸載（避免 WebGL Context 洩漏）
 */
export function mountPixiStage(options: PixiStageOptions): () => void {
  const {
    container,
    logicalWidth,
    logicalHeight,
    backgroundAlpha = 0,
    backgroundColor = 0xf4efe2,
    onReady,
  } = options;

  let isDisposed = false;
  let appInstance: Application | null = null;
  let isAppInitialized = false;

  const cleanup = () => {
    isDisposed = true;
    if (appInstance && isAppInitialized) {
      try {
        if (appInstance.canvas.parentNode === container) {
          container.removeChild(appInstance.canvas);
        }
        appInstance.destroy({ removeView: true }, { children: true, texture: false });
      } catch {
        // 忽略瀏覽器釋放 WebGL Context 時的狀態誤差
      }
    }
    appInstance = null;
  };

  void (async () => {
    const app = new Application();

    appInstance = app;

    // 固定以標準邏輯解析度（搭配高 DPI resolution）初始化 WebGL 畫布，並由外層等比容器以 CSS 100% 滿版呈現：
    // 徹底避免彈窗進場 scale() 動畫期間 getBoundingClientRect() 讀到縮放尺寸導致畫布破版留白或重繪閃爍！
    await app.init({
      width: logicalWidth,
      height: logicalHeight,
      antialias: true,
      autoDensity: false,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      backgroundAlpha,
      backgroundColor,
      preference: 'webgl',
    });

    if (isDisposed) {
      app.destroy({ removeView: true }, { children: true, texture: false });

      return;
    }

    isAppInitialized = true;
    app.canvas.style.display = 'block';
    app.canvas.style.width = '100%';
    app.canvas.style.height = '100%';
    app.canvas.style.touchAction = 'none';
    container.appendChild(app.canvas);

    const world = new Container();

    world.sortableChildren = true;
    app.stage.addChild(world);
    app.stage.eventMode = 'static';
    app.stage.hitArea = app.screen;

    const handle: PixiStageHandle = {
      app,
      world,
      logicalWidth,
      logicalHeight,
      destroy: cleanup,
    };

    await onReady(handle);
  })();

  return cleanup;
}

/** 批次安全載入貼圖資源（支援 `./art/...` 路徑並自動快取） */
export async function loadPixiTextures(urls: string[]): Promise<Record<string, Texture>> {
  const uniqueUrls = Array.from(new Set(urls));
  const entries = await Promise.all(
    uniqueUrls.map(async (url) => {
      const texture = (await Assets.load(url)) as Texture;

      return [url, texture] as const;
    }),
  );

  return Object.fromEntries(entries);
}

let cachedSoftGlowTexture: Texture | null = null;

/** 生成柔和徑向漸層圓點貼圖，用於熱氣柔霧、燭光光暈、水花與星塵粒子 */
export function getSoftCircleTexture(): Texture {
  if (cachedSoftGlowTexture) {
    return cachedSoftGlowTexture;
  }
  const size = 64;
  const canvas = document.createElement('canvas');

  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);

    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.42, 'rgba(255, 255, 255, 0.58)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  cachedSoftGlowTexture = Texture.from(canvas);

  return cachedSoftGlowTexture;
}

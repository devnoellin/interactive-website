# 技術決策紀錄（DECISIONS）

## ADR-001：純靜態前端架構與零後端依賴
- **決策**：本專案定位為互動文化繪本靜態網站，所有互動資料（老店圖鑑、散步地圖、籤詩庫與雙語文案）集中於 `src/core/data/` 與 `src/core/i18n/`，不建置後端 API 層。
- **理由**：可直接部署於任意靜態 CDN 或 GitHub Pages，並維持零網路延遲的流暢互動體驗。

## ADR-002：共享 PixiJS 8 舞台引擎與素材完整性管理
- **決策**：將 PixiJS 8 舞台初始化與粒子系統抽離至 `src/engine/pixi/`（`createPixiStage.ts`、`pixiParticles.ts`），各互動場景（2.5D 騎樓、4 款小遊戲與多部件街貓）則各自封裝於對應模組的 `*Scene.ts`；所有插畫素材統一以 RGBA WebP 存放於 `public/art/`，並由 `scripts/verify-guardrails.mjs` 自動驗證零遺失與零孤兒檔案。
- **理由**：統一管理 WebGL Context 與資源銷毀生命週期，避免多畫布實例造成行動裝置記憶體飆升或黑屏，同時確保靜態圖檔體積精簡且無死檔殘留。

## ADR-003：跨媒介繁體手寫字體與紙藝低飽和色票
- **決策**：採用 `LXGW WenKai TC` + `Noto Serif TC` + `DM Sans`，搭配棉紙米（`#F4EFE2`）、淡水河藍（`#5A94BE`）、暖褐紙色（`#BA9662`）與紅磚朱印（`#B85D43`）低飽和色票。
- **理由**：還原 1920 年代迪化街典藏紙藝手感，維持整體溫潤閱讀對比，避免高飽和色塊干擾插畫層次。

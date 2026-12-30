# interactive-website — 大稻埕慢走手札規格書（SPEC）

## 1. 產品定位與目標
以 1920 年代台北迪化街為舞台，打造結合手繪紙藝繪本美學與 **PixiJS 8 WebGL** 互動體驗的純靜態前端文化導覽網站。

## 2. 功能能力清冊（Capability Map）

本專案採能力導向（Capability-First）模組結構：單一能力置於 `src/modules/<capability>/`，多能力領域採兩層目錄 `src/modules/<domain>/<capability>/`（如 `streetWalk/` 於領域父層共用 `useWalkState.ts`、`useWalkAction.ts` 與 `useStreetWalkActions.ts`）。跨模組共用元件依控制項類型收斂於 `src/components/<controlType>/`（如 `src/components/button/StampTagButton.vue`，直接匯入 `.vue` 並與業務及渲染引擎解耦）；`src/core/` 集中放置音效、靜態資料、雙語文案與日誌工具；PixiJS 8 舞台與粒子渲染器獨立封裝於 `src/engine/pixi/`；測試集中於 `tests/`。

| 領域（Domain） | 獨立能力（Capability） | 前端模組路徑 | 專屬 State / Action（或 Composable） | 掛載位置 / 觸發入口 |
| :--- | :--- | :--- | :--- | :--- |
| 老街漫遊（StreetWalk） | 2.5D 縱深紅磚騎樓舞台 | `src/modules/streetWalk/corridor/` | `../useWalkState`、`../useWalkAction`、`useCorridorCamera` / `../useStreetWalkActions` | `App.vue` 桌機預設舞台 |
| 老街漫遊（StreetWalk） | 橫向繪本長卷漫遊舞台 | `src/modules/streetWalk/horizontal/` | `../useWalkState`、`../useWalkAction`、`useHorizontalScroll` / `../useStreetWalkActions` | `App.vue` 桌機切換舞台 |
| 老街漫遊（StreetWalk） | 行動版垂直繪本故事流 | `src/modules/streetWalk/mobileStream/` | `../useWalkState`、`../useWalkAction` / `../useStreetWalkActions` | `App.vue` 行動版主視圖 |
| 互動小遊戲（MiniGames） | 站點互動彈窗殼層與手札典故 | `src/modules/miniGames/station/` | `useStationModal` | `App.vue` 全域站點彈窗 |
| 互動小遊戲（MiniGames） | 百年中藥行抓藥包茶遊戲 | `src/modules/miniGames/herbal/` | `useHerbalGame` | `StationInteractionModal`（Station 01） |
| 互動小遊戲（MiniGames） | 永樂布市 1924 海報拼貼遊戲 | `src/modules/miniGames/poster/` | `useYonglePosterGame` | `StationInteractionModal`（Station 02） |
| 互動小遊戲（MiniGames） | 百年老茶行紫砂沏茶遊戲 | `src/modules/miniGames/tea/` | `useTeaBrewingGame` | `StationInteractionModal`（Station 03） |
| 互動小遊戲（MiniGames） | 台北霞海城隍廟搖筒求籤遊戲 | `src/modules/miniGames/fortune/` | `useFortuneGame` | `StationInteractionModal`（Station 04） |
| 老店文化（Heritage） | 老店圖鑑分類畫廊與細看卡 | `src/modules/heritage/directory/` | `useHeritageDirectoryState` / `useHeritageDirectoryAction` | `App.vue` 全版抽屜（`directory`） |
| 老店文化（Heritage） | 街角文化亮點翻頁採集卡 | `src/modules/heritage/spotDetail/` | `useHeritageSpotState` / `useHeritageSpotAction` | `App.vue` 街角文化亮點彈窗 |
| 店貓伴遊（StreetCat） | Live2D 多部件店貓「阿橘」 | `src/modules/streetCat/` | `useStreetCatState` / `useStreetCatAction` | `App.vue` 互動彈窗 |
| 集章手札（StampChecklist） | 散步集章進度手札抽屜 | `src/modules/stampChecklist/` | `useStampChecklistState` / `useStampChecklistAction` | `App.vue` 左側抽屜 |
| 散步地圖（WalkingMap） | 半日散步地圖與建築特寫 | `src/modules/walkingMap/` | `useWalkingMapState` / `useWalkingMapAction` | `App.vue` 全版抽屜（`map`） |
| 明信片工坊（Postcard） | 大稻埕手繪明信片 Canvas 匯出 | `src/modules/postcard/` | `usePostcardState` / `usePostcardAction` | `App.vue` 全版面板（`postcard`） |

## 3. 核心體驗亮點
1. **雙模式老街漫遊（桌機版）**
   - **2.5D 縱深騎樓模式**：單一 PixiJS 8 WebGL 畫布整合實底景深、8 棟手繪紅磚街屋、跨街燈籠串與大稻埕碼頭水門。
   - **橫向繪本長卷模式**：Lenis 平滑捲動驅動 5 段無縫街景，前景互動物件與背景完全分離。
2. **Live2D 多部件店貓「阿橘」**：7 件分離部件呈現 60fps 呼吸、搖尾、視線跟隨與表情切換。
3. **四大主題互動站點**：百年中藥行（抓藥包茶）、永樂布市（1924 海報拼貼）、百年老茶行（紫砂注水沏茶）、台北霞海城隍廟（求籤與黃昏氛圍切換）。
4. **典藏介面與工具**：《散步集章》手札、《老店圖鑑》、《半日散步地圖》與 Canvas 匯出之《大稻埕明信片工坊》。
5. **雙語與行動版 RWD**：繁中 / EN 切換、Web Audio API 手作音效；行動版 RWD 呈現零水平溢出垂直繪本卡片流。

## 4. 技術棧與品質驗證
- **前端**：Vue 3.5 + TypeScript 5.8 + Tailwind CSS 3.4 + PixiJS 8 + Lenis + Vite 8 + Vitest 5。
- **驗證流程**：`npm run verify` 依序執行架構邊界與靜態規則檢查、`public/art/` 素材引用完整性檢查、TypeScript 型別檢查、ESLint、Vitest 單元測試與 Production Build。

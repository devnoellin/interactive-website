# Interactive Website — 大稻埕慢走手札

以 1920 年代台北迪化街為主題，結合手繪插畫與 **Vue 3 + TypeScript + PixiJS 8 WebGL + Lenis** 打造的純靜態互動式敘事網站。

---

## 畫面預覽

![迪化老街 2.5D 互動場景](./docs/screenshots/desktop-street.jpg)

---

## 核心功能

- **雙模式老街漫遊（桌機版）**：
  - **2.5D 縱深走廊模式**：以單一 PixiJS 8 WebGL 畫布呈現景深街景、8 棟獨立紅磚街屋與透視燈籠串，一路延伸至大稻埕碼頭水門。
  - **橫向長卷模式**：Lenis 驅動 5 段無縫街景長卷，前景互動物件與背景完全分離，懸停即時回饋且零殘影。
- **4 款主題互動小遊戲**：涵蓋百年中藥行抓藥包藥、永樂布市海報拼貼、百年老茶行注水沏茶與霞海城隍廟搖籤求籤。
- **多部件可動街貓互動**：7 件拆解骨架部件於 PixiJS 8 以 60fps 呈現呼吸、搖尾、視線跟隨與表情切換。
- **導覽手札與明信片工坊**：提供老店名錄與詳情、半日散步地圖、集章清單進度追蹤，以及可匯出 PNG 的明信片製作工坊。
- **雙語與行動版體驗**：支援 `zh-TW` / `en-US` 語系切換與 Web Audio 環境音效；行動裝置自動切換為零水平溢出的垂直故事流。

---

## 專案架構

```text
interactive-website/
├── src/
│   ├── components/
│   │   └── button/                     # 共用郵戳標籤按鈕元件
│   ├── core/                           # 基礎設施（audio / data / i18n / logger）
│   ├── engine/
│   │   └── pixi/                       # PixiJS 8 舞台建立與粒子渲染引擎
│   ├── layouts/                        # 全站頂部導覽列、懸掛目錄與預載外框
│   ├── modules/                        # 業務能力模組
│   │   ├── streetWalk/                 # 漫步狀態與舞台（corridor / horizontal / mobileStream）
│   │   ├── miniGames/                  # 站點彈窗與 4 款小遊戲（station/herbal/poster/tea/fortune）
│   │   ├── heritage/                   # 老店名錄與景點詳情（directory / spotDetail）
│   │   ├── streetCat/                  # 街貓互動彈窗
│   │   ├── stampChecklist/             # 集章進度抽屜
│   │   ├── walkingMap/                 # 散步地圖抽屜
│   │   └── postcard/                   # 明信片製作與 PNG 輸出工坊
│   └── styles/                         # 全域樣式與紙藝主題設定
├── tests/                              # 走廊透視與漫步狀態 Vitest 單元測試
└── docs/                               # 產品規格書、架構決策與視覺樣式規範
```

---

## 快速啟動

### 環境需求

- Node.js `>= 22`

```bash
npm install
npm run dev       # 啟動本機開發伺服器
npm run preview   # 預覽 dist/ 正式建置成品
```

---

## 測試與驗證

```bash
npm run verify    # 執行靜態檢查、型別檢查、ESLint、Vitest 與正式建置
npm run test      # 執行 Vitest 單元測試
npm run lint      # 執行 ESLint 檢查
npm run typecheck # 執行 TypeScript 型別檢查
```

---

## 相關文件

- [產品規格書](./docs/SPEC.md)
- [架構決策紀錄](./docs/DECISIONS.md)
- [視覺樣式規範](./docs/contracts/design-tokens.md)

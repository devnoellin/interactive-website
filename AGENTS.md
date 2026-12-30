# Interactive Website — Agent Instructions

Inherits the global `side-project-factory` engineering constitution (≤ 450 lines/file, semantic naming, zero `any`/`v-html`/empty `catch`, public-repo security) and `interactive-story-web` pipeline rules. Only project-specific rules are listed below.

## Stack & Layout
- **Stack**: Vue 3.5, TypeScript 5.8, Vite 8, PixiJS 8, Lenis, Tailwind CSS 3.4, Lucide, Vitest 5.
- **Core, Engine & Layouts**: `src/core/` (`audio`, `data`, `i18n`), `src/engine/pixi/`, `src/layouts/`, `src/components/button/`.
- **Capabilities & Assets**: `src/modules/` (`heritage/{directory,spotDetail}`, `miniGames/{fortune,herbal,poster,station,tea}`, `postcard`, `stampChecklist`, `streetCat`, `streetWalk/{corridor,horizontal,mobileStream}`, `walkingMap`), `public/art/`, `tests/`, `docs/`.

## Module & Boundary Rules
- **Enterprise Capability Tree**: Place features under `src/modules/<capability>/` or `src/modules/<domain>/<capability>/`; forbid `*Module` suffixes and `view/action/store/api` technical folders.
- **Shared Components**: Put cross-module pure UI in `src/components/<controlType>/` using direct `.vue` imports (zero `index.ts` barrels; zero imports from `@/modules/**`, data, engine, or state).
- **Pure Core**: Keep `src/core/` strictly business-agnostic infrastructure (no `state/`, `stores/`, `use*Store/State/Action.ts`, or `__tests__/`).
- **Pure-State Stores**: `use*State.ts` holds reactive state and `computed` only—zero functions or side effects.
- **Zero Lifecycle in Actions**: Never call `onMounted`/`onUnmounted` inside `use*Action.ts`; expose plain methods invoked by views.
- **Declarative Views & Tests**: Keep `.vue` views/modals/layouts presentation-only (read-only state, zero business refs/watchers/control flow); keep all tests in `tests/`.

## Project Invariants
- **PixiJS WebGL Stage**: Isolate all PixiJS 8 rendering, sprites, parallax layers, and camera logic inside `src/engine/pixi/`.
- **Zero-Defect Art Manifest**: Maintain 0 missing and 0 orphan assets under `public/art/`, strictly enforced by `scripts/verify-guardrails.mjs`.
- **Responsive & Accessible Canvas**: All WebGL/Canvas stages must implement `ResizeObserver` sizing and `prefers-reduced-motion` degradation.
- **Visual Restraint**: Forbid high-saturation neon colors and any exposed `DEV MOCK` or `/dev/ui-kit` labels.
- **Bilingual i18n**: Maintain 100% synced `zh-TW` / `en-US` copy under `src/core/i18n/` with zero inline locale checks in `.vue` files.

## Verification Commands
- Full DoD gate: `npm run verify` (`verify:guardrails` → `typecheck` → `lint` → `test` → `build`).
- Individual checks: `npm run verify:guardrails`, `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`.
- Commit check: `npm run verify:commit`.

## Commit & Forbidden Terms
- Format: `[Feature|Fix|Docs|Test|Chore] <verb><concise Taiwan Traditional Chinese description>` (≤ 40 chars; never `--no-verify`).
- Enforced by `commitlint.config.cjs` and `scripts/verify-commit-msg.mjs`.
- All UI copy, docs, and commits must pass the shared `side-project-factory` `rules/forbidden-terms.json` guardrails.

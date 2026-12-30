import { execSync } from 'node:child_process';
import fs from 'node:fs';
import { buildForbiddenRegex } from './load-forbidden-terms.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = path.join(ROOT, 'src');
const ART_DIR = path.join(ROOT, 'public', 'art');
const MAX_LINES = 450;

const errors = [];

function walkFiles(dir, exts) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

const sourceFiles = walkFiles(SRC_DIR, ['.ts', '.vue', '.css']);
const allSearchFiles = [...sourceFiles, path.join(ROOT, 'index.html')];
const combinedCode = allSearchFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

const DOM_REF_NAME_PATTERN = /(?:Ref|El|Node)$/;
const DOM_REF_TYPE_PATTERN = /\b(?:HTMLElement|HTMLCanvasElement|HTMLDivElement|HTMLInputElement|SVGElement)\b/;
const SINGLE_LINE_CONTROL_BLOCK =
  /(?<!\{)\{\s*(?:return(?:\s+(?!:)[^}\n]*)?|continue|break|throw\s+[^}\n]*);?\s*\}(?!\})/;
const VIEW_FORBIDDEN_FUNCTION_DECL = /^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm;
const VIEW_FORBIDDEN_ARROW_DECL = /^const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?\([^)]*\)\s*(?::[^=]+)?=>/gm;
const VIEW_FORBIDDEN_CONTROL_FLOW = /\b(?:if|for|while)\s*\(/;
const VIEW_FORBIDDEN_ASYNC = /\b(?:async|await)\b|\btry\s*\{|\bPromise\./;
const VIEW_FORBIDDEN_GLOBAL_DOM =
  /\b(?:window|document)\.|(?:\bsetTimeout|\bsetInterval|\brequestAnimationFrame)\s*\(/;
const VIEW_FORBIDDEN_STATE_ASSIGN = /\b\w+(?:Store|State)(?:\.\w+)+\s*=(?!=)/;
const PURE_STORE_FILE_PATTERN = /(?:^|\/)use[A-Za-z0-9]+(?:Store|State)\.ts$/;
const PURE_STATE_EXPORT_SIGNATURE =
  /\bexport\s+function\s+use[A-Za-z0-9]+State\s*\([^)]*\)(?:\s*:\s*[^\{]+)?\s*\{/;
const PURE_STORE_FORBIDDEN_FUNCTION = /\bfunction\s+\w*\s*\(/;
const PURE_STORE_FORBIDDEN_ARROW =
  /\b(?:const|let|var)\s+\w+\s*(?::[^=]+)?=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$]\w*)\s*(?::[^=]+)?=>/;
const PURE_STORE_FORBIDDEN_SIDE_EFFECT =
  /\b(localStorage|sessionStorage|window\.|document\.|setTimeout|setInterval|requestAnimationFrame|addEventListener|onMounted|watch\s*\(|fetch\s*\()/;

function extractScriptCode(filePath, content) {
  if (!filePath.endsWith('.vue')) {
    return content;
  }
  const blocks = [];
  for (const match of content.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) {
    blocks.push(match[1]);
  }
  return blocks.join('\n');
}

function stripCommentsAndStrings(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '')
    .replace(/'(?:\\.|[^'\\])*'/g, "''")
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/`(?:\\.|[^`\\])*`/g, '``');
}

function checkCodeStyleGuardrails(file, rel, content) {
  if (!file.endsWith('.ts') && !file.endsWith('.vue')) {
    return;
  }
  const scriptCode = extractScriptCode(file, content);
  const cleanedCode = stripCommentsAndStrings(scriptCode);

  // (a) 禁止單行 { return ... } / { continue } / { break } / { throw ... }
  for (const line of cleanedCode.split('\n')) {
    if (SINGLE_LINE_CONTROL_BLOCK.test(line)) {
      errors.push(`[單行控制區塊] ${rel} 禁止單行控制流程大括號：${line.trim()}`);
      break;
    }
  }

  // (b) 禁止獨立變數或參數命名為 data（排除 { data } 解構與 .data 屬性存取）
  const hasDataVar = /\b(?:const|let|var)\s+data\b/.test(cleanedCode);
  const hasDataParam =
    /(?:[(,]\s*data(?:\??\s*:\s*[^,)=]+)?\s*(?:[,)=]))|(?:(?:=|return|\()\s*data\s*=>)/.test(
      cleanedCode,
    );
  if (hasDataVar || hasDataParam) {
    errors.push(`[語意命名] ${rel} 含有獨立變數或參數命名 'data'，請改用語意化名稱`);
  }

  // (c) 禁止在 src/modules/**、src/layouts/** 與 src/App.vue 撰寫命令式流程與私留非 DOM 業務 ref/reactive
  const normalizedRel = rel.replace(/\\/g, '/');
  const isDeclarativeVue =
    (normalizedRel.startsWith('src/modules/') && normalizedRel.endsWith('.vue')) ||
    (normalizedRel.startsWith('src/layouts/') && normalizedRel.endsWith('.vue')) ||
    normalizedRel === 'src/App.vue';
  if (isDeclarativeVue) {
    for (const pattern of [VIEW_FORBIDDEN_FUNCTION_DECL, VIEW_FORBIDDEN_ARROW_DECL]) {
      for (const match of scriptCode.matchAll(pattern)) {
        const fnName = match[1];
        errors.push(
          `[View Architecture] ${rel} 禁止在 View 層宣告函式 (${fnName})，請一律收斂至 use*Action.ts 或模組 Composable！`,
        );
      }
    }
    if (VIEW_FORBIDDEN_CONTROL_FLOW.test(cleanedCode)) {
      errors.push(
        `[View Architecture] ${rel} 禁止在 View 層撰寫條件分支或迴圈，請收斂至 use*Action.ts 或 Composable！`,
      );
    }
    if (VIEW_FORBIDDEN_ASYNC.test(cleanedCode)) {
      errors.push(
        `[View Architecture] ${rel} 禁止在 View 層撰寫 async/await 或非同步編排，請收斂至 use*Action.ts 或 Composable！`,
      );
    }
    if (VIEW_FORBIDDEN_GLOBAL_DOM.test(cleanedCode)) {
      errors.push(
        `[View Architecture] ${rel} 禁止在 View 層直接存取全域 DOM 或計時器，請收斂至 use*Action.ts 或 Composable！`,
      );
    }
    if (VIEW_FORBIDDEN_STATE_ASSIGN.test(cleanedCode)) {
      errors.push(
        `[View Architecture] ${rel} 禁止在 View 層直接賦值修改 Store/State 屬性，請一律透過 use*Action 協調！`,
      );
    }
  }
  const isPureStoreFile =
    PURE_STORE_FILE_PATTERN.test(normalizedRel) &&
    !normalizedRel.includes('/mocks/') &&
    !normalizedRel.includes('/tests/');
  if (isPureStoreFile) {
    const bodyToCheck = normalizedRel.endsWith('State.ts')
      ? cleanedCode.replace(PURE_STATE_EXPORT_SIGNATURE, '{')
      : cleanedCode;
    if (PURE_STORE_FORBIDDEN_FUNCTION.test(bodyToCheck)) {
      errors.push(
        `[Pure-State Store] ${rel} 禁止在純狀態 Store/State 內宣告函式，請將所有動作抽離至 use*Action.ts！`,
      );
    }
    if (PURE_STORE_FORBIDDEN_ARROW.test(bodyToCheck)) {
      errors.push(
        `[Pure-State Store] ${rel} 禁止在純狀態 Store/State 內宣告箭頭函式變數，請將所有動作抽離至 use*Action.ts！`,
      );
    }
    const sideEffectMatch = bodyToCheck.match(PURE_STORE_FORBIDDEN_SIDE_EFFECT);
    if (sideEffectMatch) {
      errors.push(
        `[Pure-State Store] ${rel} 禁止在純狀態 Store/State 內呼叫副作用 API (${sideEffectMatch[0]})，請抽離至 use*Action.ts！`,
      );
    }
  }
  const isStateRestrictedVue =
    (normalizedRel.startsWith('src/modules/') && /(?:Modal|Drawer|View)\.vue$/.test(normalizedRel)) ||
    (normalizedRel.startsWith('src/layouts/') && normalizedRel.endsWith('.vue')) ||
    normalizedRel === 'src/App.vue';
  if (isStateRestrictedVue) {
    const reactiveMatches = cleanedCode.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*reactive\b/g);
    for (const match of reactiveMatches) {
      errors.push(
        `[View 散落狀態] ${rel} 禁止宣告業務 reactive(${match[1]})，請抽離至模組 composable`,
      );
    }
    const refMatches = scriptCode.matchAll(
      /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*ref\s*(?:<([^>]*)>)?\s*\(/g,
    );
    for (const match of refMatches) {
      const varName = match[1];
      const typeArg = match[2] ?? '';
      const isDomRef = DOM_REF_NAME_PATTERN.test(varName) || DOM_REF_TYPE_PATTERN.test(typeArg);
      if (!isDomRef) {
        errors.push(
          `[View 散落狀態] ${rel} 禁止宣告非 DOM 業務 ref(${varName})，請抽離至模組 composable`,
        );
      }
    }
  }
  if (
    normalizedRel.startsWith('src/components/') &&
    (normalizedRel.endsWith('.vue') || normalizedRel.endsWith('.ts'))
  ) {
    const componentScriptNoComments = stripCommentsPreserveLines(scriptCode).join('\n');
    const forbiddenCompImport = componentScriptNoComments.match(
      /(?:from\s+|import\s*\(\s*)['"](vue-router|@\/(?:modules|core\/(?:router|data|toast|state|stores|http)|engine|mocks)(?:\/[^'"]*)?|(?:\.\.\/)+(?:modules|core\/(?:router|data|toast|state|stores|http)|engine|mocks)(?:\/[^'"]*)?)['"]/,
    );
    if (forbiddenCompImport) {
      errors.push(
        `[Component Boundary] ${rel} 禁止引用 ${forbiddenCompImport[1]}（src/components/** 僅允許 vue / icons / vue-i18n / @/core/(i18n|utils|types)）`,
      );
    }
  }
}

// 1. 檔案行數硬上限檢查（<= 450 行）
for (const file of sourceFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const lineCount = content.split('\n').length;
  const rel = path.relative(ROOT, file);
  if (lineCount > MAX_LINES) {
    errors.push(`[行數超標] ${rel} 共 ${lineCount} 行（上限 ${MAX_LINES} 行）`);
  }
  // 2. 靜態紅線掃描（禁高飽和色、本機個人路徑、DEV MOCK、空 catch）
  if (/#(00D68F|FF4D6D|22D3EE|38BDF8)\b/i.test(content)) {
    errors.push(`[高飽和色違規] ${rel} 含有已淘汰螢光色碼`);
  }
  if (/\/Users\/[A-Za-z0-9._-]+\/|C:\\Users\\/.test(content)) {
    errors.push(`[本機路徑外洩] ${rel} 含有個人絕對路徑`);
  }
  if (/DEV\s+MOCK|\/dev\/ui-kit/.test(content)) {
    errors.push(`[測試標籤殘留] ${rel} 含有 DEV MOCK 或元件庫路徑`);
  }
  const twOpacityMatch = content.match(/(?:bg|text|border|ring|from|via|to|fill|stroke|shadow|divide|outline)-[a-z0-9-]+\/(12|18|22|28|32|38|42|48|52|58|62|68|72|78|82|88|92|98)\b/);
  if (twOpacityMatch) {
    errors.push(`[Tailwind v3 透明度] ${rel} 含無效透明度簡寫 ${twOpacityMatch[0]}（請改用 /[0.xx] 或 5 的倍數）`);
  }
  const sharedUiBanned = content.match(buildForbiddenRegex('uiCopy', /(沙龍|會話|容器部署|企業實戰案例)/));
  if (sharedUiBanned) {
    errors.push(`[禁用詞違規] ${rel} 含有共用禁用詞 '${sharedUiBanned[0]}'`);
  }
  if (/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(content)) {
    errors.push(`[空 catch] ${rel} 含有空白 catch 區塊`);
  }
  if (
    file.endsWith('.vue') &&
    /(?:locale|currentLocale)(?:\.value)?\s*(?:===|!==)\s*['"](?:en-US|zh-TW)['"]/.test(content)
  ) {
    errors.push(
      `[Inline i18n] ${rel} 禁止於 .vue 元件內寫 inline 語系判斷，請改用 src/core/i18n/ 提供的 t() / useI18n() / resolveLocalizedText() / tField()`,
    );
  }
  checkCodeStyleGuardrails(file, rel, content);
}

// 2a. 硬編碼中文 UI 字串檢查（排除 src/core/i18n/、src/core/data/、src/mocks/）
const HARDCODED_CJK_EXCLUDED_PREFIXES = [
  'src/core/i18n/',
  'src/core/data/',
  'src/mocks/',
];
const HARDCODED_CJK_REGEX = /[\u4e00-\u9fff]/;
const ALLOWED_CJK_DIAGNOSTIC_REGEX = /\bconsole\.(?:warn|error|info)\s*\(/;
const ALLOWED_CJK_TOKENS_REGEX = /'繁體中文'|"繁體中文"|'繁中'|"繁中"|>中<|\/至今\|Present\/i/g;

function stripCommentsPreserveLines(source) {
  return source
    .replace(/<!--[\s\S]*?-->/g, (match) => match.replace(/[^\n]/g, ''))
    .replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ''))
    .split('\n')
    .map((line) => line.replace(/(^|[^:])\/\/.*$/, '$1'));
}

for (const file of walkFiles(SRC_DIR, ['.vue', '.ts'])) {
  const normalizedRel = path.relative(ROOT, file).replace(/\\/g, '/');
  if (
    HARDCODED_CJK_EXCLUDED_PREFIXES.some((prefix) => normalizedRel.startsWith(prefix)) ||
    normalizedRel.includes('/__tests__/')
  ) {
    continue;
  }
  const content = fs.readFileSync(file, 'utf8');
  const strippedLines = stripCommentsPreserveLines(content);
  strippedLines.forEach((line, idx) => {
    if (!HARDCODED_CJK_REGEX.test(line)) {
      return;
    }
    if (ALLOWED_CJK_DIAGNOSTIC_REGEX.test(line)) {
      return;
    }
    const residual = line.replace(ALLOWED_CJK_TOKENS_REGEX, '');
    if (HARDCODED_CJK_REGEX.test(residual)) {
      errors.push(`[i18n 硬編碼中文] ${normalizedRel}:${idx + 1} 出現未抽離至 i18n 的中文字串`);
    }
  });
}

// 2a-2. 檢查 src/components/ 嚴格依 UI 控制項類型分類（禁 ui/common、每目錄必備 index.ts）
const VALID_COMPONENT_CATEGORIES = new Set([
  'badge',
  'banner',
  'button',
  'card',
  'dialog',
  'icon',
  'input',
  'select',
  'state',
  'tab',
  'table',
  'toast',
  'visual',
]);
const FORBIDDEN_COMPONENT_CATEGORIES = new Set(['ui', 'common']);
const COMPONENTS_DIR = path.join(SRC_DIR, 'components');
if (fs.existsSync(COMPONENTS_DIR)) {
  for (const entry of fs.readdirSync(COMPONENTS_DIR, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) {
      continue;
    }
    if (!entry.isDirectory()) {
      errors.push(
        `[Component Category] src/components/${entry.name} 不可直接放置於 components 根目錄，請歸類至元件類型子目錄並直接匯入 .vue 元件`,
      );
      continue;
    }
    if (FORBIDDEN_COMPONENT_CATEGORIES.has(entry.name)) {
      errors.push(
        `[Component Category] src/components/${entry.name} 禁止使用大雜燴目錄（ui/common），請依控制項類型（${[...VALID_COMPONENT_CATEGORIES].join('/')}）分類`,
      );
      continue;
    }
    if (!VALID_COMPONENT_CATEGORIES.has(entry.name)) {
      errors.push(
        `[Component Category] src/components/${entry.name} 非合法 UI 控制項分類目錄（允許：${[...VALID_COMPONENT_CATEGORIES].join(', ')}），單一業務領域元件請移回 src/modules/`,
      );
    }
    const barrelPath = path.join(COMPONENTS_DIR, entry.name, 'index.ts');
    if (fs.existsSync(barrelPath)) {
      errors.push(
        `[Component Category] src/components/${entry.name}/index.ts 禁止在元件目錄建立 barrel 匯出檔，請直接匯入 .vue 元件`,
      );
    }
  }
}

// 2a-3. 檢查 src/core/ 邊界（禁放狀態目錄、__tests__、use*Store/State/Action，且禁止反向匯入 @/modules/**）
const CORE_DIR = path.join(SRC_DIR, 'core');
if (fs.existsSync(CORE_DIR)) {
  for (const forbiddenCoreSubdir of ['state', 'stores']) {
    if (fs.existsSync(path.join(CORE_DIR, forbiddenCoreSubdir))) {
      errors.push(
        `[Core Boundary] src/core/${forbiddenCoreSubdir}/ 禁止於 core 層存放狀態目錄，業務狀態請歸屬至 src/modules/`,
      );
    }
  }
  const walkCoreBoundary = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) {
        continue;
      }
      const fullPath = path.join(dir, entry.name);
      const relPath = path.relative(ROOT, fullPath).replace(/\\/g, '/');
      if (entry.isDirectory()) {
        if (entry.name === '__tests__') {
          errors.push(
            `[Core Boundary] ${relPath} 禁止在 src/core/** 內建立 __tests__/ 目錄，請將測試集中於 tests/`,
          );
          continue;
        }
        walkCoreBoundary(fullPath);
      } else {
        if (/^use\w+(?:Store|State|Action)\.ts$/.test(entry.name)) {
          errors.push(
            `[Core Boundary] ${relPath} 禁止在 src/core/ 內宣告業務 Store/State/Action（${entry.name}），請移至 src/modules/`,
          );
        }
        if (entry.name.endsWith('.ts') || entry.name.endsWith('.vue')) {
          const coreContent = fs.readFileSync(fullPath, 'utf8');
          const coreScriptNoComments = stripCommentsPreserveLines(
            extractScriptCode(fullPath, coreContent),
          ).join('\n');
          const forbiddenCoreImport = coreScriptNoComments.match(
            /(?:from\s+|import\s*\(\s*)['"](@\/modules(?:\/[^'"]*)?|(?:\.\.\/)+modules(?:\/[^'"]*)?)['"]/,
          );
          if (forbiddenCoreImport) {
            errors.push(
              `[Core Boundary] ${relPath} 禁止反向引用 ${forbiddenCoreImport[1]}（src/core/** 不得依賴 src/modules/**）`,
            );
          }
        }
      }
    }
  };
  walkCoreBoundary(CORE_DIR);
}

// 2b. 檢查純 Enterprise 能力導向模組結構（禁 *Module 後綴；支援單一 <capability>/ 與兩層 <domain>/<capability>/，單能力最多 1 顆 Store/State、上限 12 檔、禁技術子資料夾與混入測試檔）
const MODULES_DIR = path.join(SRC_DIR, 'modules');
const MAX_MODULE_FILES = 12;
const FORBIDDEN_MODULE_SUBDIRS = new Set(['view', 'views', 'action', 'actions', 'store', 'stores', 'api', 'apis']);
const FORBIDDEN_UI_CONTAINER_DIRS = new Set([
  'page',
  'pages',
  'drawer',
  'drawers',
  'dialog',
  'dialogs',
  'modal',
  'modals',
  'form',
  'forms',
  'panel',
  'panels',
  'popup',
  'popups',
  'tab',
  'tabs',
  'lightbox',
]);
const MODULE_TEST_FILE_PATTERN = /\.(?:spec|test)\.[cm]?[jt]sx?$/i;

function walkAllVisibleFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkAllVisibleFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function checkCapabilityDirectory(capDir, displayPath) {
  const entries = fs.readdirSync(capDir, { withFileTypes: true });
  const directFiles = entries.filter((entry) => entry.isFile() && !entry.name.startsWith('.'));
  const childDirs = entries.filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'));
  const storeFiles = directFiles.filter((entry) => /^use\w+(?:Store|State)\.ts$/.test(entry.name));

  if (storeFiles.length > 1) {
    errors.push(
      `[能力邊界違規] ${displayPath} 內宣告了 ${storeFiles.length} 顆 State/Store（${storeFiles.map((f) => f.name).join(', ')}），單一能力目錄僅允許 1 顆專屬 State/Store，請拆分為獨立能力子目錄`,
    );
  }

  for (const child of childDirs) {
    if (FORBIDDEN_MODULE_SUBDIRS.has(child.name.toLowerCase())) {
      errors.push(`[模組架構] ${displayPath}/${child.name} 禁止建立技術分層子資料夾，請改依業務能力切分`);
    }
    if (child.name.endsWith('Module')) {
      errors.push(`[模組架構] ${displayPath}/${child.name} 禁止使用 *Module 後綴，請採純 Enterprise 語意命名`);
    }
  }
}

const SPEC_DOC_PATH = path.join(ROOT, 'docs', 'SPEC.md');
if (fs.existsSync(SPEC_DOC_PATH)) {
  const specContent = fs.readFileSync(SPEC_DOC_PATH, 'utf8');
  if (!/(?:Capability Map|功能能力清冊)/.test(specContent)) {
    errors.push('[能力規劃] docs/SPEC.md 必須先規劃「功能能力清冊（Capability Map）」再建立模組');
  }
}

if (!fs.existsSync(MODULES_DIR)) {
  errors.push('[模組架構] 缺少 src/modules/ 目錄，業務功能須依領域拆分能力模組');
} else {
  for (const mod of fs.readdirSync(MODULES_DIR, { withFileTypes: true })) {
    if (mod.name.startsWith('.')) {
      continue;
    }
    if (!mod.isDirectory()) {
      if (MODULE_TEST_FILE_PATTERN.test(mod.name)) {
        errors.push(`[模組架構] src/modules/${mod.name} 禁止在 src/modules/ 內混入測試檔，請集中放於 tests/`);
      }
      continue;
    }
    if (mod.name === 'auth' || mod.name === 'authModule') {
      errors.push(`[模組架構] 禁止建立 ${mod.name}`);
    }
    if (mod.name.endsWith('Module')) {
      errors.push(
        `[模組架構] src/modules/${mod.name} 禁止使用 *Module 後綴，請改用純 Enterprise 語意命名（src/modules/<capability>/ 或 src/modules/<domain>/<capability>/）`,
      );
    }
    const modPath = path.join(MODULES_DIR, mod.name);
    const childDirs = fs
      .readdirSync(modPath, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'));

    for (const child of childDirs) {
      if (FORBIDDEN_MODULE_SUBDIRS.has(child.name.toLowerCase())) {
        errors.push(`[模組架構] src/modules/${mod.name}/${child.name} 禁止建立技術分層子資料夾`);
      }
      if (child.name.endsWith('Module')) {
        errors.push(
          `[模組架構] src/modules/${mod.name}/${child.name} 禁止使用 *Module 後綴，請改用純 Enterprise 語意命名`,
        );
      }
    }

    if (childDirs.length === 0) {
      // 單一能力模組模式：src/modules/<capability>/
      const moduleFiles = walkAllVisibleFiles(modPath);
      if (moduleFiles.length > MAX_MODULE_FILES) {
        errors.push(
          `[模組容量超標] src/modules/${mod.name} 共 ${moduleFiles.length} 檔（上限 ${MAX_MODULE_FILES} 檔），請拆分為兩層能力樹 src/modules/<domain>/<capability>/`,
        );
      }
      checkCapabilityDirectory(modPath, `src/modules/${mod.name}`);
    } else {
      if (childDirs.length === 1) {
        errors.push(
          `[模組架構] src/modules/${mod.name} 僅含單一子目錄（${childDirs[0].name}），請直接平放於 src/modules/${mod.name}/ 避免無意義巢狀`,
        );
      }
      // Enterprise 兩層能力樹模式：src/modules/<domain>/<capability>/
      for (const cap of childDirs) {
        if (FORBIDDEN_MODULE_SUBDIRS.has(cap.name.toLowerCase())) {
          continue;
        }
        if (FORBIDDEN_UI_CONTAINER_DIRS.has(cap.name.toLowerCase())) {
          errors.push(
            `[能力命名違規] src/modules/${mod.name}/${cap.name} 禁止以 UI 容器形態命名能力目錄，請改依業務功能切分與命名`,
          );
        }
        const capPath = path.join(modPath, cap.name);
        const capFiles = walkAllVisibleFiles(capPath);
        if (capFiles.length > MAX_MODULE_FILES) {
          errors.push(
            `[模組容量超標] src/modules/${mod.name}/${cap.name} 共 ${capFiles.length} 檔（上限 ${MAX_MODULE_FILES} 檔），請再拆分獨立能力`,
          );
        }
        checkCapabilityDirectory(capPath, `src/modules/${mod.name}/${cap.name}`);
      }
    }

    for (const modFile of walkAllVisibleFiles(modPath)) {
      if (MODULE_TEST_FILE_PATTERN.test(path.basename(modFile))) {
        const relModFile = path.relative(ROOT, modFile);
        errors.push(`[模組架構] ${relModFile} 禁止在 src/modules/ 內混入測試檔，請集中放於 tests/`);
      }
    }
  }
}

// 3. 檢查 public/art/ 是否存在未引用的孤兒圖檔
const artFiles = fs.readdirSync(ART_DIR).filter((n) => !n.startsWith('.'));
for (const name of artFiles) {
  if (!combinedCode.includes(name)) {
    errors.push(`[孤兒圖檔] public/art/${name} 未被任何程式碼引用`);
  }
}

// 4. 檢查程式碼中引用的 ./art/... 或 /art/... 檔案是否全部真實存在
const refMatches = combinedCode.matchAll(/(?:\.\/|\/)art\/([A-Za-z0-9._-]+\.(?:webp|png|jpg|jpeg|svg))/g);
const checkedRefs = new Set();
for (const match of refMatches) {
  const filename = match[1];
  if (checkedRefs.has(filename)) continue;
  checkedRefs.add(filename);
  if (!fs.existsSync(path.join(ART_DIR, filename))) {
    errors.push(`[遺失素材] 程式碼引用了不存在的圖檔 public/art/${filename}`);
  }
}

// 5. 公開版控安全掃描（私鑰、雲端 Token、本機路徑與禁追蹤敏感檔）
const SECRET_RULES = [
  { label: '私鑰內容', regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/ },
  { label: 'AWS Access Key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { label: 'GitHub Token', regex: /\b(?:ghp_[0-9A-Za-z]{36}|github_pat_[0-9A-Za-z_]{20,})\b/ },
  { label: 'Google API Key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { label: 'Stripe Live Key', regex: /\bsk_live_[0-9A-Za-z]{16,}\b/ },
  { label: '本機個人路徑', regex: /(?:\/Users\/[A-Za-z0-9._-]+\/|C:\\Users\\[A-Za-z0-9._-]+\\)/ },
];

const docsFiles = fs.existsSync(path.join(ROOT, 'docs')) ? walkFiles(path.join(ROOT, 'docs'), ['.md']) : [];
for (const file of [...sourceFiles, ...docsFiles, path.join(ROOT, 'README.md')]) {
  if (!fs.existsSync(file)) continue;
  const content = fs.readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file);
  for (const rule of SECRET_RULES) {
    if (rule.regex.test(content)) {
      errors.push(`[公開版控安全] ${rel} 偵測到疑似外洩項目：${rule.label}`);
    }
  }
}

try {
  const tracked = execSync('git ls-files', {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).split('\n');
  const FORBIDDEN_TRACKED = /(?:^|\/)(?:\.env|\.env\.local|secrets\.json|\.DS_Store)$|\.(?:pem|key|pfx|p12)$/i;
  for (const file of tracked) {
    if (file && FORBIDDEN_TRACKED.test(file)) {
      errors.push(`[Git Hygiene] 敏感或本機檔案不得納入版控：${file}`);
    }
  }
} catch {
  // 非 git 環境略過追蹤檢查
}

// [Hardening Guardrails] Frontend production security & TS config checks
{
  const __feRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
  const __indexHtmlPath = path.join(__feRoot, "index.html")
  if (fs.existsSync(__indexHtmlPath)) {
    const __indexHtml = fs.readFileSync(__indexHtmlPath, "utf8")
    if (!/<meta\s+name=["']referrer["']/i.test(__indexHtml)) {
      errors.push("[Frontend Security] index.html 缺少 <meta name=\"referrer\"> 安全宣告")
    }
  }
  const __nginxPath = path.join(__feRoot, "nginx.conf")
  if (fs.existsSync(__nginxPath)) {
    const __nginx = fs.readFileSync(__nginxPath, "utf8")
    if (!/server_tokens\s+off\s*;/.test(__nginx)) {
      errors.push("[Nginx Security] nginx.conf 缺少 server_tokens off;")
    }
    if (!/Content-Security-Policy/.test(__nginx)) {
      errors.push("[Nginx Security] nginx.conf 缺少 Content-Security-Policy 標頭")
    }
  }
  const __tsAppPath = fs.existsSync(path.join(__feRoot, "tsconfig.app.json"))
    ? path.join(__feRoot, "tsconfig.app.json")
    : path.join(__feRoot, "tsconfig.json")
  if (fs.existsSync(__tsAppPath)) {
    const __tsText = fs.readFileSync(__tsAppPath, "utf8")
    if (/"baseUrl"\s*:/.test(__tsText)) {
      errors.push("[TypeScript] tsconfig 不可保留 TS 6 棄用的 baseUrl 欄位")
    }
    if (!/"noUncheckedIndexedAccess"\s*:\s*true/.test(__tsText)) {
      errors.push("[TypeScript] tsconfig 必須開啟 noUncheckedIndexedAccess: true")
    }
  }
  const __walkTsVue = (dir) => {
    const out = []
    if (!fs.existsSync(dir)) return out
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === "dist" || entry.name === "__tests__" || entry.name === "mocks") continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) out.push(...__walkTsVue(full))
      else if (entry.name.endsWith(".ts") || entry.name.endsWith(".vue")) out.push(full)
    }
    return out
  }
  for (const __f of __walkTsVue(path.join(__feRoot, "src"))) {
    const __src = fs.readFileSync(__f, "utf8")
    const __rel = path.relative(__feRoot, __f).replace(/\\/g, "/")
    if (/\.(?:innerHTML|outerHTML)\s*=|\bdocument\.write\s*\(/.test(__src)) {
      errors.push(`[DOM Security] ${__rel} 禁止使用危險 DOM Sink (innerHTML/outerHTML/document.write)`)
    }
        if (/(?:Action|Actions|Helpers)\.ts$/.test(path.basename(__f))) {
      const __noComments = __src
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "")
      const __lcMatch = __noComments.match(/\b(onMounted|onUnmounted|onBeforeMount|onBeforeUnmount|onUpdated|onBeforeUpdate|onActivated|onDeactivated|onErrorCaptured|onRenderTracked|onRenderTriggered|onServerPrefetch)\b/)
      if (__lcMatch) {
        errors.push(`[Action Lifecycle] ${__rel} 嚴禁在 Action/Helper 層使用 Vue 生命週期 (${__lcMatch[1]})，請改由 View 層註冊並呼叫 Action 方法`)
      }
    }
        if (__rel.endsWith(".vue") && (/^src\/(?:modules|layouts)\//.test(__rel) || __rel === "src/App.vue")) {
      const __scriptMatch = __src.match(/<script[^>]*>([\s\S]*?)<\/script>/)
      if (__scriptMatch) {
        const __scriptClean = __scriptMatch[1]
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .replace(/\/\/.*$/gm, "")
        if (/\b(?:watch|watchEffect)\s*\(/.test(__scriptClean)) {
          errors.push(`[View Declarative] ${__rel} 嚴禁在 View 層撰寫 watch/watchEffect，請移至 use*Action.ts`)
        }
        if (/\bbuild\w*Columns\s*\(/.test(__scriptClean)) {
          errors.push(`[View Declarative] ${__rel} 嚴禁在 View 層組裝表格欄位 (build*Columns)，請改由 use*Action.ts 提供`)
        }
        const __compMatches = __scriptClean.matchAll(/\bcomputed\s*(?:<[^>]+>)?\s*\(/g)
        for (const __cm of __compMatches) {
          let __depth = 1
          let __idx = __cm.index + __cm[0].length
          while (__idx < __scriptClean.length && __depth > 0) {
            if (__scriptClean[__idx] === "(") __depth += 1
            else if (__scriptClean[__idx] === ")") __depth -= 1
            __idx += 1
          }
          const __body = __scriptClean.slice(__cm.index, __idx)
          if (/\b[a-zA-Z0-9_$]+(?:Store|Action)\.|\b(?:router|route)\./.test(__body)) {
            errors.push(`[View Declarative] ${__rel} 嚴禁在 View 層的 computed 中引用 Store/Action/Router，純衍生請放 Store、組合計算請放 Action`)
            break
          }
        }
      }
    }
    if (/localStorage\.(?:setItem|getItem)\s*\([^)]*(?:access_?token|refresh_?token|auth_?token)/i.test(__src)) {
      errors.push(`[Auth Security] ${__rel} 嚴禁於 localStorage 讀寫 Auth Token，請採記憶體 AccessToken + HttpOnly Cookie`)
    }
  }
}


for (const docPath of [path.join(ROOT, 'README.md'), ...(fs.existsSync(path.join(ROOT, 'docs')) ? walkFiles(path.join(ROOT, 'docs'), ['.md']) : [])]) {
  if (!fs.existsSync(docPath)) continue
  const docRel = path.relative(ROOT, docPath).replace(/\\/g, '/')
  fs.readFileSync(docPath, 'utf8').split('\n').forEach((line, idx) => {
    const m = line.match(buildForbiddenRegex('docsCopy', /(沙龍|契約|會話|容器部署|企業實戰案例)/))
    if (m) errors.push(`[Forbidden Copy] ${docRel}:${idx + 1} 含禁用詞 '${m[1]}'`)
  })
}

if (fs.existsSync(path.join(ROOT, 'src/__tests__'))) {
  errors.push('[Frontend Layout] 測試檔請統一置於 tests/，禁止保留 src/__tests__/')
}

if (errors.length > 0) {
  console.error('❌ Guardrail 檢查未通過：');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `✅ Guardrail 檢查全綠：${sourceFiles.length} 支原始碼全數 <= ${MAX_LINES} 行、${artFiles.length} 張圖檔 0 孤兒 0 遺失、0 靜態紅線違規。`,
);

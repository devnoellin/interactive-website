#!/usr/bin/env node
/**
 * 驗證 Git Commit 標題是否符合工程師語意規範：
 * - 分類僅允許：[Feature|Fix|Docs|Test|Chore]（優化／重構／樣式歸入 Feature 或 Chore）
 * - 格式：[Type] 動詞+直白台灣繁體中文描述（≤ 40 字元）
 * - 粒度防線：頓號「、」最多 1 個，禁止行銷詞與「模組功能」等冗詞
 */
import fs from 'node:fs'
import { buildForbiddenRegex } from './load-forbidden-terms.mjs'

const ALLOWED_TYPES = ['Feature', 'Fix', 'Docs', 'Test', 'Chore']
const ALLOWED_VERBS = [
  '初始化',
  '新增',
  '實作',
  '修正',
  '調整',
  '優化',
  '重構',
  '移除',
  '升級',
  '設定',
  '補齊',
  '更新',
  '建立',
  '整合',
]
const MAX_HEADER_LENGTH = 40
const MAX_ENUMERATION_COMMAS = 1
const COMMIT_HEADER_PATTERN = new RegExp(`^\\[(${ALLOWED_TYPES.join('|')})\\]\\s+(.+)$`)
const HAS_CJK_PATTERN = /[\u4e00-\u9fff]/
const FORBIDDEN_PHRASES = buildForbiddenRegex('commitPhrases', /(模組功能|防呆腳本|深度剖析|樞紐|核心介紹|企業工作經歷|企業實戰案例|容器部署|容器化|沙龍|契約|會話)/)

function readCommitHeader() {
  const inputArg = process.argv[2]
  if (!inputArg) {
    console.error('❌ 請提供 commit message 檔案路徑或標題文字。')
    process.exit(1)
  }

  const rawContent = fs.existsSync(inputArg) ? fs.readFileSync(inputArg, 'utf8') : inputArg
  const firstNonCommentLine = rawContent
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line.length > 0 && !line.startsWith('#'))

  return firstNonCommentLine ?? ''
}

function validateCommitHeader(header) {
  if (header.startsWith('Merge ') || header.startsWith('Revert ')) {
    return { isValid: true }
  }

  if (header.length === 0) {
    return { isValid: false, reason: 'Commit 標題不可為空。' }
  }

  if (header.length > MAX_HEADER_LENGTH) {
    return {
      isValid: false,
      reason: `Commit 標題不可超過 ${MAX_HEADER_LENGTH} 字元（目前 ${header.length} 字元），請精簡為單一工程任務。`,
    }
  }

  const match = header.match(COMMIT_HEADER_PATTERN)
  if (!match) {
    return {
      isValid: false,
      reason: `分類僅允許 [${ALLOWED_TYPES.join(' | ')}]，後接一個空白與描述（優化請歸入 Feature）。`,
    }
  }

  const description = match[2].trim()
  if (!HAS_CJK_PATTERN.test(description)) {
    return { isValid: false, reason: '描述須使用台灣繁體中文工程用語（動詞＋描述）。' }
  }

  if (!ALLOWED_VERBS.some((verb) => description.startsWith(verb))) {
    return {
      isValid: false,
      reason: `描述須以核准動詞開頭（${ALLOWED_VERBS.join(' / ')}）。`,
    }
  }

  const commaCount = (description.match(/、/g) ?? []).length
  if (commaCount > MAX_ENUMERATION_COMMAS) {
    return {
      isValid: false,
      reason: `標題包含 ${commaCount} 個頓號（上限 ${MAX_ENUMERATION_COMMAS} 個），請將多項改動拆分為獨立 Commit。`,
    }
  }

  const forbiddenMatch = description.match(FORBIDDEN_PHRASES)
  if (forbiddenMatch) {
    return {
      isValid: false,
      reason: `標題含非工程師冗詞或禁用詞「${forbiddenMatch[0]}」，請改用直白技術或功能名稱。`,
    }
  }

  return { isValid: true }
}

const header = readCommitHeader()
const result = validateCommitHeader(header)

if (!result.isValid) {
  console.error('\n❌ Git Commit 標題不符合工程規範！')
  console.error(`   輸入：${header}`)
  console.error(`   原因：${result.reason}`)
  console.error('   正確範例：')
  console.error('     [Chore] 初始化專案設定與建置工具')
  console.error('     [Feature] 新增登入頁面與認證 API')
  console.error('     [Fix] 修正路由切換捲動位置')
  console.error('     [Test] 新增單元測試與 E2E 測試')
  console.error('     [Docs] 新增專案規格書與開發文件\n')
  process.exit(1)
}

console.log(`✅ Commit 標題驗證通過：${header}`)

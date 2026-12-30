/**
 * 動態載入外層全域共用禁用詞庫（單一來源：~/.gemini/config/plugins/side-project-factory/rules/forbidden-terms.json）。
 * - 本機開發與 Commit Hook：即時讀取外層單一來源，新增禁用詞無需逐一修改各專案。
 * - 獨立 CI 環境（無外層設定檔）：安全降級使用呼叫端提供的最小 fallback 正規式。
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

let cachedTerms = undefined

export function loadSharedForbiddenTerms() {
  if (cachedTerms !== undefined) {
    return cachedTerms
  }

  const candidates = [
    process.env.SIDE_PROJECT_FORBIDDEN_TERMS_PATH,
    path.join(
      os.homedir(),
      '.gemini',
      'config',
      'plugins',
      'side-project-factory',
      'rules',
      'forbidden-terms.json',
    ),
  ].filter(Boolean)

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      cachedTerms = JSON.parse(fs.readFileSync(filePath, 'utf8'))
      return cachedTerms
    }
  }

  cachedTerms = null
  return cachedTerms
}

export function buildForbiddenRegex(categoryKeys, fallbackRegex, flags = '') {
  const terms = loadSharedForbiddenTerms()
  if (!terms) {
    return fallbackRegex
  }

  const keys = Array.isArray(categoryKeys) ? categoryKeys : [categoryKeys]
  const combined = []
  for (const key of keys) {
    const entries = terms[key]
    if (Array.isArray(entries)) {
      combined.push(...entries)
    }
  }

  if (combined.length === 0) {
    return fallbackRegex
  }

  return new RegExp(`(?:${Array.from(new Set(combined)).join('|')})`, flags)
}

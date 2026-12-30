/**
 * 集中紀錄應用程式未預期錯誤（正式建置由 Vite/Rolldown 移除 console）。
 */
export function logAppError(source: string, error: unknown, detail?: string): void {
  if (detail) {
    console.error(`[${source}]`, detail, error);

    return;
  }
  console.error(`[${source}]`, error);
}

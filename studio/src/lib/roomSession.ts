// Storage can be unavailable in private tabs and embedded QR browsers.
export function readSession(key: string): string {
  try { return sessionStorage.getItem(key) || '' } catch { return '' }
}

export function saveSession(key: string, value: string): void {
  try {
    if (value) sessionStorage.setItem(key, value)
    else sessionStorage.removeItem(key)
  } catch {
    // The current room still works in memory.
  }
}

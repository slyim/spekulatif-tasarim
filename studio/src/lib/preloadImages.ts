type Priority = 'high' | 'low'

// Retain decoded images for revisits throughout the seminar.
const loaded = new Map<string, HTMLImageElement>()
const pending = new Map<string, Promise<void>>()

export function preloadImage(url: string, priority: Priority = 'low'): Promise<void> {
  if (!url || loaded.has(url)) return Promise.resolve()
  const existing = pending.get(url)
  if (existing) return existing

  const img = new Image()
  img.decoding = 'async'
  if ('fetchPriority' in img) img.fetchPriority = priority
  const work = new Promise<void>(resolve => {
    img.onload = async () => {
      await img.decode?.().catch(() => {})
      loaded.set(url, img)
      resolve()
    }
    img.onerror = () => resolve()
  }).finally(() => pending.delete(url))
  pending.set(url, work)
  img.src = url
  return work
}

export function preloadBatch(urls: string[], priority: Priority = 'high'): void {
  for (const url of urls) void preloadImage(url, priority)
}

export function warmSeminarQueue(allUrls: string[]): () => void {
  const queue = [...new Set(allUrls)].filter(url => url && !loaded.has(url) && !pending.has(url))
  let cancelled = false
  let idle: number | undefined
  let timer: number | undefined

  async function loadNext() {
    if (cancelled) return
    const batch: Promise<void>[] = []
    while (queue.length && batch.length < 3) {
      const url = queue.shift()!
      if (!loaded.has(url) && !pending.has(url)) batch.push(preloadImage(url))
    }
    await Promise.all(batch)
    schedule()
  }

  function schedule() {
    if (cancelled || !queue.length) return
    if (typeof window.requestIdleCallback === 'function') {
      idle = window.requestIdleCallback(loadNext)
    } else {
      timer = window.setTimeout(loadNext, 120)
    }
  }

  schedule()
  return () => {
    cancelled = true
    if (idle !== undefined) window.cancelIdleCallback(idle)
    if (timer !== undefined) window.clearTimeout(timer)
  }
}

import mqtt, { type MqttClient } from 'mqtt'
import { ref, type Ref } from 'vue'

export type SyncStatus = 'connecting' | 'api' | 'wss' | 'local' | 'offline'

export interface LeaderboardEntry {
  clientId: string
  name: string
  avatarDna: string
  score: number
}

export type RoomMessage =
  | { type: 'join'; clientId: string; name: string; avatarDna: string; ts: number }
  | { type: 'answer'; clientId: string; questionIdx: number; choice: number; elapsedMs: number; name: string; avatarDna: string }
  | {
      type: 'state'
      phase: 'lobby' | 'question' | 'reveal' | 'results'
      questionIdx: number
      questionStartedAt: number
      totalPlayers: number
      counts: [number, number, number, number]
      leaderboard: LeaderboardEntry[]
      roster: Array<{ clientId: string; name: string; avatarDna: string }>
    }
  | { type: 'request-sync'; clientId: string }

const BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
]

export function isClassroomApiHost(): boolean {
  if (import.meta.env.VITE_CLASSROOM_API === 'true') return true
  if (typeof window === 'undefined') return false
  return window.location.hostname.endsWith('.vercel.app')
}

export interface RoomChannelOptions {
  role?: 'host' | 'player'
  presenterPin?: string
  onAuthError?: (message: string) => void
  onError?: (message: string) => void
}

export interface RoomChannelHandle {
  status: Ref<SyncStatus>
  brokerLabel: Ref<string>
  error: Ref<string>
  publish: (msg: RoomMessage) => void
  destroy: () => void
}

function mapQuizApiError(statusCode: number, code: string, role?: 'host' | 'player'): string {
  switch (code) {
    case 'supabase_rpc_missing':
      return 'Supabase’de public.quiz_room fonksiyonu eksik; migration SQL dosyasını çalıştır.'
    case 'supabase_secret_mismatch':
      return 'Supabase quiz_room hash’i ile Vercel DREAM_PRESENTER eşleşmiyor.'
    case 'supabase_auth':
      return 'Supabase URL veya PUBLISHABLE_KEY hatalı görünüyor.'
  }
  if (statusCode === 403) return 'Sunucu anahtarını kontrol et.'
  if (statusCode === 409) {
    return role === 'player'
      ? 'Oda henüz sunucuda açılmadı; sunucu odayı açınca otomatik katılacaksın…'
      : 'Oda süresi doldu; yeniden açabilirsin.'
  }
  return 'Sunucu bağlantısı kurulamadı; tekrar deneniyor…'
}

export function createRoomChannel(
  roomCode: string,
  onMessage: (msg: RoomMessage) => void,
  options: RoomChannelOptions = {}
): RoomChannelHandle {
  const cleanCode = roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'SPEC01'
  const topic = `ytu-ilt3811/spekulatif-v3/${cleanCode}/bus`
  const useApi = isClassroomApiHost()
  const isLocalHost = typeof window !== 'undefined' && ['127.0.0.1', 'localhost', '[::1]', ''].includes(window.location.hostname)

  const status = ref<SyncStatus>(useApi ? 'connecting' : 'local')
  const brokerLabel = ref<string>(useApi ? 'Vercel + Supabase' : 'Yerel Tarayıcı')
  const error = ref('')

  let disposed = false
  let client: MqttClient | null = null
  let brokerIdx = 0
  let bc: BroadcastChannel | null = null
  let apiTimer: number | null = null
  let apiOpened = false
  let openingPromise: Promise<boolean> | null = null
  let pendingJoin: Extract<RoomMessage, { type: 'join' }> | null = null
  let joinedOnApi = false
  const seenPlayers = new Set<string>()
  const seenAnswers = new Set<string>()

  if (typeof BroadcastChannel !== 'undefined') {
    bc = new BroadcastChannel(`ytu-spek-${cleanCode}`)
    bc.onmessage = (ev) => {
      if (!disposed && ev.data && typeof ev.data === 'object') {
        onMessage(ev.data as RoomMessage)
      }
    }
  }

  function emitRemoteState(data: { state?: Record<string, unknown>; totalPlayers?: number }) {
    const s = data?.state
    if (!s || disposed) return
    onMessage({
      type: 'state',
      phase: (s.phase as 'lobby' | 'question' | 'reveal' | 'results') || 'lobby',
      questionIdx: Number(s.questionIdx) || 0,
      questionStartedAt: Number(s.questionStartedAt) || Date.now(),
      totalPlayers: Number(data.totalPlayers ?? s.totalPlayers ?? 0),
      counts: Array.isArray(s.counts) ? (s.counts as [number, number, number, number]) : [0, 0, 0, 0],
      leaderboard: Array.isArray(s.leaderboard) ? (s.leaderboard as LeaderboardEntry[]) : [],
      roster: Array.isArray(s.roster) ? (s.roster as Array<{ clientId: string; name: string; avatarDna: string }>) : [],
    })
  }

  async function postQuizApi(action: string, payload?: unknown) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (options.presenterPin?.trim()) {
      headers.Authorization = 'Bearer ' + options.presenterPin.trim()
    }
    const res = await fetch('/api/quiz', {
      method: 'POST',
      headers,
      body: JSON.stringify({ action, room: cleanCode, payload }),
    })
    if (!res.ok) {
      const errBody = await res.json().catch(() => null)
      const code = typeof errBody?.code === 'string' ? errBody.code : ''
      const message = mapQuizApiError(res.status, code, options.role)
      error.value = message
      options.onError?.(message)
      if (res.status === 403 || (options.role === 'host' && res.status === 502)) {
        options.onAuthError?.(message)
      }
      const err = new Error(message) as Error & { status?: number; code?: string }
      err.status = res.status
      err.code = code
      throw err
    }
    error.value = ''
    options.onError?.('')
    return res.json()
  }

  async function ensureHostOpened(): Promise<boolean> {
    if (apiOpened) return true
    if (!options.presenterPin?.trim()) return false
    if (openingPromise) return openingPromise
    openingPromise = (async () => {
      try {
        await postQuizApi('open')
        apiOpened = true
        status.value = 'api'
        return true
      } catch {
        if (!disposed) status.value = 'offline'
        return false
      } finally {
        openingPromise = null
      }
    })()
    return openingPromise
  }

  async function pollApi() {
    if (disposed) return
    try {
      if (options.role === 'host') {
        const ready = await ensureHostOpened()
        if (ready && !disposed) {
          const data = await postQuizApi('host_read')
          if (data?.players && typeof data.players === 'object') {
            for (const p of Object.values(data.players) as Array<{ clientId: string; name: string; avatarDna: string; ts?: number }>) {
              const key = `${p.clientId}:${p.name}:${p.avatarDna}`
              if (!seenPlayers.has(key)) {
                seenPlayers.add(key)
                onMessage({
                  type: 'join',
                  clientId: p.clientId,
                  name: p.name,
                  avatarDna: p.avatarDna || '',
                  ts: p.ts || Date.now(),
                })
              }
            }
          }
          if (data?.answers && typeof data.answers === 'object') {
            for (const [k, a] of Object.entries(data.answers) as Array<[string, { clientId: string; questionIdx: number; choice: number; elapsedMs: number; name: string; avatarDna: string }]>) {
              if (!seenAnswers.has(k)) {
                seenAnswers.add(k)
                onMessage({
                  type: 'answer',
                  clientId: a.clientId,
                  questionIdx: a.questionIdx,
                  choice: a.choice,
                  elapsedMs: a.elapsedMs || 0,
                  name: a.name || 'Katılımcı',
                  avatarDna: a.avatarDna || '',
                })
              }
            }
          }
          status.value = 'api'
        }
      } else if (pendingJoin && !joinedOnApi) {
        const data = await postQuizApi('join', pendingJoin)
        if (!disposed && data?.ok) {
          joinedOnApi = true
          status.value = 'api'
          emitRemoteState(data)
        }
      } else {
        const data = await postQuizApi('state')
        if (data?.state && !disposed) {
          status.value = 'api'
          emitRemoteState(data)
        }
      }
    } catch (err) {
      const statusCode = (err as { status?: number })?.status
      if (!disposed && status.value !== 'api') {
        status.value = statusCode === 409 ? 'connecting' : 'offline'
      }
    }
    if (!disposed) {
      apiTimer = window.setTimeout(pollApi, 1200)
    }
  }

  function connectBroker(idx: number) {
    if (disposed || useApi || isLocalHost) return
    const url = BROKERS[idx % BROKERS.length]
    brokerLabel.value = idx % BROKERS.length === 0 ? 'EMQX WSS :8084' : 'HiveMQ WSS :8884'
    try {
      const c = mqtt.connect(url, {
        clientId: `ytu_${cleanCode}_${Math.random().toString(36).slice(2, 9)}`,
        clean: true,
        connectTimeout: 6000,
        reconnectPeriod: 4000,
      })
      client = c
      c.on('connect', () => {
        if (disposed) { c.end(true); return }
        c.subscribe(topic, { qos: 1 }, (err) => {
          if (!err && !disposed) status.value = 'wss'
        })
      })
      c.on('message', (t, payload) => {
        if (disposed || t !== topic) return
        try {
          onMessage(JSON.parse(new TextDecoder().decode(payload)) as RoomMessage)
        } catch {
          // ignore malformed messages
        }
      })
      c.on('error', () => {
        if (disposed) return
        if (status.value !== 'wss') {
          status.value = bc ? 'local' : 'offline'
          if (idx === 0 && brokerIdx === 0) {
            brokerIdx = 1
            c.end(true)
            connectBroker(1)
          }
        }
      })
    } catch {
      status.value = bc ? 'local' : 'offline'
    }
  }

  if (useApi) {
    if (options.role === 'host' && !options.presenterPin?.trim()) {
      status.value = bc ? 'local' : 'offline'
    } else if (options.role === 'host') {
      pollApi()
    } else {
      // Allow publish('join') on the current turn to run before the first poll tick.
      apiTimer = window.setTimeout(pollApi, 80)
    }
  } else if (!isLocalHost) {
    connectBroker(0)
  }

  function publish(msg: RoomMessage) {
    if (disposed) return
    const serialized = JSON.stringify(msg)
    if (bc) {
      try { bc.postMessage(JSON.parse(serialized)) } catch { /* ignore */ }
    }
    if (useApi) {
      if (msg.type === 'state' && options.role === 'host' && options.presenterPin?.trim()) {
        ensureHostOpened().then((ready) => {
          if (!ready || disposed) return
          const pushState = (retry: boolean) => {
            postQuizApi('host_update', msg).catch(() => {
              if (retry && !disposed) window.setTimeout(() => pushState(false), 600)
            })
          }
          pushState(true)
        })
      } else if (msg.type === 'join') {
        pendingJoin = msg
        joinedOnApi = false
        postQuizApi('join', msg)
          .then((data) => {
            if (!disposed && data?.ok) {
              joinedOnApi = true
              status.value = 'api'
              emitRemoteState(data)
            }
          })
          .catch(() => {
            if (!disposed && status.value !== 'api') status.value = 'connecting'
          })
      } else if (msg.type === 'answer') {
        const pushAnswer = (retry: boolean) => {
          postQuizApi('answer', msg)
            .then(() => { if (!disposed) status.value = 'api' })
            .catch(() => {
              if (retry && !disposed) window.setTimeout(() => pushAnswer(false), 600)
            })
        }
        pushAnswer(true)
      }
      return
    }
    if (client && client.connected) {
      client.publish(topic, serialized, { qos: 1 })
    }
  }

  function destroy() {
    disposed = true
    if (apiTimer !== null) {
      clearTimeout(apiTimer)
      apiTimer = null
    }
    if (bc) { bc.close(); bc = null }
    if (client) {
      try { client.end(true) } catch { /* ignore */ }
      client = null
    }
  }

  return { status, brokerLabel, error, publish, destroy }
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}

import mqtt, { type MqttClient } from 'mqtt'
import { ref, type Ref } from 'vue'

export type SyncStatus = 'connecting' | 'wss' | 'local' | 'offline'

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

export interface RoomChannelHandle {
  status: Ref<SyncStatus>
  brokerLabel: Ref<string>
  publish: (msg: RoomMessage) => void
  destroy: () => void
}

export function createRoomChannel(
  roomCode: string,
  onMessage: (msg: RoomMessage) => void
): RoomChannelHandle {
  const cleanCode = roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'SPEC01'
  const topic = `ytu-ilt3811/spekulatif-v3/${cleanCode}/bus`
  const status = ref<SyncStatus>('connecting')
  const brokerLabel = ref<string>('EMQX WSS')

  let disposed = false
  let client: MqttClient | null = null
  let brokerIdx = 0
  let bc: BroadcastChannel | null = null

  if (typeof BroadcastChannel !== 'undefined') {
    bc = new BroadcastChannel(`ytu-spek-${cleanCode}`)
    bc.onmessage = (ev) => {
      if (!disposed && ev.data && typeof ev.data === 'object') {
        onMessage(ev.data as RoomMessage)
      }
    }
  }

  function connectBroker(idx: number) {
    if (disposed) return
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
          const parsed = JSON.parse(new TextDecoder().decode(payload)) as RoomMessage
          onMessage(parsed)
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

      c.on('offline', () => {
        if (!disposed && status.value !== 'wss') {
          status.value = bc ? 'local' : 'offline'
        }
      })
    } catch {
      status.value = bc ? 'local' : 'offline'
    }
  }

  connectBroker(0)

  function publish(msg: RoomMessage) {
    if (disposed) return
    const serialized = JSON.stringify(msg)
    if (bc) {
      try { bc.postMessage(JSON.parse(serialized)) } catch { /* ignore */ }
    }
    if (client && client.connected) {
      client.publish(topic, serialized, { qos: 1 })
    }
  }

  function destroy() {
    disposed = true
    if (bc) { bc.close(); bc = null }
    if (client) {
      try { client.end(true) } catch { /* ignore */ }
      client = null
    }
  }

  return { status, brokerLabel, publish, destroy }
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}

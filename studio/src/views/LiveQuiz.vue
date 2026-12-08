<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import QRCode from 'qrcode'
import BioMotifs from '../components/BioMotifs.vue'
import CharacterStage from '../three/CharacterStage.vue'
import SlideSpecimenCanvas from '../three/SlideSpecimenCanvas.vue'
import { DEFAULT_AVATAR, decodeAvatarDna, encodeAvatarDna } from '../three/avatarTypes'
import { LIVE_QUIZ_QUESTIONS } from '../data/quizData'
import { createRoomChannel, generateRoomCode, type LeaderboardEntry, type RoomChannelHandle, type RoomMessage } from '../lib/roomSync'

const props = defineProps<{ query: URLSearchParams }>()
const emit = defineEmits<{ navigate: [path: string] }>()

type RoleMode = 'host' | 'player' | 'solo'
const role = ref<RoleMode>(
  props.query.get('role') === 'player' || (props.query.get('room') && props.query.get('role') !== 'host')
    ? 'player'
    : props.query.get('mode') === 'solo'
      ? 'solo'
      : 'host'
)

// Shared player & room state
const clientId = `u_${Math.random().toString(36).slice(2, 9)}`
const hostRoomCode = ref((props.query.get('room') || generateRoomCode()).toUpperCase())
const joinRoomInput = ref((props.query.get('room') || '').toUpperCase())
const playerName = ref(props.query.get('name') || '')
const playerDna = ref(props.query.get('avatar') || encodeAvatarDna(DEFAULT_AVATAR))
const playerConfig = computed(() => decodeAvatarDna(playerDna.value))

const channel = shallowRef<RoomChannelHandle | null>(null)
const syncStatus = computed(() => channel.value?.status.value || 'offline')
const brokerLabel = computed(() => channel.value?.brokerLabel.value || '')

// Host state
type Phase = 'lobby' | 'question' | 'reveal' | 'results'
const hostPhase = ref<Phase>('lobby')
const hostQuestionIdx = ref(0)
const questionStartedAt = ref(Date.now())
const qrSvg = ref('')

interface PlayerRecord {
  clientId: string
  name: string
  avatarDna: string
  score: number
  lastAnsweredQuestion: number
}
const rosterMap = reactive<Record<string, PlayerRecord>>({})
const roundAnswers = reactive<Record<string, number>>({})
const hostRoster = computed(() => Object.values(rosterMap))
const hostCounts = computed<[number, number, number, number]>(() => {
  const c: [number, number, number, number] = [0, 0, 0, 0]
  Object.values(roundAnswers).forEach((choice) => {
    if (choice >= 0 && choice <= 3) c[choice]++
  })
  return c
})
const hostLeaderboard = computed<LeaderboardEntry[]>(() =>
  [...hostRoster.value]
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'tr'))
    .map(({ clientId: id, name, avatarDna, score }) => ({ clientId: id, name, avatarDna, score }))
)

// Player remote mirror state
const joined = ref(false)
const playerPhase = ref<Phase>('lobby')
const playerQuestionIdx = ref(0)
const playerChoice = ref<number | null>(null)
const remoteRosterCount = ref(0)
const remoteLeaderboard = ref<LeaderboardEntry[]>([])
const remoteQuestionStart = ref(Date.now())
let heartbeatTimer: number | null = null

// Solo offline mode state
const soloIdx = ref(0)
const soloChoice = ref<number | null>(null)
const soloScore = ref(0)
const soloDone = ref(false)

const currentQuestion = computed(() => {
  const idx = role.value === 'host'
    ? hostQuestionIdx.value
    : role.value === 'player'
      ? playerQuestionIdx.value
      : soloIdx.value
  return LIVE_QUIZ_QUESTIONS[idx] || LIVE_QUIZ_QUESTIONS[0]
})

const hubBaseUrl = computed(() => `${location.origin}${location.pathname}`)

const hubJoinUrl = computed(() => {
  return `${hubBaseUrl.value}#/spaceborne?room=${encodeURIComponent(hostRoomCode.value)}`
})

async function refreshQr() {
  try {
    qrSvg.value = await QRCode.toString(hubJoinUrl.value, {
      type: 'svg',
      margin: 1,
      color: { dark: '#07070A', light: '#ffffff' },
    })
  } catch {
    qrSvg.value = ''
  }
}

function broadcastState() {
  if (!channel.value || role.value !== 'host') return
  channel.value.publish({
    type: 'state',
    phase: hostPhase.value,
    questionIdx: hostQuestionIdx.value,
    questionStartedAt: questionStartedAt.value,
    totalPlayers: hostRoster.value.length,
    counts: [...hostCounts.value] as [number, number, number, number],
    leaderboard: hostLeaderboard.value,
    roster: hostRoster.value.map(({ clientId: id, name, avatarDna }) => ({ clientId: id, name, avatarDna })),
  })
}

function handleMessage(msg: RoomMessage) {
  if (role.value === 'host') {
    if (msg.type === 'join') {
      if (!rosterMap[msg.clientId]) {
        rosterMap[msg.clientId] = {
          clientId: msg.clientId,
          name: msg.name.slice(0, 24) || 'Katılımcı',
          avatarDna: msg.avatarDna,
          score: 0,
          lastAnsweredQuestion: -1,
        }
      } else {
        rosterMap[msg.clientId].name = msg.name.slice(0, 24) || 'Katılımcı'
        rosterMap[msg.clientId].avatarDna = msg.avatarDna
      }
      broadcastState()
    } else if (msg.type === 'answer') {
      if (hostPhase.value !== 'question' || msg.questionIdx !== hostQuestionIdx.value) return
      if (!rosterMap[msg.clientId]) {
        rosterMap[msg.clientId] = {
          clientId: msg.clientId,
          name: msg.name.slice(0, 24) || 'Katılımcı',
          avatarDna: msg.avatarDna,
          score: 0,
          lastAnsweredQuestion: -1,
        }
      }
      const p = rosterMap[msg.clientId]
      if (roundAnswers[msg.clientId] === undefined) {
        roundAnswers[msg.clientId] = msg.choice
        p.lastAnsweredQuestion = msg.questionIdx
        const q = LIVE_QUIZ_QUESTIONS[msg.questionIdx]
        if (q && msg.choice === q.correctIndex) {
          const speedBonus = Math.max(0, 400 - Math.floor(msg.elapsedMs / 60))
          p.score += 600 + speedBonus
        }
        broadcastState()
      }
    } else if (msg.type === 'request-sync') {
      broadcastState()
    }
  } else if (role.value === 'player') {
    if (msg.type === 'state') {
      if (msg.questionIdx !== playerQuestionIdx.value || msg.phase === 'lobby') {
        playerChoice.value = null
      }
      playerPhase.value = msg.phase
      playerQuestionIdx.value = msg.questionIdx
      remoteRosterCount.value = msg.totalPlayers
      remoteLeaderboard.value = msg.leaderboard
      remoteQuestionStart.value = msg.questionStartedAt
    }
  }
}

function connectRoom(code: string) {
  if (heartbeatTimer !== null) {
    clearInterval(heartbeatTimer)
    heartbeatTimer = null
  }
  channel.value?.destroy()
  channel.value = createRoomChannel(code, handleMessage)
}

function startHostSession() {
  Object.keys(rosterMap).forEach(k => delete rosterMap[k])
  Object.keys(roundAnswers).forEach(k => delete roundAnswers[k])
  hostPhase.value = 'lobby'
  hostQuestionIdx.value = 0
  refreshQr()
  connectRoom(hostRoomCode.value)
}

function hostStartQuiz() {
  Object.keys(roundAnswers).forEach(k => delete roundAnswers[k])
  hostQuestionIdx.value = 0
  hostPhase.value = 'question'
  questionStartedAt.value = Date.now()
  broadcastState()
}

function hostReveal() {
  hostPhase.value = 'reveal'
  broadcastState()
}

function hostNextQuestion() {
  Object.keys(roundAnswers).forEach(k => delete roundAnswers[k])
  if (hostQuestionIdx.value + 1 < LIVE_QUIZ_QUESTIONS.length) {
    hostQuestionIdx.value++
    hostPhase.value = 'question'
    questionStartedAt.value = Date.now()
  } else {
    hostPhase.value = 'results'
  }
  broadcastState()
}

function joinAsPlayer() {
  const cleanRoom = joinRoomInput.value.trim().toUpperCase()
  if (!cleanRoom) return
  joined.value = true
  connectRoom(cleanRoom)
  const sendJoin = () => {
    channel.value?.publish({
      type: 'join',
      clientId,
      name: playerName.value.trim() || `Katılımcı-${clientId.slice(-3)}`,
      avatarDna: playerDna.value,
      ts: Date.now(),
    })
  }
  sendJoin()
  setTimeout(sendJoin, 650)
  heartbeatTimer = window.setInterval(() => {
    if (playerPhase.value === 'lobby') sendJoin()
  }, 2500)
}

function submitPlayerChoice(idx: number) {
  if (playerPhase.value !== 'question' || playerChoice.value !== null) return
  playerChoice.value = idx
  channel.value?.publish({
    type: 'answer',
    clientId,
    questionIdx: playerQuestionIdx.value,
    choice: idx,
    elapsedMs: Math.max(0, Date.now() - remoteQuestionStart.value),
    name: playerName.value.trim() || `Katılımcı-${clientId.slice(-3)}`,
    avatarDna: playerDna.value,
  })
}

function chooseSolo(idx: number) {
  if (soloChoice.value !== null) return
  soloChoice.value = idx
  if (idx === currentQuestion.value.correctIndex) soloScore.value += 100
}

function nextSolo() {
  soloChoice.value = null
  if (soloIdx.value + 1 < LIVE_QUIZ_QUESTIONS.length) soloIdx.value++
  else soloDone.value = true
}

function resetSolo() {
  soloIdx.value = 0
  soloChoice.value = null
  soloScore.value = 0
  soloDone.value = false
}

watch(role, (r) => {
  if (r === 'host') startHostSession()
  else if (r === 'solo') {
    channel.value?.destroy()
    channel.value = null
  }
})

watch(() => props.query.toString(), () => {
  const rm = props.query.get('room')
  const av = props.query.get('avatar')
  const nm = props.query.get('name')
  if (av) playerDna.value = av
  if (nm) playerName.value = nm
  if (rm) {
    joinRoomInput.value = rm.toUpperCase()
    if (props.query.get('role') === 'player') role.value = 'player'
  }
})

onMounted(() => {
  if (role.value === 'host') {
    startHostSession()
  } else if (role.value === 'player' && joinRoomInput.value && playerName.value) {
    joinAsPlayer()
  }
})

onBeforeUnmount(() => {
  if (heartbeatTimer !== null) clearInterval(heartbeatTimer)
  channel.value?.destroy()
})

const myLeaderboardEntry = computed(() =>
  remoteLeaderboard.value.find(e => e.clientId === clientId)
)
</script>

<template>
  <section class="mono-stage">
    <div class="quiz-shell" style="position: relative; overflow: hidden;">
      <BioMotifs variant="botanical-vein" placement="top-right" />
      <div class="slide-head quiz-head" style="position: relative; z-index: 1;">
        <div>
          <h1 style="font-size: clamp(1.38rem, 2.6vw, 2.15rem); margin: 0;">Spekülatif Tasarım Canlı Quiz</h1>
          <p class="quiz-subtitle">İsteğe Bağlı Sınıf Etkileşimi · Araştırma ve Uzay İnsanları stüdyosuna eşlik eden 12 soruluk alıştırma</p>
        </div>
        <div class="pill-strip" role="group" aria-label="Sınav kipi seçimi">
          <button type="button" :aria-pressed="role === 'host'" @click="role = 'host'">Sunucu Ekranı (Host)</button>
          <button type="button" :aria-pressed="role === 'player'" @click="role = 'player'">Oyuncu / Telefon</button>
          <button type="button" :aria-pressed="role === 'solo'" @click="role = 'solo'">Tek Başına Oyna</button>
        </div>
      </div>

      <!-- HOST MODE -->
      <template v-if="role === 'host'">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:.6rem; margin-top:.75rem;">
          <span class="mono-index-tag" data-sync-status>
            BAĞLANTI: {{ syncStatus.toUpperCase() }} ({{ brokerLabel }}) · ODA: {{ hostRoomCode }}
          </span>
          <div class="pill-strip">
            <button type="button" @click="hostRoomCode = generateRoomCode(); startHostSession()">Yeni Oda Kodu</button>
            <button v-if="hostPhase === 'lobby'" type="button" class="obs-btn-primary quiz-cta" @click="hostStartQuiz">
              Sınavı Başlat ({{ hostRoster.length }} Oyuncu)
            </button>
          </div>
        </div>

        <div v-if="hostPhase === 'lobby'" class="quiz-lobby-grid">
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.75rem; text-align:center;">
            <span class="mono-index-tag" style="color: var(--accent);">1. TELEFONLA OKUTUN → UZAY İNSANLARI → ODA</span>
            <div class="qr-frame">
              <div v-if="qrSvg" v-html="qrSvg" aria-label="Odaya katılım karekodu"></div>
              <div class="room-code-big" data-host-room-code>{{ hostRoomCode }}</div>
            </div>
            <p class="mono-index-tag quiz-join-url" :title="hubJoinUrl">
              {{ hubBaseUrl }}<wbr />#/spaceborne?room={{ encodeURIComponent(hostRoomCode) }}
            </p>
          </div>

          <div>
            <h2 style="font-size: 1rem; font-family: var(--font-mono); margin-bottom: .75rem;">
              LOBİDEKİ KATILIMCILAR ({{ hostRoster.length }})
            </h2>
            <p v-if="!hostRoster.length" style="color: var(--ink-muted);">
              Katılımcılar karekodu okutup avatarlarıyla odaya bağlandığında burada anlık olarak görünür.
            </p>
            <div v-else class="players-roster">
              <div v-for="(p, idx) in hostRoster" :key="p.clientId" class="player-tile">
                <CharacterStage
                  v-if="idx < 8"
                  :config="decodeAvatarDna(p.avatarDna)"
                  :miniature="true"
                  :label="p.name"
                />
                <div v-else class="mono-box" style="height: 112px; display:flex; align-items:center; justify-content:center;">
                  <span class="mono-index-tag">{{ p.name.slice(0, 2).toUpperCase() }}</span>
                </div>
                <strong class="player-tile-name">{{ p.name }}</strong>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="hostPhase === 'question' || hostPhase === 'reveal'" style="margin-top: 1rem;">
          <div class="quiz-split">
            <div>
              <h2 class="quiz-question-title">{{ currentQuestion.question }}</h2>
              <p class="quiz-question-meta">
                SORU {{ hostQuestionIdx + 1 }} / {{ LIVE_QUIZ_QUESTIONS.length }} · {{ currentQuestion.topic }}
              </p>

              <div class="quiz-options-grid">
                <div
                  v-for="(opt, oi) in currentQuestion.options"
                  :key="oi"
                  class="mono-box"
                  :class="{ inverted: hostPhase === 'reveal' && currentQuestion.correctIndex === oi }"
                >
                  <strong style="font-family: var(--font-mono); margin-right: .45rem; color: var(--accent);">{{ ['A', 'B', 'C', 'D'][oi] }}.</strong>
                  <span>{{ opt }}</span>
                </div>
              </div>

              <div v-if="hostPhase === 'reveal'" class="mono-box inverted" style="margin-top: .75rem;">
                <h3>Doğru Yanıt Açıklaması</h3>
                <p>{{ currentQuestion.explanation }}</p>
              </div>

              <div v-if="hostPhase === 'reveal'" style="margin-top: .85rem;">
                <span class="mono-index-tag">YANIT DAĞILIMI ({{ Object.keys(roundAnswers).length }} yanıt)</span>
                <div
                  v-for="(cnt, oi) in hostCounts"
                  :key="oi"
                  class="vote-bar-row"
                  :class="{ 'is-correct': currentQuestion.correctIndex === oi }"
                >
                  <span>{{ ['A', 'B', 'C', 'D'][oi] }}</span>
                  <div class="vote-bar-track">
                    <div
                      class="vote-bar-fill"
                      :style="{ width: `${Object.keys(roundAnswers).length ? (cnt / Object.keys(roundAnswers).length) * 100 : 0}%` }"
                    ></div>
                  </div>
                  <span>{{ cnt }} oy</span>
                </div>
              </div>

              <div class="quiz-actions">
                <button v-if="hostPhase === 'question'" type="button" class="obs-btn-primary" @click="hostReveal">
                  Cevabı Göster ({{ Object.keys(roundAnswers).length }} / {{ hostRoster.length }} yanıt)
                </button>
                <button v-else type="button" class="obs-btn-primary" @click="hostNextQuestion">
                  {{ hostQuestionIdx + 1 < LIVE_QUIZ_QUESTIONS.length ? 'Sonraki Soru →' : 'Sonuçları Göster' }}
                </button>
              </div>
            </div>

            <div>
              <SlideSpecimenCanvas :specimen="currentQuestion.specimenKind" :label="currentQuestion.topic" />
            </div>
          </div>
        </div>

        <div v-else style="margin-top: 1rem;">
          <h2>Sıralama ve Sonuçlar</h2>
          <table class="table-mono">
            <thead><tr><th>#</th><th>Katılımcı</th><th>Puan</th></tr></thead>
            <tbody>
              <tr v-for="(entry, i) in hostLeaderboard" :key="entry.clientId">
                <td>{{ i + 1 }}</td><td>{{ entry.name }}</td><td>{{ entry.score }}</td>
              </tr>
            </tbody>
          </table>
          <div class="quiz-actions">
            <button type="button" class="obs-btn-primary" @click="startHostSession">Lobiyi Yeniden Aç</button>
          </div>
        </div>
      </template>

      <!-- PLAYER (MOBILE) MODE -->
      <template v-else-if="role === 'player'">
        <div v-if="!joined" class="quiz-lobby-grid">
          <div style="display:flex; flex-direction:column; gap:.75rem; align-items:center;">
            <span class="mono-index-tag">SEÇİLİ 3B AVATARINIZ</span>
            <div style="width: 180px;">
              <CharacterStage :config="playerConfig" :miniature="true" label="Seçili avatar" />
            </div>
            <button type="button" class="obs-btn-ghost" @click="emit('navigate', `/spaceborne?room=${joinRoomInput}&avatar=${playerDna}&name=${encodeURIComponent(playerName)}`)">
              Uzay İnsanları Stüdyosunu Aç →
            </button>
          </div>
          <form style="display:flex; flex-direction:column; gap:.75rem;" @submit.prevent="joinAsPlayer">
            <div>
              <label for="player-room" class="mono-index-tag">Oda Kodu</label>
              <input id="player-room" v-model="joinRoomInput" class="mono-input" required maxlength="8" placeholder="Örn. 7K4P" />
            </div>
            <div>
              <label for="player-nick" class="mono-index-tag">Adınız / Rumuzunuz</label>
              <input id="player-nick" v-model="playerName" class="mono-input" required maxlength="24" placeholder="Sınıf ekranında görünecek ad" />
            </div>
            <button type="submit" class="obs-btn-primary" style="width:100%;">Odaya Katıl</button>
          </form>
        </div>

        <div v-else style="margin-top: 1rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:.5rem; margin-bottom:.8rem;">
            <span class="mono-index-tag">{{ playerName }} · ODA: {{ joinRoomInput }} · {{ syncStatus.toUpperCase() }}</span>
            <span class="mono-index-tag" v-if="myLeaderboardEntry" style="color: var(--accent);">PUAN: {{ myLeaderboardEntry.score }}</span>
          </div>

          <div v-if="playerPhase === 'lobby'" class="mono-box inverted">
            <h2>Lobidesiniz — Sunucunun Sınavı Başlatması Bekleniyor</h2>
            <p>Şu ana kadar katılanlar: {{ remoteRosterCount || 1 }} kişi. Sunucu başlattığında ilk soru otomatik açılacaktır.</p>
          </div>

          <div v-else-if="playerPhase === 'question'">
            <h2 class="quiz-question-title">{{ currentQuestion.question }}</h2>
            <p class="quiz-question-meta">SORU {{ playerQuestionIdx + 1 }} / {{ LIVE_QUIZ_QUESTIONS.length }}</p>
            <div class="quiz-options-grid">
              <button
                v-for="(opt, oi) in currentQuestion.options"
                :key="oi"
                type="button"
                class="quiz-opt-btn"
                :aria-pressed="playerChoice === oi"
                :disabled="playerChoice !== null"
                @click="submitPlayerChoice(oi)"
              >
                <span class="quiz-opt-key">{{ ['A', 'B', 'C', 'D'][oi] }}</span>
                <span>{{ opt }}</span>
              </button>
            </div>
            <p v-if="playerChoice !== null" class="mono-box inverted" role="status">
              Yanıtınız ({{ ['A', 'B', 'C', 'D'][playerChoice] }}) odaya gönderildi. Sonuç bekleniyor.
            </p>
          </div>

          <div v-else-if="playerPhase === 'reveal'" class="mono-box inverted">
            <h2>
              {{ playerChoice === currentQuestion.correctIndex ? 'Doğru Yanıt' : 'Doğru Yanıt: ' + ['A', 'B', 'C', 'D'][currentQuestion.correctIndex] }}
            </h2>
            <p>{{ currentQuestion.explanation }}</p>
          </div>

          <div v-else>
            <h2>Sınav Tamamlandı</h2>
            <table class="table-mono">
              <thead><tr><th>#</th><th>Katılımcı</th><th>Puan</th></tr></thead>
              <tbody>
                <tr v-for="(entry, i) in remoteLeaderboard" :key="entry.clientId">
                  <td>{{ i + 1 }}</td><td>{{ entry.name }}</td><td>{{ entry.score }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <!-- SOLO OFFLINE MODE -->
      <template v-else>
        <div v-if="!soloDone" class="quiz-split" style="margin-top: 1rem;">
          <div>
            <h2 class="quiz-question-title">{{ currentQuestion.question }}</h2>
            <p class="quiz-question-meta">TEK BAŞINA PRATİK · {{ soloIdx + 1 }}/{{ LIVE_QUIZ_QUESTIONS.length }} · PUAN: {{ soloScore }}</p>
            <div class="quiz-options-grid" style="grid-template-columns: 1fr;">
              <button
                v-for="(opt, oi) in currentQuestion.options"
                :key="oi"
                type="button"
                class="quiz-opt-btn"
                :aria-pressed="soloChoice === oi"
                :disabled="soloChoice !== null"
                @click="chooseSolo(oi)"
              >
                <span class="quiz-opt-key">{{ ['A', 'B', 'C', 'D'][oi] }}</span>
                <span>{{ opt }}</span>
              </button>
            </div>
            <div v-if="soloChoice !== null" class="mono-box inverted" style="margin-top:.65rem;">
              <p style="font-weight:700; color: var(--accent); margin-bottom:.35rem;">
                {{ soloChoice === currentQuestion.correctIndex ? 'Doğru.' : `Doğru seçenek: ${['A', 'B', 'C', 'D'][currentQuestion.correctIndex]}` }}
              </p>
              <p>{{ currentQuestion.explanation }}</p>
              <button type="button" class="obs-btn-primary" style="margin-top:.65rem;" @click="nextSolo">Sonraki Soru →</button>
            </div>
          </div>
          <div>
            <SlideSpecimenCanvas :specimen="currentQuestion.specimenKind" :label="currentQuestion.topic" />
          </div>
        </div>
        <div v-else class="mono-box inverted" style="margin-top: 1rem;">
          <h2>Alıştırma Tamamlandı — {{ soloScore }} / {{ LIVE_QUIZ_QUESTIONS.length * 100 }} Puan</h2>
          <p>Canlı sınıf oturumuna katılmak için Oyuncu / Telefon sekmesine geçebilir veya Uzay İnsanları stüdyosuna dönebilirsiniz.</p>
          <div class="quiz-actions">
            <button type="button" class="obs-btn-primary" @click="resetSolo">Tekrar Çöz</button>
            <button type="button" class="obs-btn-ghost" @click="emit('navigate', '/spaceborne')">Uzay İnsanları Stüdyosu →</button>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.quiz-head {
  flex-wrap: wrap;
}

.quiz-subtitle {
  margin: 0.25rem 0 0;
  font-size: 0.86rem;
  color: var(--ink-muted);
}

.quiz-cta {
  min-height: 36px;
  padding: 0.42rem 0.95rem;
  font-size: 0.78rem;
}

.quiz-split {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.85fr);
  gap: 1.25rem;
  align-items: start;
}

.quiz-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 1rem;
}

.quiz-question-title {
  font-size: clamp(1.18rem, 2.1vw, 1.65rem);
  margin: 0 0 0.3rem;
}

.quiz-question-meta {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  color: var(--accent);
  font-variant-numeric: tabular-nums;
  margin: 0 0 0.65rem;
}

.quiz-opt-btn[aria-pressed="true"] {
  background: var(--surface-2);
  border-color: var(--accent);
  color: var(--ink);
}

.quiz-opt-btn[aria-pressed="true"]:disabled {
  opacity: 0.92;
}

.quiz-opt-btn[aria-pressed="true"] .quiz-opt-key {
  color: var(--accent);
  border-color: var(--accent);
}

.vote-bar-row {
  font-variant-numeric: tabular-nums;
}

.vote-bar-row.is-correct {
  color: var(--accent);
  font-weight: 600;
}

.qr-frame {
  max-width: 100%;
}

.quiz-join-url {
  margin: 0;
  max-width: 100%;
  overflow-wrap: break-word;
  text-align: center;
  line-height: 1.45;
}

.qr-frame :deep(svg) {
  max-width: 100%;
  height: auto;
}

@media (max-width: 900px) {
  .quiz-split {
    grid-template-columns: 1fr;
  }
}
</style>

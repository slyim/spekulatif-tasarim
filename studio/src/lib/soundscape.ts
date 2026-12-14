import { ref } from 'vue'

export type SoundCue =
  | 'step'
  | 'select'
  | 'receipt'
  | 'fan-fault'
  | 'fan-stop'
  | 'clock-mech'
  | 'tooth'
  | 'growth'
  | 'chime-bright'
  | 'dream'
  | 'toggle'

export interface CueOptions {
  variant?: number
  rate?: number
  volume?: number
}

export const soundEnabled = ref(false)

const notes: Record<SoundCue, number[]> = {
  step: [196],
  select: [392, 587],
  receipt: [523, 659, 784],
  'fan-fault': [220, 207, 196],
  'fan-stop': [196, 147, 98],
  'clock-mech': [247, 185],
  tooth: [311, 466],
  growth: [262, 330, 392, 523],
  'chime-bright': [523, 659, 784, 1046],
  dream: [294, 440, 554, 659],
  toggle: [330, 494],
}

let context: AudioContext | undefined
let manifestPromise: Promise<void> | undefined
const cueLists = new Map<SoundCue, string[]>()
const lastPlayedIdx = new Map<SoundCue, number>()
const preloaded = new Map<string, HTMLAudioElement>()
const playing = new Map<HTMLAudioElement, SoundCue>()

function isAudioPath(url: unknown): url is string {
  if (typeof url !== 'string' || !/^(?:\.\/)?audio\//.test(url)) return false
  return url.replace(/^\.\//, '').split('/').every(part =>
    part.trim() && part !== '.' && part !== '..' && !/[\\%?#:\x00-\x1f\x7f]/.test(part)
  )
}

function parseManifest(raw: unknown) {
  if (!raw || typeof raw !== 'object') return
  const entries = (raw as { cues?: Record<string, unknown> }).cues
  if (!entries || typeof entries !== 'object') return
  for (const [key, val] of Object.entries(entries)) {
    const rawUrls = Array.isArray(val) ? val : [val]
    const clean = rawUrls.filter(isAudioPath)
    if (!clean.length) continue
    cueLists.set(key as SoundCue, clean)
    for (const url of clean) {
      if (preloaded.has(url)) continue
      const audio = new Audio(url)
      audio.preload = 'auto'
      preloaded.set(url, audio)
    }
  }
}

function loadManifest(): Promise<void> {
  if (manifestPromise) return manifestPromise
  manifestPromise = fetch('./audio/manifest.json')
    .then(async response => {
      if (response.ok) parseManifest(await response.json())
    })
    .catch(() => {
      // The synth works offline and without a manifest.
    })
  return manifestPromise
}

function stopCues(onlyCues?: SoundCue[]) {
  for (const [audio, cue] of playing) {
    if (onlyCues && !onlyCues.includes(cue)) continue
    audio.pause()
    audio.currentTime = 0
    playing.delete(audio)
  }
}

function pickUrl(cue: SoundCue, variant?: number): string | undefined {
  const list = cueLists.get(cue)
  if (!list?.length) return undefined
  if (list.length === 1) return list[0]
  if (typeof variant === 'number' && Number.isFinite(variant)) {
    const idx = ((Math.trunc(variant) % list.length) + list.length) % list.length
    lastPlayedIdx.set(cue, idx)
    return list[idx]
  }
  const prev = lastPlayedIdx.get(cue)
  let idx = Math.floor(Math.random() * list.length)
  if (idx === prev) idx = (idx + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length
  lastPlayedIdx.set(cue, idx)
  return list[idx]
}

export function setSoundEnabled(on: boolean): void {
  soundEnabled.value = on
  if (!on) {
    stopCues()
    void context?.close().catch(() => {})
    context = undefined
    return
  }

  void loadManifest()
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume().catch(() => {})
  } catch {
    // File cues can still play without Web Audio.
  }
}

export function toggleSound(): boolean {
  setSoundEnabled(!soundEnabled.value)
  return soundEnabled.value
}

function synthesize(ctx: AudioContext, cue: SoundCue) {
  const airy = cue === 'dream' || cue === 'growth' || cue === 'chime-bright' || cue === 'tooth'
  const duration = airy ? 1.25 : cue === 'step' ? 0.16 : 0.38
  const now = ctx.currentTime
  notes[cue].forEach((frequency, i) => {
    const start = now + i * (airy ? 0.16 : 0.075)
    const tone = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()
    tone.type = frequency < 260 ? 'triangle' : 'sine'
    tone.frequency.value = frequency
    filter.type = 'lowpass'
    filter.frequency.value = 1150
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.06, start + (airy ? 0.065 : 0.018))
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    tone.connect(filter).connect(gain).connect(ctx.destination)
    tone.start(start)
    tone.stop(start + duration)
  })
}

async function triggerCue(cue: SoundCue, opts?: CueOptions): Promise<void> {
  await loadManifest()
  if (!soundEnabled.value) return
  // Stop lingering buzzes on slide advance without cutting tail chimes harshly.
  if (cue === 'step') stopCues(['fan-fault'])

  const url = pickUrl(cue, opts?.variant)
  try {
    if (url) {
      let audio = preloaded.get(url)
      if (!audio) {
        audio = new Audio(url)
        audio.preload = 'auto'
        preloaded.set(url, audio)
      }
      audio.pause()
      audio.currentTime = 0
      const baseRate = typeof opts?.rate === 'number'
        ? Math.max(0.65, Math.min(1.45, opts.rate))
        : cue === 'step' || cue === 'select'
          ? 0.96 + Math.random() * 0.09
          : 1.0
      audio.playbackRate = baseRate
      audio.volume = typeof opts?.volume === 'number'
        ? Math.max(0, Math.min(1, opts.volume))
        : cue === 'step' || cue === 'select'
          ? 0.42
          : 0.58
      playing.set(audio, cue)
      const release = () => playing.delete(audio!)
      audio.onended = audio.onerror = release
      void audio.play().catch(release)
    } else if (context) {
      synthesize(context, cue)
    }
  } catch {
    // Missing audio devices must never interrupt a slide change.
  }
}

export function playCue(cue: SoundCue, opts?: CueOptions): void {
  if (!soundEnabled.value) return
  void triggerCue(cue, opts)
}

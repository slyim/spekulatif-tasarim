import { ref } from 'vue'

export type SoundCue = 'step' | 'select' | 'receipt' | 'fan-fault' | 'fan-stop' | 'growth' | 'dream' | 'toggle'
export const soundEnabled = ref(false)

const notes: Record<SoundCue, number[]> = {
  step: [196],
  select: [392, 587],
  receipt: [523, 659, 784],
  'fan-fault': [220, 207, 196],
  'fan-stop': [196, 147, 98],
  growth: [262, 330, 392, 523],
  dream: [294, 440, 554, 659],
  toggle: [330, 494],
}

let context: AudioContext | undefined
let manifestPromise: Promise<void> | undefined
let cues: Partial<Record<SoundCue, unknown>> = {}
const preloaded = new Map<SoundCue, HTMLAudioElement>()
const playing = new Set<HTMLAudioElement>()

function isAudioPath(url: unknown): url is string {
  if (typeof url !== 'string' || !/^(?:\.\/)?audio\//.test(url)) return false
  return url.replace(/^\.\//, '').split('/').every(part =>
    part.trim() && part !== '.' && part !== '..' && !/[\\%?#:\x00-\x1f\x7f]/.test(part)
  )
}

function preloadManifestAudio() {
  for (const [key, url] of Object.entries(cues) as [SoundCue, unknown][]) {
    if (!isAudioPath(url) || preloaded.has(key)) continue
    const audio = new Audio(url)
    audio.preload = 'auto'
    preloaded.set(key, audio)
  }
}

function loadManifest(): Promise<void> {
  if (manifestPromise) return manifestPromise
  manifestPromise = fetch('./audio/manifest.json')
    .then(async response => {
      if (response.ok) {
        cues = (await response.json())?.cues ?? {}
        preloadManifestAudio()
      }
    })
    .catch(() => {
      // The synth works offline and without a manifest.
    })
  return manifestPromise
}

function stopPlaying() {
  for (const audio of playing) {
    audio.pause()
    audio.currentTime = 0
  }
  playing.clear()
}

export function setSoundEnabled(on: boolean): void {
  soundEnabled.value = on
  if (!on) {
    stopPlaying()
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
  const airy = cue === 'dream' || cue === 'growth'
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

async function triggerCue(cue: SoundCue): Promise<void> {
  await loadManifest()
  if (!soundEnabled.value) return
  if (cue === 'step') stopPlaying()

  const url = cues[cue]
  try {
    if (isAudioPath(url)) {
      let audio = preloaded.get(cue)
      if (!audio) {
        audio = new Audio(url)
        audio.preload = 'auto'
        preloaded.set(cue, audio)
      }
      audio.pause()
      audio.currentTime = 0
      audio.volume = cue === 'step' ? 0.28 : 0.36
      playing.add(audio)
      const release = () => playing.delete(audio)
      audio.onended = audio.onerror = release
      void audio.play().catch(release)
    } else if (context) {
      synthesize(context, cue)
    }
  } catch {
    // Missing audio devices must never interrupt a slide change.
  }
}

export function playCue(cue: SoundCue): void {
  if (!soundEnabled.value) return
  void triggerCue(cue)
}

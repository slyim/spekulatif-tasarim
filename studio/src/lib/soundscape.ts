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
let manifestRequested = false
let cues: Partial<Record<SoundCue, unknown>> = {}
const playing = new Set<HTMLAudioElement>()

async function loadManifest() {
  try {
    const response = await fetch('./audio/manifest.json')
    if (response.ok) cues = (await response.json())?.cues ?? {}
  } catch {
    // The synth works offline and without a manifest.
  }
}

export function setSoundEnabled(on: boolean): void {
  soundEnabled.value = on
  if (!on) {
    for (const audio of playing) audio.pause()
    playing.clear()
    void context?.close().catch(() => {})
    context = undefined
    return
  }

  if (!manifestRequested) {
    manifestRequested = true
    void loadManifest()
  }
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

function isAudioPath(url: unknown): url is string {
  if (typeof url !== 'string' || !/^(?:\.\/)?audio\//.test(url)) return false
  return url.replace(/^\.\//, '').split('/').every(part =>
    part.trim() && part !== '.' && part !== '..' && !/[\\%?#:\x00-\x1f\x7f]/.test(part)
  )
}

export function playCue(cue: SoundCue): void {
  if (!soundEnabled.value) return
  const url = cues[cue]
  try {
    if (isAudioPath(url)) {
      const audio = new Audio(url)
      audio.volume = 0.32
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

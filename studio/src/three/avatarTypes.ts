export interface SkinToneOption {
  id: string
  label: string
  hex: string
  category: 'human' | 'archival'
}

export const SKIN_TONES: SkinToneOption[] = [
  ...['#3B2314', '#5C3824', '#7D4E32', '#A67252', '#C68E68', '#DDA984', '#EDC4A5', '#F5DCC8']
    .map((hex, i) => ({ id: 'human-' + (i + 1), label: 'Ten ' + (i + 1), hex, category: 'human' as const })),
  { id: 'obsidian', label: 'Obsidyen', hex: '#141414', category: 'archival' },
  { id: 'plaster', label: 'Alçı / Kil', hex: '#EAEAEA', category: 'archival' },
  { id: 'chrome', label: 'Fırçalanmış Krom', hex: '#B8B8B8', category: 'archival' },
]

export const SILHOUETTES = [
  { id: 'neutral', label: 'Dengeli', description: 'Omuz ve kalça genişlikleri dengeli.' },
  { id: 'feminine', label: 'Feminen', description: 'Belden kalçaya genişleyen kontur.' },
  { id: 'masculine', label: 'Maskülen', description: 'Geniş omuzlardan bele daralan kontur.' },
  { id: 'modular', label: 'Modüler', description: 'Halkalarla eklemlenmiş gövde parçaları.' },
] as const
export const HAIR_STYLES = [
  { id: 'short', label: 'Kısa' }, { id: 'long', label: 'Uzun' }, { id: 'afro', label: 'Afro' },
  { id: 'braids', label: 'Örgü' }, { id: 'headscarf', label: 'Başörtüsü' }, { id: 'biodynamic-helm', label: 'Biyodinamik miğfer' },
] as const
export const SPECULATIVE_RELICS = [
  { id: 'none', label: 'Yok' }, { id: 'digicar-visor', label: 'DigiCar vizörü' },
  { id: 'biocar-loop', label: 'BioCar halkası' }, { id: 'kinetic-exo', label: 'Kinetik dış iskelet' },
  { id: 'thorium-collar', label: 'Toryum yakası' }, { id: 'colani-shell', label: 'Colani kabuğu' },
  { id: 'care-kit', label: 'Bakım çantası' },
] as const
export type SilhouetteKind = typeof SILHOUETTES[number]['id']
export type HairStyle = typeof HAIR_STYLES[number]['id']
export type RelicKind = typeof SPECULATIVE_RELICS[number]['id']
export interface AvatarConfig {
  skinId: string
  silhouette: SilhouetteKind
  hair: HairStyle
  relic: RelicKind
  shoulderScale: number
  heightScale: number
}
export const DEFAULT_AVATAR: AvatarConfig = {
  skinId: 'plaster', silhouette: 'neutral', hair: 'short', relic: 'none', shoulderScale: 1, heightScale: 1,
}
export function randomAvatar(): AvatarConfig {
  const pick = <T>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)]
  return {
    skinId: pick(SKIN_TONES).id, silhouette: pick(SILHOUETTES).id, hair: pick(HAIR_STYLES).id, relic: pick(SPECULATIVE_RELICS).id,
    shoulderScale: (80 + Math.floor(Math.random() * 46)) / 100, heightScale: (88 + Math.floor(Math.random() * 27)) / 100,
  }
}
export function encodeAvatarDna(cfg: AvatarConfig): string {
  return [SKIN_TONES.findIndex(x => x.id === cfg.skinId), SILHOUETTES.findIndex(x => x.id === cfg.silhouette),
    HAIR_STYLES.findIndex(x => x.id === cfg.hair), SPECULATIVE_RELICS.findIndex(x => x.id === cfg.relic),
    cfg.shoulderScale, cfg.heightScale].join('_')
}
export function decodeAvatarDna(raw?: string | null): AvatarConfig {
  const values = raw?.split('_')
  if (values?.length !== 6 || !values.every(v => /^\d+(\.\d+)?$/.test(v))) return { ...DEFAULT_AVATAR }
  const [s, b, h, r, shoulderScale, heightScale] = values.map(Number)
  if (!SKIN_TONES[s] || !SILHOUETTES[b] || !HAIR_STYLES[h] || !SPECULATIVE_RELICS[r] ||
    shoulderScale < .8 || shoulderScale > 1.25 || heightScale < .88 || heightScale > 1.14) return { ...DEFAULT_AVATAR }
  return { skinId: SKIN_TONES[s].id, silhouette: SILHOUETTES[b].id, hair: HAIR_STYLES[h].id, relic: SPECULATIVE_RELICS[r].id, shoulderScale, heightScale }
}

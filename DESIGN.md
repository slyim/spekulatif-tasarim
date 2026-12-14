# Design System — Spekülatif Tasarım (Observatory Editorial Dark)

> **Course Context:** Yıldız Teknik Üniversitesi · `ILT_3811 Tasarım Teorisi`  
> **Live Site:** `https://spekulatif-tasarim.vercel.app`  
> **Primary Experience:** `#/slides` (26-slide, 25-minute seminar) & `#/` (Observatory landing hub)  
> **Aesthetic Direction:** Dark Atmospheric Editorial Observatory — stark nocturnal surfaces (`#0b0f16`), architectural borders (`1px solid`), uppercase display typography (`Book Display`), tabular mono data (`Chivo Mono`), and clinical biological accents (mint, sky-cyan, amber) with **strict Zero-Violet enforcement**.

---

## 1. Visual Polarity & Palette

Every route (`#/`, `#/slides`, `#/arsiv`, `#/ornitopter`, `#/quiz`, `#/rapor`, `#/belgeler`, `#/ruya`, `#/katil`, `/sources/ortak-ruya.html`) defaults to the dark editorial canvas, with explicit, grounded light exceptions where physical paper or scannable machine UI demands it.

| Role | Token | Hex / Value | Usage |
| :--- | :--- | :--- | :--- |
| **Ground** | `--bg` | `#0b0f16` | Viewport canvas across all pages |
| **Surface 1** | `--surface` | `#111824` | Cards, quiz panels, modals, inputs, `.mono-box` |
| **Surface 2** | `--surface-2` | `#162030` | Elevated states, hover fills, secondary containers |
| **Primary Ink** | `--ink` | `#e6f0fa` | Body text, lists, primary UI labels |
| **Heading Ink** | — | `#ffffff` | `h1`–`h3`, active nav links |
| **Muted Ink** | `--ink-muted` | `#9ab0c7` | Captions, metadata, sources, inactive tabs |
| **Dim Ink** | `--ink-dim` | `#7f95ad` | Fine annotations, timestamps |
| **Primary Accent** | `--accent` | `#80efbe` | Active CTAs (`.obs-btn-primary`), active pills/tabs, `::selection`, focus rings (text on accent: `#081117`) |
| **Secondary Accent** | `--approach-bright` | `#81e1fa` | Analytical links, Speculative cone rings, `.slip` top bar, highlights |
| **Deep Sky Accent** | `--approach` | `#4ea8c9` | Secondary data tracks, muted diagram lines |
| **Caution / Preferred** | `--amber` | `#ffc177` | Content warnings, "Tercih edilen" cone ring, validation alerts |
| **Borders** | `--line` / `--line-strong` | `rgb(255 255 255 / 16%)` / `/ 32%` | Hairline rules, structural dividers |
| **Paper Exception** | `--paper` / `--ink-dark` | `#f5f7fa` / `#0b0f16` | Diegetic Kadıköy ferry receipt (`.slip`, `.receipt-paper`) |
| **QR Exception** | — | `#ffffff` / `#07070A` | Scannable classroom QR frames (`.qr-frame`, `#/ruya` QR) |

> **Strict Zero-Violet Rule:** Purple, violet, lavender, or indigo hues are prohibited across all CSS tokens, gradients, SVG strokes, and Three.js lighting/materials.

---

## 2. Typography

All fonts are self-hosted in `fonts/`:
- **Display (`--font-display`):** `'Book Display', 'Chivo Mono', monospace` — Uppercase (`text-transform: uppercase`), light weight (`300`), tight optical measure for seminar titles and hero statements (`clamp(1.85rem, 4.2vw, 3.6rem)`).
- **Body (`--font-body`):** `'Book Text', system-ui, sans-serif` — Clean editorial legibility, `65–75ch` reading measure.
- **Technical / Data (`--font-mono`):** `'Chivo Mono', monospace` — Timestamps, page citations (`s. 175`), tabular price columns (`font-variant-numeric: tabular-nums`), code inputs, room codes, source strips.

---

## 3. Intentional Exceptions (Light, Photo & Print Rules)

1. **Diegetic Paper Receipts (`.slip`, `.receipt-paper`):** Retain crisp light paper (`#f5f7fa`, ink `#0b0f16`) with a `4px` `--approach-bright` top bar and dark focus outlines (`#0b0f16`) so receipts read immediately as physical transit tickets.
2. **Classroom QR Frames (`.qr-frame`):** Always pure white (`#ffffff`) background with `#07070A` SVG modules and quiet zone (`margin: 4`) so mobile cameras scan reliably from projector distance.
3. **Authentic Project Photographs:** Never apply CSS filters, duotones, or dark vignettes (`filter: none`). Photos sit raw with a crisp `1px solid rgb(255 255 255 / 16%)` border.
4. **3D Specimen & Vehicle Stages (`Ornithopter.vue`, `Specimen3D.vue`, `CharacterStage.vue`, `Helix3D.vue`):** Rendered over radial obsidian stages (`#1d2736 -> #0b0f16`), with cool cyan rim (`0x81e1fa`) and warm amber bounce (`0xffc177`) lights + `ACESFilmicToneMapping` so dark structural silhouettes never sink into `#0b0f16`.
5. **Print Stylesheets (`@media print` & Tension Card export):** Override all CSS custom properties (including `--approach-bright: #07070A` and `--accent: #07070A`) to ink-on-white paper.

---

## 4. Accessibility & Projector Readiness

- **Minimum Contrast:** `>= 4.5:1` for body text (`#e6f0fa` on `#0b0f16` ~ `16.4:1`, `#9ab0c7` on `#0b0f16` ~ `8.7:1`, `#081117` on `#80efbe` ~ `14.1:1`).
- **Slide Viewport Fit:** All 26 slides in `#/slides` must fit inside `1280×720` with zero vertical scroll (`scrollHeight <= innerHeight + 1`) and zero horizontal overflow on desktop or `390×844` mobile.
- **Focus States:** Always visible `2px solid var(--accent)` outside dark controls and `2px solid #0b0f16` inside paper cards.

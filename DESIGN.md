---
name: "Spekülatif Tasarım — Yörünge Ufku Gözlemevi"
description: "YTÜ İletişim ve Tasarımı (ILT_3811) Kuramsal Spekülatif Tasarım Araştırması ve Uzay İnsanları 1.000.000 Yıl İleride Stüdyo Portalı"
colors:
  void-bg: "#07070A"
  surface: "#0E1017"
  surface-recessed: "#1A1F33"
  ink: "#E6F1FF"
  ink-muted: "#8FA3BF"
  ink-dim: "#5F728F"
  ink-dark: "#07070A"
  paper: "#F5F7FA"
  approach-blue: "#4A79BB"
  approach-bright: "#7BB3FF"
  recession-ember: "#FF3E1F"
  recession-glow: "#FF6B4A"
  photon-gold: "#FFC857"
  line: "#2B2F3D"
typography:
  display:
    fontFamily: "'Exo 2', 'Manrope', sans-serif"
    fontSize: "clamp(2.25rem, 4.58vw, 4.1rem)"
    fontWeight: 200
    lineHeight: 1.07
    letterSpacing: "-0.028em"
  headline:
    fontFamily: "'Exo 2', 'Manrope', sans-serif"
    fontSize: "clamp(1.55rem, 2.5vw, 2.25rem)"
    fontWeight: 300
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  title:
    fontFamily: "'Exo 2', 'Manrope', sans-serif"
    fontSize: "clamp(1.08rem, 1.4vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  body:
    fontFamily: "'Manrope', 'Segoe UI', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.58
    letterSpacing: "0em"
  label:
    fontFamily: "'Chivo Mono', ui-monospace, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "0.08em"
rounded:
  slip: "2px"
  chip: "8px"
  control: "10px"
  card: "14px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "40px"
  xl: "68px"
components:
  button-primary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "11px 22px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.surface-recessed}"
    textColor: "{colors.ink}"
  button-ghost:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "11px 20px"
    height: "44px"
  nav-bar:
    backgroundColor: "{colors.void-bg}"
    textColor: "{colors.ink}"
    height: "62px"
    padding: "0 40px"
  console-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "9px 14px"
  input-field:
    backgroundColor: "{colors.void-bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.chip}"
    padding: "8px 12px"
  paper-receipt:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-dark}"
    rounded: "{rounded.slip}"
    padding: "14px 17px"
---

# Design System: Spekülatif Tasarım — Yörünge Ufku Gözlemevi

## Overview

**Creative North Star: "Yörünge Ufku Gözlemevi"**

The Observatory system turns Yıldız Teknik Üniversitesi's ILT_3811 Speculative Design course research and the *Uzay İnsanları — 1.000.000 Yıl İleride* studio project into a calibrated astronomical and exo-anthropological bench. Instead of slide templates or generic SaaS chrome, every screen reads like an optical instrument bay inside deep vacuum black (`#07070A`), where cold Doppler-approaching blues (`#4A79BB`, `#7BB3FF`) and receding embers (`#FF3E1F`, `#FF6B4A`) frame glowing anatomical specimens and tabular telemetry without atmospheric clutter.

Typography pairs ultra-light geometric `Exo 2` headlines (`200`–`300`) with readable `Manrope` Turkish prose (`400`) and strict `Chivo Mono` tabular readouts (`0.75rem` minimum). Interactive elements rest flat inside `1px` `#2B2F3D` grid hairlines, reserving luminous photon gold (`#FFC857`) strictly for active state, focus indicators, and key callouts. Unverified violet, purple, magenta gradients, decorative eyebrow labels above headings, section numbers, nested cards, and captions beneath photographic or radiographic plates are excluded across the entire system.

**Key Characteristics:**
- Split-spectrum astronomical palette pairing ice-blue approach (`#4A79BB`), ember recession (`#FF3E1F`), and photon-gold focus (`#FFC857`) over deep void black (`#07070A`).
- Ultra-light `Exo 2` display headings (`wght 130–300`) contrasted with clean `Manrope` body prose and `tabular-nums` `Chivo Mono` telemetry.
- Flat structural grid divided by `1px` `#2B2F3D` hairlines and `mix-blend-mode: lighten` / `screen` volumetric silhouette compositing.
- Unbordered high-contrast thermal paper surface (`#F5F7FA`) reserved exclusively for the diegetic Digiland transport receipt and print views.

## Colors

The palette evokes an orbital telemetry chamber: near-black vacuum canvas, cool mineral slate typography, directional Doppler accents, and one warm photon-gold activation signal.

### Primary
- **Photon Gold** (`#FFC857`): Reserved strictly for active tabs, active figure selection, `:focus-visible` outlines (`2px solid #FFC857`), range slider emphasis, and primary button perimeter glow. Never exceed roughly 10% of screen ink.
- **Approach Blue** (`#4A79BB`) & **Bright Approach** (`#7BB3FF`): Earth 1G reference silhouettes, left orbital horizon arc, wireframe 3D ghost overlays, and interactive inline link actions.

### Secondary
- **Recession Ember** (`#FF3E1F`) & **Recession Soft** (`#FF6B4A`): Right orbital horizon arc, Martian `3/8G` high-radiation telemetry curves, and subtle warm radial backing inside primary CTAs.

### Neutral
- **Void Black** (`#07070A`): Primary application background, 3D WebGL stage well, and image ground matching `mix-blend-mode: lighten` plates.
- **Observatory Surface** (`#0E1017`): Panel, toolbar, slide canvas, and quiz shell surface layer.
- **Recessed Surface** (`#1A1F33`): Hover, pressed state, and active specimen highlight layer.
- **Starlight Ink** (`#E6F1FF`) & **Blue-Slate Muted** (`#8FA3BF`): Primary readable prose and secondary descriptive metadata (`>= 4.5:1` contrast against `#07070A` and `#0E1017`).
- **Structural Hairline** (`#2B2F3D`): `1px` dividers, hairline tables, and outer frame strokes.
- **Diegetic Receipt Paper** (`#F5F7FA`) with **Ink Dark** (`#07070A`): High-contrast thermal slip reserved for Slide 1 Digiland receipt and print stylesheets.

### Named Rules
**The Zero-Violet Rule.** Violet, purple, pink, and magenta hues—including gradients, subtle shadows, and 3D materials—are strictly banned across CSS tokens, illustrations, and Three.js shaders so the ice-blue vs. ember-orange Doppler tension stays unambiguous.

## Typography

**Display Font:** `'Exo 2'` (self-hosted `.ttf`, weights 100–400, fallback `'Manrope', sans-serif`)
**Body Font:** `'Manrope'` (self-hosted `.ttf`, fallback `'Segoe UI', sans-serif`)
**Label/Mono Font:** `'Chivo Mono'` (self-hosted `.ttf`, fallback `ui-monospace, Consolas, monospace`)

**Character:** Airy, ultra-thin `Exo 2` display headings open space around complex Turkish academic and morphological terminology, while `Manrope` handles extended reading (`max-width: 68ch`) and `Chivo Mono` locks numeric columns, gravity values (`0.00G`–`1.00G`), and citation timestamps into crisp alignment.

### Hierarchy
- **Display** (`200`, `clamp(2.25rem, 4.58vw, 4.1rem)`, `1.07` line-height, `-0.028em` tracking): Main landing hero and Spaceborne studio title (`<h1>`).
- **Headline** (`300`, `clamp(1.55rem, 2.5vw, 2.25rem)`, `1.08` line-height, `-0.025em` tracking): Below-fold section headings (`<h2>`).
- **Title** (`400`, `clamp(1.08rem, 1.4vw, 1.3rem)`, `1.15` line-height): Card, lineage dossier, and slide block headings (`<h3>`).
- **Body** (`400`, `1rem`, `1.58` line-height, `max-width: 68ch`): Research synthesis prose, Spaceborne traits, and Dunne & Raby jury questions (`text-wrap: pretty`).
- **Label** (`400–500`, `>= 0.75rem`, `+0.06em` to `+0.10em` tracking, uppercase or tabular): Monospaced telemetry labels, metric `<dt>` headers, source references, and footer metadata.

### Named Rules
**The 12px Floor Rule.** Functional UI labels, metric `<dt>` tags, chart point readouts, and navigation links never render below `0.70rem` (`11.2px`) inside compact console readouts or `0.75rem` (`12px`) for interactive labels and inline metadata.

## Layout

All pages share one container ceiling (`1376px` for Observatory portal & Spaceborne studio; `1200px` 16:9 canvas for the 18-slide deck; `68rem` for Live Quiz) and one horizontal edge token `--wrap-gutter: clamp(1rem, 2.4vw, 2.5rem)` aligned vertically across the top navigation bar, desktop hero left chamber, section bands, and footer.

On desktop viewports (`>= 1120px`), `.obs-hero-band` spans `min-height: max(768px, 100svh)` overlapped by the `62px` topbar so below-fold sections never peek above the fold at `1440x900` while maintaining exact scaffold alignment inside `.obs-hero-canvas`. Below `1120px` and `640px`, dual-chamber grids stack vertically, `.obs-nav-cta` collapses cleanly so primary CTAs never duplicate on mobile, and all mobile buttons/links enforce a `min-height: 44px` tap floor.

## Elevation & Depth

Surfaces remain **flat by default**, separated through luminance steps (`#07070A` -> `#0E1017` -> `#1A1F33`) and `1px` `#2B2F3D` structural hairlines rather than cast drop shadows. Depth inside the hero stage is created optically through `mix-blend-mode: screen` (orbital horizon glow ring) and `mix-blend-mode: lighten` (transparent radiographic silhouette plates) plus subtle radial dark backings (`rgba(7, 7, 10, 0.9)`) behind lower figure foot labels.

### Shadow Vocabulary
- **Primary Observatory CTA Glow**: `0 0 0 1px rgba(255, 62, 31, 0.24), 0 8px 24px rgba(0, 0, 0, 0.55)` resting; `0 0 18px rgba(255, 200, 87, 0.24), 0 0 0 1px rgba(255, 62, 31, 0.45)` on `:hover`.
- **Keyboard Focus Halo**: `outline: 2px solid #FFC857; outline-offset: 3px` (`4px` on `.sb-range`).

### Named Rules
**The Flat-By-Default Rule.** Regular cards, dossier panes, and selector strips never stack elevation shadows or border boxes inside parent cards; multi-column panels share a single `1px solid #2B2F3D` divider grid (`gap: 1px; background: var(--line)`).

## Shapes

- **Observatory Panels & Matrices**: `14px` outer radius (`--radius-panel`), housing edge-to-edge CSS grid dividers (`1px`) for pressure matrices, lineage mosaic rails, and habitat strips.
- **Action Capsules & Toolbar Filters**: `999px` pill radius (`--radius-pill`) across primary CTAs, nav action pills, deck view toggles, and Three.js material buttons.
- **Compact Telemetry & Inputs**: `8px` (`--radius-chip`) on quiz inputs, habitat tiles, and telemetry readout pills; `10px` on standard form/action buttons.
- **Thermal Slip Receipt**: Sharp unbordered `2px` radius (`--paper` `#F5F7FA`) representing physical printed media inside the dark Slide 1 frame.

## Components

### Buttons
- **Shape:** Full pill (`999px`) for primary/ghost navigation and modal actions; `8px–10px` radius for matrix/studio controls.
- **Primary (`.obs-btn-primary`):** Dark observatory capsule (`radial-gradient(circle at 82% 50%, rgba(255, 62, 31, 0.16), rgba(14, 18, 30, 0.94) 68%)`), `1px solid #FFC857`, `#E6F1FF` ink, `min-height: 44px`, `padding: 0.68rem 1.35rem`.
- **Hover / Focus:** Border shifts to `#ffe29a` with warm photon-gold halo and `translateY(-1px)`; keyboard `:focus-visible` shows `2px solid #FFC857`.
- **Ghost (`.obs-btn-ghost`):** Translucent `#0E1017` fill (`rgba(14, 16, 23, 0.72)`), `1px solid #2B2F3D` border, shifting to `1px solid #7BB3FF` on hover.

### Chips & Pressure Strips
- **Style:** Segmented grid bars (`gap: 1px; background: #2B2F3D; border-radius: 12px–14px`) holding equal buttons on void/surface fills, plus `<= 20px` custom stroke SVG icons (`stroke-width: 1.5`).
- **State:** Active pressure or lineage selection illuminates with `#FFC857` inset ring or bottom accent rule and `#FFC857` icon stroke; non-matching items gently dim (`opacity: 0.38`) when filtering.

### Cards / Containers
- **Corner Style:** `14px` outer container (`border: 1px solid #2B2F3D; background: #0E1017`). Never nest bordered rounded cards inside another bordered card; separate internal columns with single `1px solid #2B2F3D` rules (`quiz-lobby-grid`, `sb-dossier`, `atlas-ledger`).

### Inputs / Fields & Sliders
- **Style:** `.mono-input` on `#07070A` background with `1px solid #2B2F3D`, `8px` radius, `0.52rem 0.75rem` padding. Continuous range slider (`.sb-range`) uses Approach Blue -> Photon Gold -> Recession Ember track gradient with explicit `:focus-visible` outline.

### Navigation
- Single sticky/top row (`62px` on desktop) aligned to `--wrap-gutter`, official circular YTÜ 1911 crest (`32px`), inline links (`Araştırma`, `Sunum (18)`, `Uzay İnsanları`, `Rapor`, `Quiz`) marked by `#FFC857` `1.5px` bottom underline on `aria-current="page"`, and one pill CTA (hidden below `640px` to prevent duplicate above-the-fold buttons).

### Dual-Chamber Telemetry Console & 3D Stages
- Left chamber displays `Exo 2` display hero, live active-specimen card with a single-line smooth Bézier HTML `<canvas>` Doppler curve (Approach Blue -> Gold -> Ember), interactive gravity readout pills (`>= 44px` on mobile), and 5 environmental pressure toggles; right chamber layers the split-Doppler orbital horizon backdrop with 4 height-calibrated radiographic plates and a radial-backed foot scale.

## Do's and Don'ts

### Do:
- **Do** align every major section gutter to `--wrap-gutter` (`clamp(1rem, 2.4vw, 2.5rem)`) and pair tabular `Chivo Mono` numbers (`font-variant-numeric: tabular-nums`) cleanly with units.
- **Do** frame photographic and portrait panels (`images/spaceborne/*.png`) edge-to-edge inside border-divided grids with zero prose captions underneath them.
- **Do** distinguish theoretical Speculative Design research (`#/slides`, APA 7 PDF) clearly from the applied exo-anthropology studio project (`#/spaceborne`) and optional live quiz (`#/quiz`).
- **Do** ensure keyboard `:focus-visible` rings (`#FFC857`), `prefers-reduced-motion` pauses on 3D stages, and `>= 44px` touch targets below `640px`.

### Don't:
- **Don't** introduce violet, purple, or magenta tones, gradient display headlines, eyebrow/kicker labels above `h1`–`h3`, or arbitrary section numbers (`01 //`, `02 //`).
- **Don't** nest rounded bordered cards inside `.slide-frame` or `.quiz-shell` (keep diegetic `.receipt-paper` as a sharp unbordered `2px` slip and flatten columns with `1px` dividers).
- **Don't** stretch or squash silhouette aspect ratios, leave unreferenced raster assets, or invert metric sparkline coordinates relative to numeric labels.

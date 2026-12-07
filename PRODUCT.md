# Product
<!-- impeccable:product-schema 1 -->

## Platform
web

## Stack
Vue 3 + TypeScript + Vite + Three.js (`studio/`), statically deployed to GitHub Pages (`slyim/spekulatif-tasarim` root `index.html`, `assets/`, and optional `images/`). Primary language: Turkish (`tr`).

## Users
Yıldız Teknik Üniversitesi (YTÜ) Sanat ve Tasarım Fakültesi, İletişim ve Tasarımı Bölümü students and course instructor (Arş. Gör. Dr. Fatih KILAVUZ); presenter Lila Aydın (`2308A025`), ILT_3811 Tasarım Teorisi (2026 Güz, Hafta 12 — *Eleştirel ve Alternatif Tasarım*).

## Product Purpose
A dual-track Turkish academic and speculative design studio portal combining rigorous course research with an original speculative exo-anthropology design project:

1. **Araştırma (Research Track):** Publication-grade Turkish theoretical report (`sources/arastirma-raporu-tr.md` and APA 7 PDF `downloads/Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf`) and 18-slide interactive 3D presentation (25-minute classroom flow: 16 core + 2 optional reference slides) focused squarely on Speculative Design theory (Dunne & Raby's *Speculative Everything*, A/B Manifesto, PPPP vs. Voros, product semantics & the two-axis Semantic Gradient synthesis, Luigi Colani & Bio-Design, 12 curated cases across distinct lineages, and decolonial/feminist/crip/Black chronopolitical critiques).
2. **Proje (Speculative Design Project — replacing the old Character Hub):** **Uzay İnsanları — 1.000.000 Yıl İleride** (*Spaceborne Humans*), an interactive speculative exo-anthropology showcase following [`.impeccable/reference/spaceborne-humans-reference.png`](.impeccable/reference/spaceborne-humans-reference.png):
   - **5 Key Environmental Pressures in Space:** Microgravity (*Mikro yerçekimi*), Radiation (*Radyasyon*), Closed Environments (*Kapalı Çevreler*), Low Pathogen Exposure (*Düşük Patojen Maruziyeti*), Different Gravity (*Farklı Yerçekimi*).
   - **6 Specialized Spaceborne Human Lineages:** Orbital Human (Space stations / zero gravity), Lunar Human (Moon / 1/6 gravity), Martian Human (Mars / 3/8 gravity), Deep Space Human (Long-term spacecraft / multi-generational), Generation Ship Human (Multi-century voyages), Artificial Habitat Human (Rotating habitats / varied gravity).
   - **6 Distinctive Anatomical Studies:** Eyes, Skin, Bone Structure, Ear & Balance, Body Proportions, Hair.
   - **Body & Skeleton Anthropometric Comparisons:** Approximate scale comparison across Earth Human (today), Orbital (Zero G), Lunar (1/6 G), Martian (3/8 G), and Deep Space (multi-gen), paired with interactive 3D WebGL morphology/skeleton inspection.
   - **5 Life in Space Habitats:** Orbital Habitats, Lunar Cities, Martian Settlements, Generation Ships, Artificial Habitats — foregrounding speculative bio-adaptation and the social rules, artifacts, and care-labor tensions each environment normalizes.
3. **Optional Classroom Companions:** Live Multiplayer Classroom Quiz (`#/quiz`) and 20-question Blooket CSV (`downloads/Spekulatif_Tasarim_Blooket_TR.csv`) preserved cleanly as optional secondary classroom tools.

## Positioning
Unlike generic design slides or character dress-up sandboxes, this portal bridges primary-source-verified Speculative Design theory with an applied exo-anthropological design project (`Uzay İnsanları`), treating planetary physics and orbital habitats as material design constraints that reshape human anatomy, everyday rituals, and social norms.

## Operating Context
Static site served from `https://slyim.github.io/spekulatif-tasarim/` with no backend required. Used both live in a 25-minute seminar classroom presentation on a shared projector screen and browsed independently by students and faculty reviewers. Research sources live in `sources/` (`arastirma-raporu-tr.md`, `research-report.md`, `speculative-everything.pdf`), downloadable deliverables live in `downloads/`, and pre-rendered 3D GIFs live in `gifs/`.

## Capabilities and Constraints
- All routes use hash routing (`#/`, `#/slides`, `#/spaceborne` or `#/hub`, `#/quiz`) compatible with GitHub Pages static subpath hosting.
- Build and sync workflow: `studio/` builds with Vite (`npm run build:deploy`) and syncs `index.html`, `assets/`, and any generated `images/` to the repository root without duplicating large PDFs/fonts.
- Epistemic transparency is mandatory across research and slides: documented primary facts (`PDF p. = printed p. + 11` for `sources/speculative-everything.pdf`), author claims, critical counter-readings, original analytical syntheses, and studio design fictions remain clearly separated and attributed.
- Exact UmK assignments (Digitarians → Digicars, Bioliberals → Biocars, Anarcho-Evolutionists → Very Large Bikes, Communo-Nuclearists → 3-km thorium Train) and PPPP vs. Voros boundaries must never be blurred.
- The research report and slide deck remain centered on Speculative Design theory; the *Spaceborne Humans* experience is explicitly framed as the applied studio project companion.

## Evidence on Hand
- `sources/speculative-everything.pdf` (Dunne & Raby, 2013, 235 PDF pages; primary verification anchor).
- `sources/arastirma-raporu-tr.md` and `sources/research-report.md` (verified course research reports).
- `.impeccable/reference/spaceborne-humans-reference.png` (binding structural & thematic brief for the Planetary/Spaceborne Humans project).
- `downloads/Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf` and `downloads/Spekulatif_Tasarim_Blooket_TR.csv`.
- `fonts/` (`MuseoModerno.ttf`, `Manrope.ttf`, `ChivoMono.ttf`, `Oxanium.ttf`) and `gifs/` (4 turntable GIFs).

## Product Principles
1. **Theory and Speculation in Separate Lanes:** Keep academic Speculative Design research strictly source-verified while letting the *Spaceborne Humans* project operate openly as speculative fiction anchored in biological and physical reasoning.
2. **Every Trait Implies a Social Rule:** Environmental pressures and anatomical shifts in the project are never decorative sci-fi lore alone; they link back to everyday life, habitat constraints, and who adapts or maintains the system.
3. **Publication-Grade Turkish:** Natural, idiomatic Turkish academic and curatorial prose across UI, presentation, and reports without literal English calques.
4. **Static-First Resilience:** Zero runtime dependency on external databases or APIs; reliable offline/projector playback with text/table fallbacks and live WebGL specimens.

## Accessibility & Inclusion
- Target WCAG 2.2 AA contrast and keyboard-first navigation (`Tab`, arrow keys on slides, visible focus states).
- Respect `prefers-reduced-motion` and provide explicit pause/motion controls for WebGL turntables and animations.
- Provide text/table alternatives for interactive 3D specimens and charts.
- Avoid timed lockouts, scored grading of speculative answers, disability simulation, or forced identity capture.

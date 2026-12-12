# Product
<!-- impeccable:product-schema 1 -->

## Platform
web

## Stack
Vue 3 + TypeScript + Vite + Three.js (`studio/`), statically deployed to GitHub Pages (`slyim/spekulatif-tasarim` root `index.html`, `assets/`, and optional `images/`). Primary language: Turkish (`tr`).

## Users
Yıldız Teknik Üniversitesi (YTÜ) Sanat ve Tasarım Fakültesi, İletişim ve Tasarımı Bölümü students and course instructor (Arş. Gör. Dr. Fatih KILAVUZ); student `2308A025`, ILT_3811 Tasarım Teorisi (2026 Güz, Hafta 12 — *Eleştirel ve Alternatif Tasarım*).

## Product Purpose
The Turkish seminar explores how everyday objects make possible worlds tangible.

1. The 11-slide presentation opens with a fictional journey receipt. The 18-slide archive and the Turkish report provide the longer research trail. Project photographs retain their original colors against a white page with black type.
2. The student’s separate speculative design project, Dune, lives under Projem. It uses the ornithopter and stillsuit to explore access to travel. Keep both cases outside the seminar, archive, and course report.
3. **Optional Classroom Companions:** Live Multiplayer Classroom Quiz (`#/quiz`) and 20-question Blooket CSV (`downloads/Spekulatif_Tasarim_Blooket_TR.csv`) preserved cleanly as optional secondary classroom tools.

## Positioning
Students compare the consequences of changing one rule while holding the situation constant. The seminar returns to a fictional journey receipt after students experiment with transport and food scenarios.

## Operating Context
Static site served from `https://slyim.github.io/spekulatif-tasarim/` with no backend required. Used both live in a 25-minute seminar classroom presentation on a shared projector screen and browsed independently by students and faculty reviewers. Research sources live in `sources/` (`arastirma-raporu-tr.md`, `research-report.md`, `speculative-everything.pdf`), downloadable deliverables live in `downloads/`, and pre-rendered 3D GIFs live in `gifs/`.

## Capabilities and Constraints
- All routes use hash routing (`#/`, `#/slides`, `#/ornitopter` (also available at legacy routes `#/spaceborne` and `#/hub`), `#/quiz`) compatible with GitHub Pages static subpath hosting.
- Build and sync workflow: `studio/` builds with Vite (`npm run build:deploy`) and syncs `index.html`, `assets/`, and any generated `images/` to the repository root without duplicating large PDFs/fonts.
- Epistemic transparency is mandatory across research and slides: documented primary facts (`PDF p. = printed p. + 11` for `sources/speculative-everything.pdf`), author claims, critical counter-readings, original analytical syntheses, and studio design fictions remain clearly separated and attributed.
- Exact UmK assignments (Digitarians → Digicars, Bioliberals → Biocars, Anarcho-Evolutionists → Very Large Bikes, Communo-Nuclearists → 3-km thorium Train) and PPPP vs. Voros boundaries must never be blurred.
- The 25-minute seminar includes a four-minute open discussion. The dedicated project is independent of this route.

## Evidence on Hand
- `sources/speculative-everything.pdf` (Dunne & Raby, 2013, 235 PDF pages; primary verification anchor).
- `sources/arastirma-raporu-tr.md` and `sources/research-report.md` (verified course research reports).
- `sources/ornitopter-tr.md` documents the film sources and teaching exercise. `downloads/Ornitopter.glb` is the open-wing model.
- `downloads/Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf` and `downloads/Spekulatif_Tasarim_Blooket_TR.csv`.
- `fonts/` (`MuseoModerno.ttf`, `Manrope.ttf`, `ChivoMono.ttf`, `Oxanium.ttf`) and `gifs/` (4 turntable GIFs).

## Product Principles
1. Link production claims to interviews and theoretical claims to the relevant pages of the book.
2. Let students change the order of arrival and the seat allocation rule independently. Keep the exercise usable without WebGL.
3. **Publication-Grade Turkish:** Natural, idiomatic Turkish academic and curatorial prose across UI, presentation, and reports without literal English calques.
4. **Static-First Resilience:** Zero runtime dependency on external databases or APIs; reliable offline/projector playback with text/table fallbacks and live WebGL specimens.

## Accessibility & Inclusion
- Target WCAG 2.2 AA contrast and keyboard-first navigation (`Tab`, arrow keys on slides, visible focus states).
- Respect `prefers-reduced-motion` and provide explicit pause/motion controls for WebGL turntables and animations.
- Provide text/table alternatives for interactive 3D specimens and charts.
- Avoid timed lockouts, scored grading of speculative answers, disability simulation, or forced identity capture.

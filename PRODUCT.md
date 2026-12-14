# Product
<!-- impeccable:product-schema 1 -->

## Platform
web

## Stack
Vue 3 + TypeScript + Vite + Three.js (`studio/`), statically deployed to Vercel (`https://spekulatif-tasarim.vercel.app`) and GitHub Pages (`https://slyim.github.io/spekulatif-tasarim/` via root `index.html`, `assets/`, and `images/`). Primary language: Turkish (`tr`).

## Users
Yıldız Teknik Üniversitesi (YTÜ) Sanat ve Tasarım Fakültesi, İletişim ve Tasarımı Bölümü students and course instructor (Arş. Gör. Dr. Fatih KILAVUZ); student `2308A025`, ILT_3811 Tasarım Teorisi (2026 Güz, Hafta 12 — *Eleştirel ve Alternatif Tasarım*).

## Product Purpose
The Turkish seminar explores how everyday objects make possible worlds tangible.

1. The **26-slide (25-minute) interactive seminar** (`#/slides`) explores Speculative Design and its intersection with Biodesign through an atmospheric dark-scrim observatory system (also unified across `#/ornitopter`, `#/quiz`, `#/slides?research=1`, `#/ruya`, `#/katil`, and `/sources/ortak-ruya.html`) calibrated for bright classroom projection—opening with a 3D double helix and dream-recording alarm clock, differentiating Advertising / Product / Speculative Design (*Tasarım sistemleri*), mapping Tharp & Tharp's (2019, p. 84) 15-approach Discursive Design umbrella, branching fullscreen *United Micro Kingdoms*, a mirrored bidirectional Past ← Present → Futures Cone grounded in fMRI decoding research, 8-scene *İstanbul 2050* (past & future), a comparison of industrial form and living systems, four interactive 3D models, fullscreen *Superflux Mitigation of Shock*, plural non-UK traditions, and consent/closing questions. The **18-slide archive** (`#/slides?research=1`), **Documentation & AI Prompt Log** (`#/belgeler`, 14 AI prompt entries + 26-slide map), and Turkish/English research reports provide the full verifiable trail. Authentic project photographs retain their original colors (`filter: none`).
2. The student’s separate Design Fiction project, **Dune / Ornitopter**, lives under **Projem** (`#/ornitopter`). It uses the ornithopter and stillsuit to explore access to travel. Keep both cases strictly outside the seminar, archive, and course report.
3. **Separate Classroom Companions:** Live Collective Dream Workshop (`#/ruya` / `#/katil`, Supabase `dream_room` RPC and server-side image generation on Vercel), Live Multiplayer Classroom Quiz (`#/quiz`, synced via Supabase `quiz_room` RPC on Vercel with local BroadcastChannel fallback on static/local hosts), and 20-question Blooket CSV (`downloads/Spekulatif_Tasarim_Blooket_TR.csv`) live on their own dedicated routes outside the timed seminar flow.

## Positioning
Students compare the consequences of changing one rule while holding an everyday object or situation constant—from a dream-recording bedside alarm clock and a Kadıköy ferry privacy receipt to transport, biodesign, and food-access scenarios.

## Operating Context
Static site served from `https://spekulatif-tasarim.vercel.app` and `https://slyim.github.io/spekulatif-tasarim/` with no required backend for presentation playback. Used both live in a 25-minute seminar classroom presentation on a shared projector screen and browsed independently by students and faculty reviewers. Research sources live in `sources/` (`arastirma-raporu-tr.md`, `research-report.md`, `speculative-everything.pdf`), downloadable deliverables live in `downloads/`, and pre-rendered 3D GIFs live in `gifs/`.

## Capabilities and Constraints
- Slide 14 compares the 1986 Pininfarina Ferrari Testarossa, Luigi Colani’s 1989 Testa d’Oro and Hamburg’s 2013 BIQ Algae House. The last photograph shifts the question from bodywork to who maintains the algae growing in the façade. Slide 15 introduces James Auger (SpeculativeEdu portrait) and Jimmy Loizeau (Goldsmiths portrait).
- Students can switch between 3D and source photographs for *Flypaper Robotic Clock* (16) and *Audio Tooth Implant* (19). Stopping the cooling fan (`Fan3D`, 18) reveals the cost of maintenance. The interactive plant (`Plantoid3D`, 21) and generated backdrop `bg-growth.webp` illustrate *Growth Assembly* and prompt a question about seed patents.
- The landing video (`images/hero-reel.mp4`) crossfades between scenes. To prevent images appearing late during transitions, `preloadImages.ts` prioritizes the current and next two slides, then decodes the rest in idle batches of up to three.
- Sound starts off. Once enabled, `soundscape.ts` synthesizes Web Audio cues. To substitute licensed Epidemic Sound clips, put them in `audio/` and map cue names to local paths under `cues` in `audio/manifest.json`. The supplied map is empty.
- Option 3 in `studio/api/dream.mjs` uses [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) with [FLUX](https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/) (`@cf/black-forest-labs/flux-1-schnell`) when Cloudflare credentials are configured. [Gemini Flash](https://ai.google.dev/gemini-api/docs/pricing) can translate approved Turkish words into an English prompt. Both steps can use free quotas. If translation is unavailable, FLUX receives the original words in a template.
- All routes use hash routing (`#/`, `#/slides`, `#/slides?research=1`, `#/belgeler`, `#/ornitopter` / `#/spaceborne` / `#/hub`, `#/ruya`, `#/quiz`) compatible with both Vercel and GitHub Pages static subpath hosting.
- Build and sync workflow: `studio/` builds with Vite (`npm run build:deploy`) and syncs `index.html`, `assets/`, and any generated `images/` to the repository root without duplicating large PDFs/fonts.
- Epistemic transparency is mandatory across research and slides: documented primary facts (`PDF p. = printed p. + 11` for `sources/speculative-everything.pdf`), author claims, critical counter-readings, original analytical syntheses, and studio design fictions remain clearly separated and attributed.
- Exact UmK assignments (Digitarians → Digicars, Bioliberals → Biocars, Anarcho-Evolutionists → Very Large Bikes, Communo-Nuclearists → 3-km thorium Train) and PPPP vs. Voros boundaries must never be blurred.
- The 25-minute seminar reserves `20:30–24:00` (~3.5–4 min) for the live dream activity and optional post-session Blooket link (`20` questions derived from the 26 slides). The dedicated project is independent of this route.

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
4. **Static-First Resilience:** Seminar playback requires no external databases or APIs and supports reliable offline/projector playback with text/table fallbacks and live WebGL specimens.

## Accessibility & Inclusion
- Target WCAG 2.2 AA contrast and keyboard-first navigation (`Tab`, arrow keys on slides, visible focus states).
- Respect `prefers-reduced-motion` and provide explicit pause/motion controls for WebGL turntables and animations.
- Provide text/table alternatives for interactive 3D specimens and charts.
- Avoid timed lockouts, scored grading of speculative answers, disability simulation, or forced identity capture.

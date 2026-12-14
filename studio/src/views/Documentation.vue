<script setup lang="ts">
import { COURSE_META } from '../data/slidesData'

const emit = defineEmits<{ navigate: [path: string] }>()

interface AiPromptRecord {
  file: string
  src: string
  where: string
  model: string
  prompt: string
}

const aiPrompts: AiPromptRecord[] = [
  {
    file: 'bg-cover.webp',
    src: './images/slides/bg-cover.webp',
    where: 'Ana sayfa kahraman sahnesi · Slayt 1 (Kapak) · Slayt 25 (Kapanış)',
    model: 'Nano Banana (Gemini Image)',
    prompt: 'Minimalist dark concrete bedside table at quiet pre-dawn blue hour overlooking misty Istanbul Bosphorus water in the soft distance. On the right third rests a sleek matte brushed-aluminum digital bedside alarm clock silhouette emitting a subtle warm amber glow. Deep slate-blue and obsidian shadows on the left two-thirds so white display typography will read crisply over it. Shot on 35mm documentary film, natural low-key lighting, calm museum-exhibition aesthetic. Strictly NO text, NO numbers, NO letters, NO purple or violet hues.',
  },
  {
    file: 'bg-alarm.webp',
    src: './images/slides/bg-alarm.webp',
    where: 'Slayt 2 (İki çalar saat) · Slayt 23 (Rüyamı kim izleyebilir?)',
    model: 'Nano Banana (Gemini Image)',
    prompt: 'Quiet minimalist bedroom interior at first dawn light looking through a tall window over hazy dark teal-slate Istanbul rooftops and distant water. Soft pale-gold morning mist meets deep charcoal architectural walls and dark linen bedding. Calm, restrained low-key contrast designed as a fullscreen presentation backdrop. Shot on medium-format film. Strictly NO text, NO clocks with legible numbers, NO purple or violet hues.',
  },
  {
    file: 'bg-definition.webp',
    src: './images/slides/bg-definition.webp',
    where: 'Slayt 3 (Spekülatif tasarım nedir?) · Slayt 14 (James Auger & Jimmy Loizeau)',
    model: 'Nano Banana (Gemini Image)',
    prompt: 'Overhead angled photograph of an industrial designer’s dark charcoal slate workbench illuminated by soft warm tungsten studio light from the right. Everyday speculative prototype objects rest on the right half: a frosted glass prism, a matte ceramic cylinder, brushed brass calipers, and translucent acrylic sheets. Deep calm dark negative space on the left for text overlay. Documentary museum photography style. Strictly NO text, NO labels, NO purple or violet hues.',
  },
  {
    file: 'bg-ab.webp',
    src: './images/slides/bg-ab.webp',
    where: 'Slayt 4 (A’dan B’ye) · Slayt 19 (İnandırmak mı, kandırmak mı?)',
    model: 'Nano Banana (Gemini Image)',
    prompt: 'Minimalist contemporary art museum corridor seen symmetrically, dividing cool overcast ice-blue architectural daylight on the left side from warm amber-gold directional sunlight on the right side across dark matte concrete and blackened steel walls. Clean architectural geometry, deep dark shadows for high-contrast white text legibility. Strictly NO text, NO people, NO purple or violet hues.',
  },
  {
    file: 'bg-umbrella.webp',
    src: './images/slides/bg-umbrella.webp',
    where: 'Slayt 5 (Söylemsel Tasarım Şemsiyesi) · Slayt 22 (Başka gelenekler)',
    model: 'Nano Banana (Gemini Image)',
    prompt: 'Moody quiet dark exhibition gallery hall photographed from a slightly elevated wide angle, with soft architectural shafts of warm white museum spotlight falling gently onto matte charcoal concrete walls and dark oak archival tables in the shadows. Very subtle, restrained texture and generous dark atmospheric space so a white typographic diagram overlaid on top stays effortlessly legible. Strictly NO text, NO signage, NO purple or violet hues.',
  },
  {
    file: 'bg-histories.webp',
    src: './images/slides/bg-histories.webp',
    where: 'Slayt 6 (Beş kesişen damar)',
    model: 'Nano Banana (Gemini Image)',
    prompt: 'Minimalist brutalist architectural courtyard at dusk with five thin reflecting water channels etched into dark basalt stone, gently catching cool twilight cyan-blue sky reflections and converging in subtle perspective toward a warm amber architectural doorway in the distance. Timeless 1970s Italian radical architecture mood. Strictly NO text, NO purple or violet hues.',
  },
  {
    file: 'istanbul/mumkun.webp',
    src: './images/istanbul/mumkun.webp',
    where: 'Slayt 11 (Gelecekler Konisi) · Slayt 12 (İstanbul 2050 — Mümkün) · Slayt 2 (Rüya ekranı)',
    model: 'Gemini Image (İstanbul 2050 serisi)',
    prompt: 'Kız Kulesi ve Üsküdar kıyısı çevresinde köprülerle birbirine bağlanan yüzen mahalleler — İstanbul 2050 “Mümkün (Possible)” senaryosu (gerçek İstanbul fotoğrafı olan bugun.webp referansından türetilen kurgusal gelecek sahnesi).',
  },
  {
    file: 'istanbul/makul.webp',
    src: './images/istanbul/makul.webp',
    where: 'Slayt 7 (Algısal köprü) · Slayt 12 (İstanbul 2050 — Makul) · Slayt 2 (Rüya ekranı)',
    model: 'Gemini Image (İstanbul 2050 serisi)',
    prompt: 'İklim krizi nedeniyle günlük yaşamın geceye taşındığı, gece vapurları ve sıcak kıyı pazarlarıyla aydınlanan 2050 İstanbul Boğazı — “Makul (Plausible)” senaryosu.',
  },
  {
    file: 'istanbul/muhtemel.webp',
    src: './images/istanbul/muhtemel.webp',
    where: 'Slayt 12 (İstanbul 2050 — Muhtemel) · Slayt 20 (Kurumsal vizyon)',
    model: 'Gemini Image (İstanbul 2050 serisi)',
    prompt: 'Gün batımında iki kıyıyı da kaplayan çok katlı otoyollar ve yoğun trafik altında İstanbul Boğazı — “Muhtemel (Probable)” senaryosu.',
  },
  {
    file: 'istanbul/tercih.webp',
    src: './images/istanbul/tercih.webp',
    where: 'Slayt 12 (İstanbul 2050 — Tercih edilen) · Slayt 24 (Rüya atölyesi) · Slayt 2 (Rüya ekranı)',
    model: 'Gemini Image (İstanbul 2050 serisi)',
    prompt: 'Ağaçların arasından geçen kıyı tramvayı, halka açık sahil bahçeleri ve yürüyüş yollarıyla yeşil İstanbul kıyısı — “Tercih edilen (Preferable)” senaryosu.',
  },
]

const provenanceRows = [
  ['Özgün belge fotoğrafları (değiştirilmeden)', 'United Micro Kingdoms (digicars.png, biocar.png, bike.png, train.png) · Superflux Mitigation of Shock (kitchen.jpg, lounge.jpg, newspaper.jpg) · Auger–Loizeau (clock.png, tooth.png) · Luigi Colani Ferrari Testa d’Oro (colani-car.webp — Fotoğraf: Ian Leech, 2014, Wikimedia Commons, CC BY-SA 2.0) · İstanbul Bugün (Julien Goettelmann, Unsplash, 27 Aralık 2025) · Dune referans görseli (yalnızca #/ornitopter)'],
  ['Etkileşimli 3B yeniden kurulumlar ve ana sayfa videosu', 'Flypaper Robotic Clock (Slayt 15) ve Audio Tooth Implant (Slayt 18) özgün fotoğraflardan esinlenen etkileşimli 3B inceleme modelleridir; her ikisinde de özgün fotoğrafa tek tıkla dönülebilir. Ana sayfadaki 15 saniyelik döngülü arka plan videosu (images/hero-reel.mp4) mevcut atmosferik karelerden FFmpeg ile derlenmiştir; duraklatılabilir ve hareket azaltma tercihinde durağan kapak görseline döner.'],
  ['Ders içi kurgu nesneleri ve analiz sentezleri', 'Kadıköy vapuru yolculuk fişi (Digicar P5 tarifesinden esinlenen ders kurgusu), nörobilim fMRI çözümleme çalışmalarıyla (Horikawa vd., 2013; Takagi & Nishimoto, 2023) “Mümkün” alanına yerleştirilen rüya kaydeden çalar saat arayüzü, Z0–Z3 Anlamsal Gradyan modeli ve 15 yaklaşımlı çalar saat örnekleri özgün eğitim materyalleridir.'],
  ['Canlı sınıf etkinliği ve veri/rıza sınırı', 'Ortak Rüya Atölyesi (#/ruya) ve Canlı Quiz (#/quiz) seminerden ayrı sayfalarda çalışır. Öğrencilere kelimelerin ekranda gösterileceği ve görsel üretim aracına iletileceği önceden bildirilir; kişisel veri toplanmaz.'],
]

const slideMap = [
  ['01', '00:00–00:30', 'Spekülatif Tasarım (Kapak)', 'Nano Banana arka plan + dönen 3B çift sarmal · “Ya … olsaydı?” × Biyo-tasarım'],
  ['02', '00:30–01:30', 'İki çalar saat', 'Etkileşimli saat karşılaştırması · bg-alarm.webp'],
  ['03', '01:30–02:30', 'Spekülatif tasarım nedir?', 'Varsayım → Nesne → Sonuç · Dunne & Raby (2013), s. 2–3'],
  ['04', '02:30–03:30', 'Sorun çözmekten soru sormaya', 'A/B listesi · Dunne & Raby (2013), s. vi–vii, 44'],
  ['05', '03:30–04:30', 'Spekülatif tasarım nerede?', 'Tharp & Tharp (2019), s. 84 · 15 etkileşimli yaklaşım'],
  ['06', '04:30–05:15', 'Tek bir köken değil, beş damar', '5 kesişen damar SVG · Beyond Speculative Design (2021)'],
  ['07', '05:15–06:15', 'Ne fazla normal, ne fazla tuhaf', 'Algısal köprü eğrisi (Z0–Z3) · Dunne & Raby s. 43 · Auger 2012'],
  ['08', '06:15–07:15', 'Mahremiyet için ödeme yapar mıydınız?', 'Kadıköy vapur fişi etkileşimi · P5 tarife uyarlaması'],
  ['09', '07:15–08:15', 'Bir fiş, dört bakış açısı', 'Canlı vurgulanan fiş + 4 mercek · D&R, Tharp, Bleecker'],
  ['10', '08:15–09:45', 'United Micro Kingdoms', 'Tam ekran dallanma şeması + 4 özgün fotoğraf · s. 173–187'],
  ['11', '09:45–10:30', 'Gelecekler Konisi nedir?', 'PPPP Gelecekler Konisi + fMRI rüya çözümleme sınırı (Horikawa vd. 2013; Takagi & Nishimoto 2023)'],
  ['12', '10:30–11:45', 'İstanbul 2050', 'Tam ekran 5 İstanbul senaryosu · Unsplash + Gemini'],
  ['13', '11:45–12:30', 'Spekülatif tasarım ve biyo-tasarım', 'Luigi Colani Ferrari Testa d’Oro (CC BY-SA 2.0) · Satan biyomorfizm (Dunne 1997 s. 30) vs. Canlı döngü'],
  ['14', '12:30–13:15', 'James Auger ve Jimmy Loizeau', 'RCA Londra · Kemik iletimi · Time (2002) · Algısal köprü'],
  ['15', '13:15–14:15', 'Flypaper Robotic Clock', 'Tam ekran 3B kamera turu + özgün fotoğraf · s. 50'],
  ['16', '14:15–15:00', 'Bu evde ne değişmiş?', 'Tam ekran Superflux (Salon / Gazete / Mutfak)'],
  ['17', '15:00–15:45', 'Fan bozulursa ne olur?', 'Sonuç zinciri SVG · Arıza → Bakım → Gelir'],
  ['18', '15:45–16:45', 'Audio Tooth Implant', 'Tam ekran 3B kamera turu + özgün fotoğraf + MIBEC kurgusu'],
  ['19', '16:45–17:15', 'İnandırmak mı, kandırmak mı?', 'Aldatmaca vs. Gönüllü kurgu + üretim hattı maket karşı sorusu · D&R s. 90–96 · Blythe vd. 2016'],
  ['20', '17:15–18:00', 'Ya ürünler bitkilerin içinde yetişseydi?', 'Growth Assembly (Ginsberg & Pohflepp, 2009) · Biyo-tasarım · s. 112–113'],
  ['21', '18:00–18:45', 'Kimin bugünü, kimin gelecek şoku?', 'Republic of Salivation vs. Prado & Oliveira (2015)'],
  ['22', '18:45–19:30', 'Başka gelenekler, başka sorular', 'IP//AI · Remote Access · Time Zone Protocols (üçlü panel)'],
  ['23', '19:30–20:15', 'Rüyamı kim izleyebilir?', 'Kurgusal paylaşım kartı + rıza sorusu'],
  ['24', '20:15–24:00', 'Bu rüya kimin?', 'Rıza notu + ayrı sayfa (#/ruya) ortak rüya atölyesi'],
  ['25', '24:00–25:00', 'Saat yarın satışa çıksa…', 'Kapanış oylaması + “Ya … olsaydı?” dönüşü'],
]
</script>

<template>
  <main class="docs-page">
    <header class="docs-hero">
      <div class="docs-wrap">
        <h1>Belgeler ve Üretim Kaydı</h1>
        <p class="lead">Bu sayfa projedeki tüm yapay zekâ görsel istemlerini (prompt), özgün proje fotoğrafları ile kurgusal eğitim materyalleri arasındaki epistemik sınırı, 25 sayfalık seminer planını ve ders kaynaklarını şeffaf biçimde belgeler.</p>
        <div class="docs-actions">
          <a class="cta-mint" href="#/slides" @click.prevent="emit('navigate', '/slides')">25 Sayfalık Sunumu Aç →</a>
          <a class="cta-ghost" href="./downloads/Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf">APA 7 Araştırma Raporu (PDF)</a>
          <a class="cta-ghost" href="./sources/arastirma-raporu-tr.md">Rapor Metni (Markdown)</a>
        </div>
      </div>
    </header>

    <section class="docs-section">
      <div class="docs-wrap">
        <h2>Epistemik Şeffaflık ve Kapsam Sınırları</h2>
        <div class="prov-grid">
          <div v-for="[head, body] in provenanceRows" :key="head" class="prov-item">
            <h3>{{ head }}</h3>
            <p>{{ body }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="docs-section">
      <div class="docs-wrap">
        <h2>Yapay Zekâ Görsel Üretimi ve İstem (Prompt) Kaydı</h2>
        <p class="sub">Özgün sanat/tasarım eserlerinin fotoğrafları hiçbir zaman yapay zekâyla değiştirilmemiştir. Aşağıdaki 10 görsel yalnızca kurgusal gelecek sahneleri ve atmosferik sunum arka planları için üretilmiştir.</p>
        <div class="prompt-list">
          <article v-for="item in aiPrompts" :key="item.file" class="prompt-row">
            <figure>
              <img :src="item.src" :alt="item.file + ' önizleme'" loading="lazy" />
              <figcaption>{{ item.file }} · {{ item.model }}</figcaption>
            </figure>
            <div class="prompt-body">
              <h3>{{ item.where }}</h3>
              <pre><code>{{ item.prompt }}</code></pre>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="docs-section">
      <div class="docs-wrap">
        <h2>25 Sayfalık Seminer Haritası (25 Dakika)</h2>
        <p class="sub">Yerel <code>speculative-everything.pdf</code> kopyasında sayfa eşleşmesi: <code>PDF sayfa = basılı sayfa + 11</code>.</p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>#</th><th>Süre</th><th>Başlık</th><th>Görsel ve Kaynak Notu</th></tr>
            </thead>
            <tbody>
              <tr v-for="[num, time, title, detail] in slideMap" :key="num">
                <td><a :href="'#/slides?step=' + Number(num)" @click.prevent="emit('navigate', '/slides?step=' + Number(num))">{{ num }}</a></td>
                <td class="mono">{{ time }}</td>
                <td><strong>{{ title }}</strong></td>
                <td>{{ detail }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="docs-section">
      <div class="docs-wrap">
        <h2>Ayrı Sayfalar ve İndirilebilir Dosyalar</h2>
        <div class="file-links">
          <a href="#/ornitopter" @click.prevent="emit('navigate', '/ornitopter')">Tasarım Kurgusu: Dune / Ornitopter (Ayrı proje)</a>
          <a href="#/ruya" @click.prevent="emit('navigate', '/ruya')">Canlı Rüya Atölyesi (Ayrı sınıf etkinliği sayfası)</a>
          <a href="#/quiz" @click.prevent="emit('navigate', '/quiz')">Canlı Sınıf Quizi (Ayrı oyun sayfası)</a>
          <a href="#/slides?research=1" @click.prevent="emit('navigate', '/slides?research=1')">Araştırma Arşivi (18 slayt)</a>
          <a href="./downloads/Spekulatif_Tasarim_Blooket_TR.csv" download>Blooket Soru Seti (20 soru · CSV)</a>
          <a href="./sources/speculative-everything.pdf">Dunne &amp; Raby — Speculative Everything (Yerel PDF)</a>
          <a href="./sources/research-report.md">English Research Report (Markdown)</a>
        </div>
      </div>
    </section>

    <footer class="docs-foot">
      <div class="docs-wrap">
        {{ COURSE_META.institution }} · {{ COURSE_META.course }} · {{ COURSE_META.term }} · {{ COURSE_META.instructor }} · {{ COURSE_META.studentNo }}
      </div>
    </footer>
  </main>
</template>

<style scoped>
.docs-page {
  background: #0b0f16;
  color: #e6f0fa;
  min-height: calc(100vh - 62px);
}
.docs-wrap {
  width: min(100%, 1376px);
  margin-inline: auto;
  padding-inline: var(--wrap-gutter);
}
.docs-hero {
  padding-block: clamp(3rem, 7vh, 5.5rem) clamp(2.5rem, 5vh, 4rem);
  border-bottom: 1px solid rgb(255 255 255 / 14%);
  background: linear-gradient(180deg, #101722 0%, #0b0f16 100%);
}
.docs-hero h1 {
  color: #fff;
  font-size: clamp(2.2rem, 4.6vw, 4.2rem);
  margin: 0 0 1rem;
}
.lead {
  max-width: 66ch;
  font-size: clamp(1rem, 1.35vw, 1.24rem);
  color: #d2e0ef;
  margin: 0 0 1.8rem;
}
.docs-actions { display: flex; flex-wrap: wrap; gap: .8rem; }
.cta-mint, .cta-ghost {
  display: inline-flex; align-items: center; min-height: 44px;
  padding: .68rem 1.25rem; text-decoration: none; font: 600 .92rem var(--font-mono);
}
.cta-mint { background: #80efbe; color: #081117; }
.cta-mint:hover { background: #a8f7d3; }
.cta-ghost { border: 1px solid rgb(255 255 255 / 32%); color: #fff; }
.cta-ghost:hover { background: rgb(255 255 255 / 10%); }

.docs-section {
  padding-block: clamp(2.4rem, 5vh, 4rem);
  border-bottom: 1px solid rgb(255 255 255 / 12%);
}
h2 {
  color: #fff;
  font-size: clamp(1.5rem, 2.6vw, 2.3rem);
  margin: 0 0 .9rem;
}
.sub { color: #b8c9dc; margin: 0 0 1.8rem; max-width: 70ch; }
.sub code { color: #81e1fa; }

.prov-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem 2.4rem;
}
.prov-item { border-top: 1px solid rgb(255 255 255 / 20%); padding-top: 1rem; }
.prov-item h3 { color: #80efbe; font-size: 1.05rem; margin: 0 0 .5rem; font-weight: 600; }
.prov-item p { margin: 0; color: #d5e2f0; font-size: .95rem; line-height: 1.58; }

.prompt-list { display: grid; gap: 1.8rem; }
.prompt-row {
  display: grid; grid-template-columns: minmax(220px, 340px) minmax(0, 1fr); gap: 1.6rem;
  border-top: 1px solid rgb(255 255 255 / 16%); padding-top: 1.5rem; align-items: start;
}
.prompt-row figure { margin: 0; }
.prompt-row img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; display: block; border: 1px solid rgb(255 255 255 / 18%); }
.prompt-row figcaption { margin-top: .5rem; font: 400 .78rem var(--font-mono); color: #81e1fa; }
.prompt-body h3 { margin: 0 0 .65rem; font-size: 1rem; color: #fff; font-weight: 600; }
.prompt-body pre {
  margin: 0; padding: .95rem 1.1rem; background: #111824; border: 1px solid rgb(255 255 255 / 14%);
  white-space: pre-wrap; word-break: break-word; font: 400 .84rem/1.55 var(--font-mono); color: #dce8f5;
}

.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: .92rem; }
th, td { text-align: left; padding: .7rem .75rem; border-bottom: 1px solid rgb(255 255 255 / 12%); vertical-align: top; }
th { font: 600 .8rem var(--font-mono); text-transform: uppercase; letter-spacing: .06em; color: #81e1fa; border-bottom-color: rgb(255 255 255 / 30%); }
td.mono { font-family: var(--font-mono); white-space: nowrap; color: #9ec5e6; }
td a { color: #80efbe; font-family: var(--font-mono); font-weight: 700; text-decoration: none; }
td a:hover { text-decoration: underline; }
td strong { color: #fff; }

.file-links { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: .8rem; }
.file-links a {
  display: flex; align-items: center; min-height: 48px; padding: .75rem 1rem;
  border: 1px solid rgb(255 255 255 / 20%); color: #fff; text-decoration: none; font-size: .92rem;
  background: rgb(255 255 255 / 3%);
}
.file-links a:hover { border-color: #80efbe; background: rgb(128 239 190 / 10%); }

.docs-foot { padding-block: 2rem; font: 400 .82rem var(--font-mono); color: #8fa3b8; }

@media (max-width: 800px) {
  .prov-grid, .prompt-row { grid-template-columns: 1fr; }
}
</style>

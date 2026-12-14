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
    where: 'Ana sayfa kahraman sahnesi · Slayt 1 (Spekülatif Tasarım) · Slayt 26 (Son Kritik Soru)',
    model: 'Nano Banana (Gemini Image)',
    prompt: 'Minimalist dark concrete bedside table at quiet pre-dawn blue hour overlooking misty Istanbul Bosphorus water in the soft distance. On the right third rests a sleek matte brushed-aluminum digital bedside alarm clock silhouette emitting a subtle warm amber glow. Deep slate-blue and obsidian shadows on the left two-thirds so white display typography will read crisply over it. Shot on 35mm documentary film, natural low-key lighting, calm museum-exhibition aesthetic. Strictly NO text, NO numbers, NO letters, NO purple or violet hues.',
  },
  {
    file: 'bg-alarm.webp',
    src: './images/slides/bg-alarm.webp',
    where: 'Slayt 2 (İki Çalar Saat) · Slayt 24 (Rüya Paylaşım Kartı)',
    model: 'Nano Banana (Gemini Image)',
    prompt: 'Quiet minimalist bedroom interior at first dawn light looking through a tall window over hazy dark teal-slate Istanbul rooftops and distant water. Soft pale-gold morning mist meets deep charcoal architectural walls and dark linen bedding. Calm, restrained low-key contrast designed as a fullscreen presentation backdrop. Shot on medium-format film. Strictly NO text, NO clocks with legible numbers, NO purple or violet hues.',
  },
  {
    file: 'bg-definition.webp',
    src: './images/slides/bg-definition.webp',
    where: 'Slayt 3 (Spekülatif Tasarım) · Slayt 15 (James Auger ve Jimmy Loizeau)',
    model: 'Nano Banana (Gemini Image)',
    prompt: 'Overhead angled photograph of an industrial designer’s dark charcoal slate workbench illuminated by soft warm tungsten studio light from the right. Everyday speculative prototype objects rest on the right half: a frosted glass prism, a matte ceramic cylinder, brushed brass calipers, and translucent acrylic sheets. Deep calm dark negative space on the left for text overlay. Documentary museum photography style. Strictly NO text, NO labels, NO purple or violet hues.',
  },
  {
    file: 'bg-ab.webp',
    src: './images/slides/bg-ab.webp',
    where: 'Slayt 4 (Sorun Çözmekten Soru Sormaya) · Slayt 5 (Tasarım Sistemleri) · Slayt 20 (Maket, Gerçeklik ve Aldatmaca)',
    model: 'Nano Banana (Gemini Image)',
    prompt: 'Minimalist contemporary art museum corridor seen symmetrically, dividing cool overcast ice-blue architectural daylight on the left side from warm amber-gold directional sunlight on the right side across dark matte concrete and blackened steel walls. Clean architectural geometry, deep dark shadows for high-contrast white text legibility. Strictly NO text, NO people, NO purple or violet hues.',
  },
  {
    file: 'bg-umbrella.webp',
    src: './images/slides/bg-umbrella.webp',
    where: 'Slayt 6 (Söylemsel Tasarım Haritası) · Slayt 23 (Başka Gelenekler, Başka Sorular)',
    model: 'Nano Banana (Gemini Image)',
    prompt: 'Moody quiet dark exhibition gallery hall photographed from a slightly elevated wide angle, with soft architectural shafts of warm white museum spotlight falling gently onto matte charcoal concrete walls and dark oak archival tables in the shadows. Very subtle, restrained texture and generous dark atmospheric space so a white typographic diagram overlaid on top stays effortlessly legible. Strictly NO text, NO signage, NO purple or violet hues.',
  },
  {
    file: 'bg-histories.webp',
    src: './images/slides/bg-histories.webp',
    where: 'Slayt 7 (Tek Bir Köken Değil, Beş Damar)',
    model: 'Nano Banana (Gemini Image)',
    prompt: 'Minimalist brutalist architectural courtyard at dusk with five thin reflecting water channels etched into dark basalt stone, gently catching cool twilight cyan-blue sky reflections and converging in subtle perspective toward a warm amber architectural doorway in the distance. Timeless 1970s Italian radical architecture mood. Strictly NO text, NO purple or violet hues.',
  },
  {
    file: 'istanbul/gecmis-muhtemel.webp',
    src: './images/istanbul/gecmis-muhtemel.webp',
    where: 'Slayt 13 (İstanbul 2050 — Geçmiş · Muhtemel)',
    model: 'Nano Banana 3 (Gemini Image · Alternatif Geçmiş)',
    prompt: 'Aerial view over Istanbul Bosphorus matching bugun.webp camera altitude and Maiden’s Tower placement in a late-1960s counterfactual past with NO Bosphorus bridges, NO skyscrapers, low-rise timber and masonry Uskudar waterfront, and vintage smoke-stack steam ferries crossing calm water. Natural 35mm documentary color, strictly NO text.',
  },
  {
    file: 'istanbul/gecmis-makul.webp',
    src: './images/istanbul/gecmis-makul.webp',
    where: 'Slayt 13 (İstanbul 2050 — Geçmiş · Makul)',
    model: 'Nano Banana 3 (Gemini Image · Alternatif Geçmiş)',
    prompt: 'Same high-angle Istanbul Bosphorus framing as bugun.webp reimagined as a 1970s ecological waterfront: productive coastal market gardens (bostanlar), crimson heritage shoreline tram, and timber sea-bathing pavilions (deniz hamamları) replacing coastal highways. Warm natural afternoon light, strictly NO text.',
  },
  {
    file: 'istanbul/gecmis-mumkun.webp',
    src: './images/istanbul/gecmis-mumkun.webp',
    where: 'Slayt 13 (İstanbul 2050 — Geçmiş · Mümkün)',
    model: 'Nano Banana 3 (Gemini Image · Alternatif Geçmiş)',
    prompt: 'Same exact aerial Bosphorus viewpoint as bugun.webp in a 1940s–1950s wind-and-tide counterfactual past: graceful wind-sail passenger ferries, timber tide-mill piers, and floating coastal greenhouse gardens anchored beside Maiden’s Tower. Soft golden overcast light, 35mm film grain, strictly NO text.',
  },
  {
    file: 'istanbul/mumkun.webp',
    src: './images/istanbul/mumkun.webp',
    where: 'Slayt 12 (Gelecekler Konisi: Geçmiş ve Gelecek) · Slayt 13 (İstanbul 2050 — Mümkün) · Slayt 2 (İki Çalar Saat · Rüya ekranı)',
    model: 'Gemini Image (İstanbul 2050 serisi)',
    prompt: 'Kız Kulesi ve Üsküdar kıyısı çevresinde köprülerle birbirine bağlanan yüzen mahalleler — İstanbul 2050 “Mümkün (Possible)” senaryosu (gerçek İstanbul fotoğrafı olan bugun.webp referansından türetilen kurgusal gelecek sahnesi).',
  },
  {
    file: 'istanbul/makul.webp',
    src: './images/istanbul/makul.webp',
    where: 'Slayt 8 (Algısal Köprü) · Slayt 13 (İstanbul 2050 — Makul) · Slayt 2 (İki Çalar Saat · Rüya ekranı)',
    model: 'Gemini Image (İstanbul 2050 serisi)',
    prompt: 'İklim krizi nedeniyle günlük yaşamın geceye taşındığı, gece vapurları ve sıcak kıyı pazarlarıyla aydınlanan 2050 İstanbul Boğazı — “Makul (Plausible)” senaryosu.',
  },
  {
    file: 'istanbul/muhtemel.webp',
    src: './images/istanbul/muhtemel.webp',
    where: 'Slayt 13 (İstanbul 2050 — Muhtemel)',
    model: 'Gemini Image (İstanbul 2050 serisi)',
    prompt: 'Gün batımında iki kıyıyı da kaplayan çok katlı otoyollar ve yoğun trafik altında İstanbul Boğazı — “Muhtemel (Probable)” senaryosu.',
  },
  {
    file: 'istanbul/tercih.webp',
    src: './images/istanbul/tercih.webp',
    where: 'Slayt 13 (İstanbul 2050 — Tercih edilen) · Slayt 25 (Ortak Rüya Atölyesi) · Slayt 2 (İki Çalar Saat · Rüya ekranı)',
    model: 'Gemini Image (İstanbul 2050 serisi)',
    prompt: 'Ağaçların arasından geçen kıyı tramvayı, halka açık sahil bahçeleri ve yürüyüş yollarıyla yeşil İstanbul kıyısı — “Tercih edilen (Preferable)” senaryosu.',
  },
  {
    file: 'bg-growth.webp',
    src: './images/slides/bg-growth.webp',
    where: 'Slayt 21 (Growth Assembly)',
    model: 'Nano Banana (Gemini Image)',
    prompt: 'Dark atmospheric futuristic botanical conservatory laboratory at night, macro-editorial wide shot. On the right half, glowing translucent emerald-chlorophyll plant stems, veined botanical leaves, and dewy frosted-glass seed pods enclosing subtle delicate silhouettes of precision brushed-brass and glass hardware components growing organically inside living plant tissue. Deep calm obsidian-emerald shadows on the left two-thirds so white display typography reads with high contrast. Natural 35mm museum-exhibition lighting, soft mint and pale cyan rim highlights. Strictly NO text, NO labels, NO letters, NO people, NO purple or violet hues.',
  },
]

const provenanceRows = [
  ['Özgün belge fotoğrafları', 'United Micro Kingdoms (digicars.png, biocar.png, bike.png, train.png), Superflux’ın Mitigation of Shock yerleştirmesi (kitchen.jpg, lounge.jpg, newspaper.jpg) ve Auger–Loizeau’nun diş maketi (tooth.png) ile Alex Zivanovic’le birlikte tasarladıkları saat (clock.png) için özgün fotoğrafları filtresiz kullandım. İstanbul’un bugününü Julien Goettelmann’ın fotoğrafıyla gösterdim (Unsplash, 27 Aralık 2025). Dune görselini yalnızca kendi projemde kullandım (#/ornitopter).'],
  ['İki otomobil ve bir alg evi', 'Slayt 14’te Pininfarina’nın 1986 model Ferrari Testarossa’sı (box-testarossa.webp, fotoğraf Ssu, CC BY-SA 4.0) ile Luigi Colani’nin 1989 tarihli Testa d’Oro’sunu (colani-car.webp, fotoğraf Ian Leech, 2014, CC BY-SA 2.0) karşılaştırdım. Canlı döngüyü göstermek için Hamburg’daki BIQ Alg Evi’ni seçtim (2013, living-biq.webp, fotoğraf Gerhard Kemme, CC0). Üç fotoğrafı da Wikimedia Commons’tan aldım.'],
  ['Tasarımcıların portreleri', 'Slayt 15’te James Auger’ın portresini SpeculativeEdu’dan (james-auger.webp), Jimmy Loizeau’nun portresini Goldsmiths’ten (jimmy-loizeau.webp) aldım. İki fotoğrafı da filtresiz kullandım.'],
  ['Etkileşimli 3B modeller', 'Flypaper Robotic Clock (Slayt 16) ve Audio Tooth Implant (Slayt 19) modellerinin yanına tek tıkla açılan özgün fotoğraflarını koydum. Slayt 18’de arızanın sonuçlarını soğutma fanı (Fan3D), Slayt 21’de parça yetiştirme fikrini canlı plantoid modeli (Plantoid3D) üzerinden anlattım.'],
  ['Video ve slayt geçişleri', 'Ana sayfadaki videoyu (images/hero-reel.mp4) FFmpeg ile hazırladım. Kareler yumuşak geçişlerle birbirine karışıyor. Video duraklatılabiliyor ve hareket azaltma açıkken yerini sabit kapağa bırakıyor. Slayt değişince görsellerin sonradan belirmesini önlemek için onları aşamalı olarak önceden yüklüyorum (preloadImages.ts).'],
  ['İsteğe bağlı sesler', 'Sunumu sessiz başlatıyorum. Sesi açtığımda kısa sesleri tarayıcıda Web Audio ile üretiyorum (soundscape.ts). İstersem lisanslı Epidemic Sound kayıtlarını audio/ klasörüne ekleyip audio/manifest.json içinde ilgili olayla eşleştirebiliyorum.'],
  ['Ders içi kurgu nesneleri ve analiz sentezleri', 'Kadıköy vapuru yolculuk fişi (Digicar P5 tarifesinden esinlenen ders kurgusu), fMRI görsel çözümleme çalışmalarıyla (Horikawa vd., 2013; Takagi & Nishimoto, 2023) “Mümkün” alanına yerleştirilen rüya kaydeden çalar saat arayüzü, Tasarım Sistemleri matrisi, Z0–Z3 “ne fazla normal, ne fazla tuhaf” bandı ve 15 yaklaşımlı çalar saat örnekleri benim eğitim kurgularımdır.'],
  ['Canlı sınıf etkinliği ve veri/rıza sınırı', 'Ortak Rüya Atölyesi (#/ruya) ve Canlı Quiz (#/quiz) seminerden ayrı sayfalarda çalışır. Katılımcılara kelimelerin sınıfta gösterileceğini ve görsel üretimi için yapay zekâya gönderileceğini önceden söylüyorum. İsim ya da kişisel bilgi yazmamalarını istiyorum.'],
  ['Ortak rüya görseli', 'Üçüncü seçenekte (api/dream.mjs) görseli Cloudflare Workers AI üzerindeki FLUX modeliyle (@cf/black-forest-labs/flux-1-schnell) üretiyorum. İstersem önce Türkçe kelimeleri Gemini Flash ile İngilizce bir görsel istemine çeviriyorum. Her iki adım da ücretsiz kota içinde çalışabiliyor.'],
]

const slideMap = [
  ['01', '00:00–00:30', 'Spekülatif Tasarım', 'Nano Banana arka plan + dönen 3B çift sarmal · “Ya … olsaydı?” × Biyo-tasarım'],
  ['02', '00:30–01:25', 'İki Çalar Saat', 'Etkileşimli saat karşılaştırması · bg-alarm.webp'],
  ['03', '01:25–02:20', 'Spekülatif Tasarım', 'Varsayım → Nesne → Sonuç · Dunne & Raby (2013), s. 2–3'],
  ['04', '02:20–03:15', 'Sorun Çözmekten Soru Sormaya', 'A/B listesi · Dunne & Raby (2013), s. vi–vii, 44'],
  ['05', '03:15–04:00', 'Tasarım Sistemleri', 'Reklam / Ürün / Spekülatif tasarım matrisi · ürün ve hedef kitleden topluma ve amaca'],
  ['06', '04:00–05:00', 'Söylemsel Tasarım Haritası', 'Tharp & Tharp (2019), s. 84 · 15 etkileşimli yaklaşım'],
  ['07', '05:00–05:45', 'Tek Bir Köken Değil, Beş Damar', '5 kesişen damar SVG · Beyond Speculative Design (2021)'],
  ['08', '05:45–06:35', 'Algısal Köprü', 'Algısal köprü ve para-işlevsellik · Auger (2012, 2013) ve Dunne (1997) · Z0–Z3 ders sentezi'],
  ['09', '06:35–07:30', 'Kadıköy Vapur Fişi', 'Kadıköy vapur fişi etkileşimi · P5 tarife uyarlaması'],
  ['10', '07:30–08:25', 'Bir Fiş, Dört Bakış Açısı', 'Canlı vurgulanan fiş + 4 mercek · D&R, Tharp, Bleecker'],
  ['11', '08:25–09:50', 'United Micro Kingdoms', 'Tam ekran dallanma şeması + 4 özgün fotoğraf · s. 173–187'],
  ['12', '09:50–10:45', 'Gelecekler Konisi: Geçmiş ve Gelecek', 'Çift yönlü PPPP konisi + fMRI rüya çözümleme sınırı (Horikawa vd. 2013; Takagi & Nishimoto 2023)'],
  ['13', '10:45–12:00', 'İstanbul 2050', 'Tam ekran 8 İstanbul sahnesi (3 alternatif geçmiş + Bugün + 4 gelecek) · Unsplash + Gemini'],
  ['14', '12:00–12:45', 'Spekülatif Tasarım ve Biyo-tasarım', 'Ferrari Testarossa (1986) → Colani, Testa d’Oro (1989) → BIQ Alg Evi (Hamburg, 2013) · Biçimden canlı döngüye (Dunne, 1997, s. 30)'],
  ['15', '12:45–13:30', 'James Auger ve Jimmy Loizeau', 'Portreler · SpeculativeEdu ve Goldsmiths · Alex Zivanovic ile ortak çalışma · Kemik iletimi'],
  ['16', '13:30–14:30', 'Flypaper Robotic Clock', 'Auger–Loizeau & Alex Zivanovic (2009) · Tam ekran 3B kamera turu + özgün fotoğraf · s. 50'],
  ['17', '14:30–15:15', 'Mitigation of Shock', 'Tam ekran Superflux (Salon / Gazete / Mutfak)'],
  ['18', '15:15–16:00', 'Soğutma Fanı · Arıza Zinciri', 'Etkileşimli soğutma fanı (Fan3D) · Arıza → Bakım → Gelir'],
  ['19', '16:00–17:00', 'Audio Tooth Implant', 'Audio Tooth Implant · Tam ekran 3B kamera turu + özgün fotoğraf + MIBEC kurgusu'],
  ['20', '17:00–17:35', 'Maket, Gerçeklik ve Aldatmaca', 'Aldatmaca mı, gönüllü kurgu mu? Üretim hattı maketi karşı sorusu · D&R s. 90–96 · Blythe vd. 2016'],
  ['21', '17:35–18:15', 'Growth Assembly', 'Growth Assembly (Ginsberg & Pohflepp, 2009) · Canlı plantoid modeli (Plantoid3D) · bg-growth.webp · s. 112–113'],
  ['22', '18:15–19:00', 'Republic of Salivation', 'Republic of Salivation ve Prado & Oliveira’nın (2015) itirazı'],
  ['23', '19:00–19:45', 'Başka Gelenekler, Başka Sorular', 'IP//AI · Remote Access · Time Zone Protocols (üçlü panel)'],
  ['24', '19:45–20:30', 'Rüya Paylaşım Kartı', 'Kurgusal paylaşım kartı + rıza sorusu'],
  ['25', '20:30–23:30', 'Ortak Rüya Atölyesi', 'Rıza notu + ayrı sayfa (#/ruya) ortak rüya atölyesi'],
  ['26', '23:30–24:25', 'Son Kritik Soru', 'Rüya kaydının varsayılan ayarı üzerine sınıf oylaması'],
  ['27', '24:25–25:00', 'Kaynakça', 'APA 7 kaynak seçkisi · Belgeler ve İstemler · Araştırma raporu (PDF)'],
]
</script>

<template>
  <main class="docs-page">
    <header class="docs-hero">
      <div class="docs-wrap">
        <h1>Belgeler ve üretim kaydı</h1>
        <p class="lead">Bu sayfada neyi kendim kurguladığımı, neyin özgün fotoğraf olduğunu ve hangi görseli yapay zekâya ürettirdiğimi açıkça yazıyorum: bütün görsel istemleri, 27 sayfalık seminer planı ve kaynaklar burada.</p>
        <div class="docs-actions">
          <a class="cta-mint" href="#/slides" @click.prevent="emit('navigate', '/slides')">27 sayfalık sunumu aç →</a>
          <a class="cta-ghost" href="./downloads/Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf">APA 7 araştırma raporu (PDF)</a>
          <a class="cta-ghost" href="./sources/arastirma-raporu-tr.md">Rapor metni (Markdown)</a>
        </div>
      </div>
    </header>

    <section class="docs-section">
      <div class="docs-wrap">
        <h2>Ne gerçek, ne kurgu?</h2>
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
        <h2>Yapay zekâyla ürettiğim görseller ve istemleri</h2>
        <p class="sub">Gerçek işlerin fotoğraflarına yapay zekâyla hiç dokunmadım. Aşağıdaki 14 görsel yalnızca kurgusal geçmiş/gelecek İstanbul sahneleri ve sunum arka planları için üretildi.</p>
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
        <h2>27 sayfalık seminer haritası (25 dakika)</h2>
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
        <h2>Ayrı sayfalar ve indirilebilir dosyalar</h2>
        <div class="file-links">
          <a href="#/ornitopter" @click.prevent="emit('navigate', '/ornitopter')">Projem: Dune / Ornitopter</a>
          <a href="#/ruya" @click.prevent="emit('navigate', '/ruya')">Canlı rüya atölyesi (ayrı sınıf sayfası)</a>
          <a href="#/quiz" @click.prevent="emit('navigate', '/quiz')">Canlı sınıf quizi (ayrı oyun sayfası)</a>
          <a href="#/slides?research=1" @click.prevent="emit('navigate', '/slides?research=1')">Araştırma arşivi (18 slayt)</a>
          <a href="./downloads/Spekulatif_Tasarim_Blooket_TR.csv" download>Blooket soru seti (20 soru · CSV)</a>
          <a href="./sources/speculative-everything.pdf">Dunne &amp; Raby — Speculative Everything (yerel PDF)</a>
          <a href="./sources/research-report.md">İngilizce rapor (Markdown)</a>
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

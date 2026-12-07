<script setup lang="ts">
import { computed, ref } from 'vue'
import BioMotifs from '../components/BioMotifs.vue'
import SlideSpecimenCanvas from '../three/SlideSpecimenCanvas.vue'
import { COURSE_META } from '../data/slidesData'
import type { SpecimenKind } from '../data/quizData'

const emit = defineEmits<{ navigate: [path: string] }>()

const showcaseSpecimens: Array<{ id: SpecimenKind; label: string }> = [
  { id: 'colani-morph', label: '01 · Colani Biyodinamik Morf' },
  { id: 'bio-gradient', label: '02 · Anlamsal Gradyan' },
  { id: 'umk-biocar', label: '03 · BioCar (UmK)' },
  { id: 'futures-cone', label: '04 · Gelecek Konisi' },
  { id: 'receipt', label: '05 · Digiland Fişi' },
]

const selectedIdx = ref(0)
const activeSpecimen = computed(() => showcaseSpecimens[selectedIdx.value].id)

const widerAtlasCards = [
  {
    title: 'Morfogenez: Haeckel & D’Arcy Thompson',
    summary: 'Ernst Haeckel’in (1899–1904) radyolarya çizimleri ve D’Arcy Thompson’ın (1917) On Growth and Form eseri, canlı simetri ve büyüme fiziğinin tasarım morfolojisindeki temelidir.',
    refLabel: 'Kunstformen der Natur · On Growth and Form',
  },
  {
    title: 'Colani vs. Ross Lovegrove (Biyodinamik)',
    summary: 'Luigi Colani (1977/1986) el yontusu aerodinamik kabuklarla; Ross Lovegrove CAD/CNC tabanlı “Organik Özselcilik” ile kutuyu kırdı—ikisi de hâlâ cansız polimerde kalır.',
    refLabel: 'colani.ch · rosslove' + 'grove.com',
    href: 'https://colani.ch/',
  },
  {
    title: 'Formafantasma, Collet & Chieza',
    summary: 'Botanica (2011) petrol-öncesi reçineleri; Carole Collet’in Biolace’i kök-tekstil hibritini; Faber Futures ise Streptomyces bakterileriyle boyamayı araştırır.',
    refLabel: 'formafantasma.com · faberfutures.com',
    href: 'https://formafantasma.com/work/botanica',
  },
  {
    title: 'Elvin Karana & DREAM: Yaşayan Nesneler',
    summary: 'Karana, Barati ve Giaccardi (2020), öldürülmeden kullanım boyunca yaşayan nesneler için Living Aesthetics, Mutualistic Care ve Habitabilities kavramlarını tanımlar.',
    refLabel: 'International Journal of Design, 14(3)',
    href: 'https://www.ijdesign.org/index.php/IJDesign/article/view/3957',
  },
  {
    title: 'Orkan Telhan & İstanbul Tasarım Bienali',
    summary: '2016 “30-day Simit Diet” ve 2020 “Microbial Fruits of Istanbul” işleri, mikrobiyom ve sentetik biyoloji siyasetini yerel İstanbul bostanları ve simit kültürüne taşır.',
    refLabel: 'DOI: 10.1017/9781316481165.012',
    href: 'https://doi.org/10.1017/9781316481165.012',
  },
  {
    title: 'Adamatzky & Organoid Islak Yazılım',
    summary: 'Andrew Adamatzky (2022–2025) mantar miselyumu elektroniğini ve rezervuar hesaplamasını araştırır; Cortical Labs CL1 (2025) ile birlikte donör rızası ve yaşam etikleri gündeme gelir.',
    refLabel: 'DOI: 10.1016/j.biosystems.2021.104588',
    href: 'https://doi.org/10.1016/j.biosystems.2021.104588',
  },
]
</script>

<template>
  <section class="mono-stage">
    <div class="portal-hero">
      <BioMotifs variant="radiolarian" placement="hero" />
      <div>
        <h1>Nasıl bir dünya?<br />Spekülatif Tasarım</h1>
        <p class="mono-index-tag" style="margin: 0 0 .75rem;">
          YTÜ // ILT_3811 · HAFTA 12 · BİYO-MUSEO MONOKROM 3B ARŞİV
        </p>
        <p style="color: var(--ink-muted); max-width: 58ch; margin: 0;">
          Gündelik bir nesneyi toplumsal bir kuralın kanıtı olarak okuyan; Ernst Haeckel ve Luigi Colani’nin biyomorfizminden yaşayan malzeme ekolojilerine, İstanbul Tasarım Bienali mikrobiyal pratiklerine ve mantar/organoid hesaplamasına uzanan beş parçalı araştırma ve ders paketi.
        </p>

        <div class="portal-actions">
          <a href="#/slides" class="btn-primary" @click.prevent="emit('navigate', '/slides')">01 // 18 Slaytlık 3B Sunumu Başlat</a>
          <a href="#/hub" class="btn-ghost" @click.prevent="emit('navigate', '/hub')">03 // 3B Karakterini Tasarla</a>
          <a href="#/quiz" class="btn-ghost" @click.prevent="emit('navigate', '/quiz')">04 // Canlı Quiz’e Katıl</a>
        </div>

        <dl class="portal-meta">
          <div><dt>Ders</dt><dd>{{ COURSE_META.course }} ({{ COURSE_META.term }})</dd></div>
          <div><dt>Yürütücü</dt><dd>{{ COURSE_META.instructor }}</dd></div>
          <div><dt>Hazırlayan</dt><dd>{{ COURSE_META.author }} · {{ COURSE_META.studentNo }}</dd></div>
          <div><dt>Tarih</dt><dd>15 Aralık 2026</dd></div>
        </dl>
      </div>

      <div style="display: flex; flex-direction: column; justify-content: space-between; gap: .75rem;">
        <div class="pill-strip" role="group" aria-label="Örnek 3B model seçimi">
          <button
            v-for="(item, i) in showcaseSpecimens"
            :key="item.id"
            type="button"
            :aria-pressed="selectedIdx === i"
            @click="selectedIdx = i"
          >{{ item.label }}</button>
        </div>
        <SlideSpecimenCanvas
          :specimen="activeSpecimen"
          :morph-stage="selectedIdx === 0 || selectedIdx === 1 ? 1 : 0"
          :label="showcaseSpecimens[selectedIdx].label"
        />
        <p class="specimen-caption">
          Sürükleyerek döndürün · Katı / Kafes / Röntgen görünümü · Her slaytta etkileşimli 3B nesne.
        </p>
      </div>
    </div>

    <div class="deliverables-grid" aria-label="Beş ders teslimatı">
      <article class="deliverable-card">
        <div>
          <h2>18 Slaytlık Etkileşimli 3B Sunum</h2>
          <p>Her slaytında döndürülebilir WebGL nesnesi, 6 kuramsal etkinlik, Metin/tablo anahtarı, konuşmacı notları (N) ve 18 sayfalık vektör PDF sürümü.</p>
        </div>
        <a href="#/slides" class="btn-primary" @click.prevent="emit('navigate', '/slides')">Sunumu Aç (25 dk akış)</a>
      </article>

      <article class="deliverable-card">
        <div>
          <h2>Monokrom Akademik Araştırma Raporu</h2>
          <p>YTÜ APA 7 uyumlu Türkçe rapor, siyah beyaz kapak ve 4 vektör analitik diyagram (Şekil 1–4) ile doğrulanmış birincil kaynakça.</p>
        </div>
        <div class="portal-actions" style="margin-top: 0;">
          <a href="./downloads/Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf" target="_blank" rel="noopener" class="btn-primary">PDF İndir / Aç</a>
          <a href="./sources/arastirma-raporu-tr.md" target="_blank" rel="noopener" class="btn-ghost">Markdown Oku</a>
        </div>
      </article>

      <article class="deliverable-card">
        <div>
          <h2>3B Konsept Karakter Stüdyosu</h2>
          <p>8 gerçek insan ten rengi tonu + 3 monokrom arşiv yüzeyi, cinsiyet/beden silüeti, saç ve spekülatif aksesuar seçip canlı sınava aktarılabilir 3B avatar oluşturun.</p>
        </div>
        <a href="#/hub" class="btn-primary" @click.prevent="emit('navigate', '/hub')">3B Karakterini Oluştur</a>
      </article>

      <article class="deliverable-card">
        <div>
          <h2>Çok Oyunculu Canlı Sınıf Sınavı</h2>
          <p>Sunucu ekranından oda kodu ve karekod oluşturun; katılımcılar kendi telefonundan 3B avatarıyla bağlanıp 12 soruyu gerçek zamanlı yanıtlasın.</p>
        </div>
        <a href="#/quiz" class="btn-primary" @click.prevent="emit('navigate', '/quiz')">Oda Aç / Sınava Katıl</a>
      </article>

      <article class="deliverable-card">
        <div>
          <h2>20 Soruluk Hazır Blooket CSV</h2>
          <p>Resmî Blooket 8 sütunlu şablonla tam uyumlu, doğruluk kilitleri korunmuş 20 çoktan seçmeli Türkçe soru dosyası.</p>
        </div>
        <a href="./downloads/Spekulatif_Tasarim_Blooket_TR.csv" download="Spekulatif_Tasarim_Blooket_TR.csv" class="btn-primary">Blooket CSV İndir</a>
      </article>
    </div>

    <section class="atlas-section" aria-label="Genişletilmiş Biyo-Tasarım ve Spekülasyon Atlası">
      <BioMotifs variant="mycelium" placement="bottom-right" />
      <div class="atlas-header">
        <h2>Genişletilmiş Biyo-Tasarım &amp; Spekülasyon Atlası (1899–2026)</h2>
        <span class="mono-index-tag">MORFOGENEZ · YAŞAYAN MADDE · İSTANBUL · ISLAK YAZILIM</span>
      </div>
      <div class="atlas-grid">
        <article v-for="card in widerAtlasCards" :key="card.title" class="atlas-card">
          <div>
            <h3>{{ card.title }}</h3>
            <p style="margin-top: .35rem;">{{ card.summary }}</p>
          </div>
          <div class="atlas-ref">
            <a v-if="card.href" :href="card.href" target="_blank" rel="noopener">{{ card.refLabel }} ↗</a>
            <span v-else>{{ card.refLabel }}</span>
          </div>
        </article>
      </div>
    </section>

    <div class="gif-strip" aria-label="Dönen monokrom 3B GIF arşivi">
      <div class="gif-tile">
        <span class="mono-index-tag">GIF.01 // COLANI MORF</span>
        <img :src="'./gifs/colani-morph.gif'" alt="Colani biyodinamik dönüşüm 3B dönen GIF" />
      </div>
      <div class="gif-tile">
        <span class="mono-index-tag">GIF.02 // BIOCAR (UMK)</span>
        <img :src="'./gifs/umk-biocar.gif'" alt="Biocar 3B dönen GIF" />
      </div>
      <div class="gif-tile">
        <span class="mono-index-tag">GIF.03 // 3B KARAKTER</span>
        <img :src="'./gifs/character-turntable.gif'" alt="Monokrom 3B konsept karakter dönen GIF" />
      </div>
      <div class="gif-tile">
        <span class="mono-index-tag">GIF.04 // GELECEK KONİSİ</span>
        <img :src="'./gifs/futures-cone.gif'" alt="PPPP gelecek konisi 3B dönen GIF" />
      </div>
    </div>
  </section>
</template>

import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const pwPath = process.env.PLAYWRIGHT_MODULE || 'C:\\Users\\shyle\\OneDrive\\Desktop\\BauhausLessisMore\\presentation\\slidev\\node_modules\\playwright-chromium';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(pwPath);

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const MD_PATH = path.join(ROOT, 'sources', 'arastirma-raporu-tr.md');
const PDF_OUT = path.join(ROOT, 'downloads', 'Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf');
const HTML_DEBUG = path.join(ROOT, 'studio', 'tmp', 'Spekulatif_Tasarim_Arastirma_Raporu_TR.preview.html');

const FIGURES = {
  '1': `
<figure class="report-figure">
  <svg viewBox="0 0 720 265" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="fig1-t fig1-d">
    <title id="fig1-t">Beş Tarihsel Damar ve Sekiz Komşu Pratik Haritası</title>
    <desc id="fig1-d">Beş tarihsel damardan (Radikal Mimarlık ve Ürün, Gelecek Çalışmaları, Bilimkurgu ve Sinema, Sorgulayıcı Kamusal Sanat, Kurumsal ve Gündelik Gelecek Kurma) sekiz komşu tasarım pratiğine uzanan seçici harita.</desc>
    <rect x="0" y="0" width="720" height="265" rx="2" fill="#fafafa" stroke="#000000" stroke-width="1.2"/>
    <text x="18" y="24" font-family="Arial, sans-serif" font-size="10.5" font-weight="700" fill="#000000" letter-spacing="0.04em">BEŞ TARİHSEL DAMAR (1950–2010)</text>
    <text x="410" y="24" font-family="Arial, sans-serif" font-size="10.5" font-weight="700" fill="#000000" letter-spacing="0.04em">SEKİZ KOMŞU PRATİK (SEÇİCİ HARİTA)</text>
    <g font-family="Arial, sans-serif" font-size="10.2" fill="#000000">
      <rect x="18" y="38" width="290" height="34" rx="2" fill="#ffffff" stroke="#111111" stroke-width="1"/>
      <text x="28" y="53" font-weight="700">1. Radikal Mimarlık &amp; Kavramsal Ürün</text>
      <text x="28" y="66" font-size="9" fill="#404040">Archizoom, Superstudio, Colani, Droog</text>

      <rect x="18" y="80" width="290" height="34" rx="2" fill="#ffffff" stroke="#111111" stroke-width="1"/>
      <text x="28" y="95" font-weight="700">2. Gelecek Çalışmaları (Futures Studies)</text>
      <text x="28" y="108" font-size="9" fill="#404040">Polak, Kahn, Amara, Voros, Candy</text>

      <rect x="18" y="122" width="290" height="34" rx="2" fill="#ffffff" stroke="#111111" stroke-width="1"/>
      <text x="28" y="137" font-weight="700">3. Bilimkurgu &amp; Sinema Prototipleme</text>
      <text x="28" y="150" font-size="9" fill="#404040">Diejetik prototipler (Kirby), spekülatif biyoloji</text>

      <rect x="18" y="164" width="290" height="34" rx="2" fill="#ffffff" stroke="#111111" stroke-width="1"/>
      <text x="28" y="179" font-weight="700">4. Sorgulayıcı Kamusal Sanat</text>
      <text x="28" y="192" font-size="9" fill="#404040">Wodiczko sokak müdahaleleri, biyo-sanat</text>

      <rect x="18" y="206" width="290" height="34" rx="2" fill="#ffffff" stroke="#111111" stroke-width="1"/>
      <text x="28" y="221" font-weight="700">5. Kurumsal &amp; Gündelik Gelecek Kurma</text>
      <text x="28" y="234" font-size="9" fill="#404040">Dünya Fuarları / Philips vs. jugaad &amp; gambiarra</text>
    </g>
    <g stroke="#222222" stroke-width="1.2" fill="none">
      <path d="M308 55 C355 55, 360 51, 404 51"/>
      <path d="M308 97 C355 97, 360 103, 404 103"/>
      <path d="M308 139 C355 139, 360 155, 404 155"/>
      <path d="M308 181 C355 181, 360 207, 404 207"/>
      <path d="M308 223 C355 223, 360 227, 404 227"/>
      <line x1="355" y1="51" x2="355" y2="227" stroke-dasharray="3 3" stroke="#666666"/>
    </g>
    <g font-family="Arial, sans-serif" font-size="9.6" fill="#000000">
      <rect x="408" y="38" width="142" height="44" rx="2" fill="#111111" stroke="#000000" stroke-width="1.2"/>
      <text x="416" y="55" font-weight="700" fill="#ffffff">Eleştirel Tasarım</text>
      <text x="416" y="70" font-size="8.6" fill="#d4d4d4">Dunne 1997 / Design Noir</text>

      <rect x="560" y="38" width="142" height="44" rx="2" fill="#111111" stroke="#000000" stroke-width="1.2"/>
      <text x="568" y="55" font-weight="700" fill="#ffffff">Spekülatif Tasarım</text>
      <text x="568" y="70" font-size="8.6" fill="#d4d4d4">Auger 2012 / D&amp;R 2013</text>

      <rect x="408" y="90" width="142" height="44" rx="2" fill="#ffffff" stroke="#333333"/>
      <text x="416" y="107" font-weight="700">Tasarım Kurgusu</text>
      <text x="416" y="122" font-size="8.6" fill="#404040">Sterling / Bleecker 2009</text>

      <rect x="560" y="90" width="142" height="44" rx="2" fill="#ffffff" stroke="#333333"/>
      <text x="568" y="107" font-weight="700">Söylemsel Tasarım</text>
      <text x="568" y="122" font-size="8.6" fill="#404040">Tharp &amp; Tharp 2009/2019</text>

      <rect x="408" y="142" width="142" height="44" rx="2" fill="#ffffff" stroke="#333333"/>
      <text x="416" y="159" font-weight="700">Muhalif Tasarım</text>
      <text x="416" y="174" font-size="8.6" fill="#404040">DiSalvo 2012 (Agonizm)</text>

      <rect x="560" y="142" width="142" height="44" rx="2" fill="#ffffff" stroke="#333333"/>
      <text x="568" y="159" font-weight="700">Sorgulayıcı Tasarım</text>
      <text x="568" y="174" font-size="8.6" fill="#404040">Wodiczko 1999 (Sokak)</text>

      <rect x="408" y="194" width="142" height="46" rx="2" fill="#ffffff" stroke="#333333"/>
      <text x="416" y="211" font-weight="700">Deneyimsel Gelecekler</text>
      <text x="416" y="226" font-size="8.6" fill="#404040">Candy 2010 / Manoa</text>

      <rect x="560" y="194" width="142" height="46" rx="2" fill="#efefef" stroke="#000000" stroke-dasharray="3 2"/>
      <text x="568" y="211" font-weight="700">Mimarlık &amp; Biyo-Sanat</text>
      <text x="568" y="226" font-size="8.6" fill="#262626">Islak lab. / Çoğul pratikler</text>
    </g>
    <text x="18" y="256" font-family="Arial, sans-serif" font-size="8.6" fill="#404040">Not: Bu harita tekil bir ilerleme çizgisi değil, Mitrović vd. (2021) ve Malpass (2013) temelinde seçici bir soyağacıdır.</text>
  </svg>
  <figcaption><strong>Şekil 1.</strong> Spekülatif ve eleştirel tasarım alanını besleyen beş tarihsel damar ve ayrışan sekiz komşu pratik.</figcaption>
</figure>`,

  '2': `
<figure class="report-figure">
  <svg viewBox="0 0 720 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="fig2-t fig2-d">
    <title id="fig2-t">PPPP Gelecekler Konisi ve İki Eksenli Anlamsal Gradyan</title>
    <desc id="fig2-d">Solda Dunne ve Raby'nin PPPP Gelecekler Konisi ile geriye dönük planlama oku; sağda Tanıdıklık–Yadırgatma (Z0–Z3) ile Biçim–Yaşam (L1–L4) eksenlerinden oluşan özgün Anlamsal Gradyan matrisi.</desc>
    <rect x="0" y="0" width="720" height="270" rx="2" fill="#fafafa" stroke="#000000" stroke-width="1.2"/>
    <text x="16" y="22" font-family="Arial, sans-serif" font-size="10.2" font-weight="700" fill="#000000">A. ZAMAN / OLASILIK: PPPP KONİSİ &amp; BACKCASTING</text>
    <polygon points="34,132 292,38 292,226" fill="#f5f5f5" stroke="#737373" stroke-width="1" stroke-dasharray="4 2"/>
    <polygon points="34,132 292,70 292,194" fill="#ebebeb" stroke="#404040" stroke-width="1.1"/>
    <polygon points="34,132 292,108 292,156" fill="#d9d9d9" stroke="#000000" stroke-width="1.5"/>
    <ellipse cx="235" cy="112" rx="46" ry="20" transform="rotate(-14 235 112)" fill="#ffffff" fill-opacity="0.72" stroke="#000000" stroke-width="1.8" stroke-dasharray="5 3"/>
    <circle cx="34" cy="132" r="4" fill="#000000"/>
    <g font-family="Arial, sans-serif" font-size="9.4" fill="#000000">
      <text x="12" y="157" font-weight="700">Bugün</text>
      <text x="297" y="48">Mümkün (Mevcut bilim)</text>
      <text x="297" y="80">Makul (İnandırıcı)</text>
      <text x="297" y="135" font-weight="700">Muhtemel</text>
      <text x="195" y="74" font-weight="700" fill="#000000">Tercih Edilen?</text>
      <text x="195" y="85" font-size="8.2" fill="#404040">(Kimin için?)</text>
    </g>
    <path d="M262 130 C210 198, 114 200, 56 144" fill="none" stroke="#000000" stroke-width="1.6" stroke-dasharray="4 3"/>
    <polygon points="54,142 62,144 58,150" fill="#000000"/>
    <text x="72" y="206" font-family="Arial, sans-serif" font-size="8.8" font-weight="700" fill="#000000">Geriye Dönük Planlama (Backcasting)</text>
    <text x="16" y="254" font-family="Arial, sans-serif" font-size="8.2" fill="#404040">Fantezi koni dışındadır. Projected / Preposterous Voros'a aittir.</text>

    <line x1="398" y1="16" x2="398" y2="254" stroke="#737373" stroke-width="1"/>

    <text x="408" y="22" font-family="Arial, sans-serif" font-size="9.2" font-weight="700" fill="#000000">B. ANLAM EKSENİ: ANLAMSAL GRADYAN (ÖZGÜN SENTEZ)</text>
    <rect x="524" y="38" width="126" height="178" rx="2" fill="#ebebeb" stroke="#000000" stroke-width="1.3" stroke-dasharray="4 2"/>
    <text x="537" y="51" font-family="Arial, sans-serif" font-size="8.2" font-weight="700" fill="#000000">ÜRETKEN BANT (Z1–Z2)</text>

    <g stroke="#a3a3a3" stroke-width="0.8">
      <line x1="466" y1="58" x2="708" y2="58"/>
      <line x1="466" y1="96" x2="708" y2="96"/>
      <line x1="466" y1="134" x2="708" y2="134"/>
      <line x1="466" y1="172" x2="708" y2="172"/>
      <line x1="466" y1="210" x2="708" y2="210"/>
    </g>
    <g font-family="Arial, sans-serif" font-size="8.5" fill="#000000">
      <text x="408" y="80" font-weight="700">L4 Yaşam</text>
      <text x="408" y="118" font-weight="700">L3 İşlev</text>
      <text x="408" y="156" font-weight="700">L2 Davranış</text>
      <text x="408" y="194" font-weight="700">L1 Biçim</text>

      <text x="472" y="226" font-weight="700">Z0 Olağan</text>
      <text x="530" y="226" font-weight="700">Z1 Köprü</text>
      <text x="592" y="226" font-weight="700">Z2 Eleştiri</text>
      <text x="658" y="226" font-weight="700">Z3 Sanat</text>

      <text x="472" y="80" font-size="7.8">Apple video</text>
      <text x="529" y="80" font-size="7.8">Microbial Home</text>
      <text x="591" y="80" font-size="7.8">UmK / Foragers</text>
      <text x="658" y="80" font-size="7.8">Cremaster</text>

      <text x="472" y="118" font-size="7.8">Uyarı ışığı</text>
      <text x="529" y="118" font-size="7.8">Digiland fişi</text>
      <text x="591" y="118" font-size="7.8">Para-işlevsel</text>
      <text x="658" y="118" font-size="7.8">Saf sanat</text>

      <text x="472" y="156" font-size="7.8">Evcil bot</text>
      <text x="529" y="156" font-size="7.8">D&amp;R Robots</text>
      <text x="591" y="156" font-size="7.8">Adelbrecht</text>
      <text x="658" y="156" font-size="7.8">CRT yüzler</text>

      <text x="472" y="194" font-size="7.8">One-liner</text>
      <text x="529" y="194" font-size="7.8">Colani T90</text>
      <text x="591" y="194" font-size="7.8">Weil Radyo</text>
      <text x="658" y="194" font-size="7.8">Heykel</text>
    </g>
    <text x="408" y="254" font-family="Arial, sans-serif" font-size="8.2" fill="#404040">Z0: kolay soğurulur · Z3: "sanat" diye ayrılır (D&amp;R s. 43).</text>
  </svg>
  <figcaption><strong>Şekil 2.</strong> Gelecekler Konisi (olasılık/zaman) ile ürün anlambilimi, Dunne (1997) ve Auger (2012) temelinde kurulan iki eksenli Anlamsal Gradyan (özgün pedagojik sentez) arasındaki ortogonal ilişki.</figcaption>
</figure>`,

  '3': `
<figure class="report-figure">
  <svg viewBox="0 0 720 185" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="fig3-t fig3-d">
    <title id="fig3-t">Beş Aşamalı Biçim–Yaşam Anlamsal Gradyanı</title>
    <desc id="fig3-d">Ortogonal Makine'den Luigi Colani Biyodinamik Eğri, Biyomimetik, Canlı Biyo-Tasarım ve Eleştirel Biyo-Spekülasyon ile Biyo-Hesaplama duraklarına uzanan beş aşamalı gradyan şeması.</desc>
    <defs>
      <linearGradient id="bioGradBar" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#e5e5e5"/>
        <stop offset="35%" stop-color="#888888"/>
        <stop offset="70%" stop-color="#333333"/>
        <stop offset="100%" stop-color="#000000"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="720" height="185" rx="2" fill="#fafafa" stroke="#000000" stroke-width="1.2"/>
    <rect x="18" y="16" width="684" height="6" rx="1" fill="url(#bioGradBar)"/>
    <g font-family="Arial, sans-serif" fill="#000000">
      <rect x="18" y="34" width="128" height="118" rx="2" fill="#ffffff" stroke="#737373"/>
      <text x="26" y="52" font-size="10" font-weight="700" fill="#000000">1. Ortogonal</text>
      <text x="26" y="68" font-size="8.8" font-weight="700">90° Kutu &amp; Montaj</text>
      <text x="26" y="84" font-size="8.2" fill="#404040">İnert sac/plastik</text>
      <text x="26" y="97" font-size="8.2" fill="#404040">Bauhaus / 35mm SLR</text>
      <text x="26" y="118" font-size="8.1" font-weight="700" fill="#000000">Gerilim:</text>
      <text x="26" y="131" font-size="8" fill="#404040">Standart beden &amp; atık</text>

      <rect x="157" y="34" width="128" height="118" rx="2" fill="#ffffff" stroke="#404040"/>
      <text x="165" y="52" font-size="10" font-weight="700" fill="#000000">2. Biyodinamik</text>
      <text x="165" y="68" font-size="8.8" font-weight="700">Luigi Colani</text>
      <text x="165" y="84" font-size="8.2" fill="#404040">Cansız polimer kabuk</text>
      <text x="165" y="97" font-size="8.2" fill="#404040">Canon T90 / Uçak 1977</text>
      <text x="165" y="118" font-size="8.1" font-weight="700" fill="#000000">Gerilim:</text>
      <text x="165" y="131" font-size="8" fill="#404040">Hız fetişi, cansız madde</text>

      <rect x="296" y="34" width="128" height="118" rx="2" fill="#ffffff" stroke="#262626"/>
      <text x="304" y="52" font-size="10" font-weight="700" fill="#000000">3. Biyomimetik</text>
      <text x="304" y="68" font-size="8.8" font-weight="700">İşlevsel Taklit</text>
      <text x="304" y="84" font-size="8.2" fill="#404040">Sentetik kompozit</text>
      <text x="304" y="97" font-size="8.2" fill="#404040">Benyus (1997)</text>
      <text x="304" y="118" font-size="8.1" font-weight="700" fill="#000000">Gerilim:</text>
      <text x="304" y="131" font-size="8" fill="#404040">Verimli statüko</text>

      <rect x="435" y="34" width="128" height="118" rx="2" fill="#f0f0f0" stroke="#000000" stroke-width="1.1"/>
      <text x="443" y="52" font-size="10" font-weight="700" fill="#000000">4. Canlı Biyo</text>
      <text x="443" y="68" font-size="8.8" font-weight="700">Malzeme Ekolojisi</text>
      <text x="443" y="84" font-size="8.2" fill="#262626">Mikrop / biyopolimer</text>
      <text x="443" y="97" font-size="8.2" fill="#262626">Myers, Oxman, Philips</text>
      <text x="443" y="118" font-size="8.1" font-weight="700" fill="#000000">Gerilim:</text>
      <text x="443" y="131" font-size="8" fill="#262626">Yeşil aklama &amp; bakım</text>

      <rect x="574" y="34" width="128" height="118" rx="2" fill="#111111" stroke="#000000" stroke-width="1.3"/>
      <text x="582" y="52" font-size="10" font-weight="700" fill="#ffffff">5. Biyo-Spekülasyon</text>
      <text x="582" y="68" font-size="8.8" font-weight="700" fill="#ffffff">Etik &amp; Biyo-Hesaplama</text>
      <text x="582" y="84" font-size="8.2" fill="#d4d4d4">Yarı-canlı &amp; organoid</text>
      <text x="582" y="97" font-size="8.2" fill="#d4d4d4">Ginsberg, Catts, CL1</text>
      <text x="582" y="118" font-size="8.1" font-weight="700" fill="#ffffff">Gerilim:</text>
      <text x="582" y="131" font-size="8" fill="#d4d4d4">FBS, rıza, ötanazi</text>
    </g>
    <text x="18" y="172" font-family="Manrope, Arial, sans-serif" font-size="8.3" fill="#404040">Sıralama tarihsel kaçınılmazlık veya puan değildir; malzeme ve anlam katmanlarını karşılaştıran özgün ders şemasıdır.</text>
  </svg>
  <figcaption><strong>Şekil 3.</strong> Ortogonal makineden Luigi Colani'nin biyodinamik biçimlerine, canlı malzeme ekolojisine ve eleştirel biyo-hesaplama etiğine uzanan beş aşamalı Biçim–Yaşam Anlamsal Gradyanı.</figcaption>
</figure>`,

  '4': `
<figure class="report-figure">
  <svg viewBox="0 0 720 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="fig4-t fig4-d">
    <title id="fig4-t">Genişletilmiş Biyo-Morfogenez, Yaşayan Nesneler ve Biyolojik Hesaplama Atlası</title>
    <desc id="fig4-d">Haeckel ve Thompson morfoloji geleneğinden Colani/Lovegrove biyodinamik biçimine, Formafantasma/Collet/Chieza/Karana yaşayan nesne ve İstanbul Tasarım Bienali bağlamına, oradan Adamatzky mantar elektroniği ile organoid biyolojik hesaplamaya uzanan dört eksenli harita.</desc>
    <rect x="0" y="0" width="720" height="220" rx="6" fill="#000000" stroke="#000000" stroke-width="1.2"/>
    <text x="18" y="23" font-family="MuseoModerno, Arial, sans-serif" font-size="10.2" font-weight="700" fill="#ffffff" letter-spacing="0.04em">GENİŞLETİLMİŞ BİYO-TASARIM &amp; SPEKÜLATİF MİMARİ ATLASI (1899–2026)</text>

    <g fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1">
      <line x1="176" y1="112" x2="192" y2="112" stroke-dasharray="3 2"/>
      <line x1="352" y1="112" x2="368" y2="112" stroke-dasharray="3 2"/>
      <line x1="528" y1="112" x2="544" y2="112" stroke-dasharray="3 2"/>
      <circle cx="678" cy="18" r="9" stroke="rgba(255,255,255,0.5)"/>
      <circle cx="678" cy="18" r="4" stroke="rgba(255,255,255,0.75)"/>
      <line x1="666" y1="18" x2="690" y2="18"/>
      <line x1="678" y1="6" x2="678" y2="30"/>
    </g>

    <g font-family="Manrope, Arial, sans-serif">
      <rect x="18" y="38" width="158" height="148" rx="6" fill="#0a0a0a" stroke="#ffffff" stroke-width="1"/>
      <text x="28" y="56" font-family="MuseoModerno, Arial, sans-serif" font-size="9.6" font-weight="700" fill="#ffffff">1. Morfogenez</text>
      <text x="28" y="72" font-size="8.2" fill="#d4d4d4" font-weight="700">Haeckel (1899–1904)</text>
      <text x="28" y="84" font-size="7.8" fill="#a3a3a3">Radyolarya &amp; koyu levhalar</text>
      <text x="28" y="102" font-size="8.2" fill="#d4d4d4" font-weight="700">D'Arcy Thompson (1917)</text>
      <text x="28" y="114" font-size="7.8" fill="#a3a3a3">On Growth and Form yasaları</text>
      <text x="28" y="132" font-size="8.2" fill="#d4d4d4" font-weight="700">Colani &amp; Lovegrove</text>
      <text x="28" y="144" font-size="7.8" fill="#a3a3a3">Biyodinamik eğri vs. L1 kabuk</text>
      <text x="28" y="168" font-size="7.6" fill="#ffffff" font-weight="700">Odak: Geometri &amp; akışkanlık</text>

      <rect x="194" y="38" width="158" height="148" rx="6" fill="#0a0a0a" stroke="#ffffff" stroke-width="1"/>
      <text x="204" y="56" font-family="MuseoModerno, Arial, sans-serif" font-size="9.6" font-weight="700" fill="#ffffff">2. Büyütülen Madde</text>
      <text x="204" y="72" font-size="8.2" fill="#d4d4d4" font-weight="700">Formafantasma (2011)</text>
      <text x="204" y="84" font-size="7.8" fill="#a3a3a3">Botanica petrol-öncesi reçine</text>
      <text x="204" y="102" font-size="8.2" fill="#d4d4d4" font-weight="700">Carole Collet (2012–20)</text>
      <text x="204" y="114" font-size="7.8" fill="#a3a3a3">Biolace &amp; Grow-made dantel</text>
      <text x="204" y="132" font-size="8.2" fill="#d4d4d4" font-weight="700">Chieza · Armstrong · EcoLogic</text>
      <text x="204" y="144" font-size="7.8" fill="#a3a3a3">Bakteri boya, protosel, mikroalg</text>
      <text x="204" y="168" font-size="7.6" fill="#ffffff" font-weight="700">Odak: Sentetik üretim etiği</text>

      <rect x="370" y="38" width="158" height="148" rx="6" fill="#0a0a0a" stroke="#ffffff" stroke-width="1"/>
      <text x="380" y="56" font-family="MuseoModerno, Arial, sans-serif" font-size="9.6" font-weight="700" fill="#ffffff">3. Yaşayan Nesne &amp; Yer</text>
      <text x="380" y="72" font-size="8.2" fill="#d4d4d4" font-weight="700">Karana vd. (2020) / DREAM</text>
      <text x="380" y="84" font-size="7.8" fill="#a3a3a3">Living Aesthetics &amp; Mutual Care</text>
      <text x="380" y="102" font-size="8.2" fill="#d4d4d4" font-weight="700">Orkan Telhan (2016 / 2020)</text>
      <text x="380" y="114" font-size="7.8" fill="#a3a3a3">3. &amp; 5. İstanbul Tasarım Bienali</text>
      <text x="380" y="132" font-size="8.2" fill="#d4d4d4" font-weight="700">Simit Diyeti &amp; Bostan Florası</text>
      <text x="380" y="144" font-size="7.8" fill="#a3a3a3">Mikrobiyom &amp; kozmopolitik gıda</text>
      <text x="380" y="168" font-size="7.6" fill="#ffffff" font-weight="700">Odak: Bakım emeği &amp; rıza</text>

      <rect x="546" y="38" width="156" height="148" rx="6" fill="#ffffff" stroke="#ffffff" stroke-width="1.2"/>
      <text x="556" y="56" font-family="MuseoModerno, Arial, sans-serif" font-size="9.6" font-weight="700" fill="#000000">4. Mantar &amp; Organoid</text>
      <text x="556" y="72" font-size="8.2" fill="#111111" font-weight="700">Adamatzky / FUNGAR (2022–25)</text>
      <text x="556" y="84" font-size="7.8" fill="#404040">Mantar elektroniği &amp; rezervuar</text>
      <text x="556" y="102" font-size="8.2" fill="#111111" font-weight="700">Cortical Labs CL1 (2025)</text>
      <text x="556" y="114" font-size="7.8" fill="#404040">DishBrain &amp; insan nöronları</text>
      <text x="556" y="132" font-size="8.2" fill="#111111" font-weight="700">Nuffield (2026) &amp; Ben-Ary</text>
      <text x="556" y="144" font-size="7.8" fill="#404040">Islak yazılım yönetim etikleri</text>
      <text x="556" y="168" font-size="7.6" fill="#000000" font-weight="700">Odak: Ahlaki statü &amp; ret</text>
    </g>

    <text x="18" y="205" font-family="Manrope, Arial, sans-serif" font-size="8" fill="#d4d4d4">Özgün YTÜ ILT_3811 ders sentezi (v3): Tarihsel zorunluluk iddiası olmadan malzeme, bakım ve bilişim eşiklerini ilişkilendirir.</text>
  </svg>
  <figcaption><strong>Şekil 4.</strong> Genişletilmiş araştırma sentezi: Biyolojik morfogenezden yaşayan nesne ekolojilerine, İstanbul Tasarım Bienali mikrobiyal çalışmalarına ve mantar/organoid hesaplamasına dört eksenli bakış.</figcaption>
</figure>`
};

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function inlineMd(text) {
  const placeholders = [];
  const stash = (html) => {
    const token = `\uE000TOK${placeholders.length}\uE001`;
    placeholders.push(html);
    return token;
  };
  let work = text;
  // Stash inline code first
  work = work.replace(/`([^`]+)`/g, (_, c) => stash(`<code>${escapeHtml(c)}</code>`));
  // Stash markdown links [label](url)
  work = work.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) => stash(`<a href="${escapeHtml(url)}">${inlineMd(label)}</a>`));
  // Stash bare URLs
  work = work.replace(/(^|\s)(https?:\/\/[^\s<]+)/g, (_, lead, url) => `${lead}${stash(`<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>`)}`);

  let out = escapeHtml(work);
  // Bold+italic, bold (non-greedy across inner single asterisks), then italic
  out = out.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>');

  out = out.replace(/\uE000TOK(\d+)\uE001/g, (_, idx) => placeholders[Number(idx)]);
  return out;
}

function mdToHtml(md, ytuLogoSvg) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  // Extract title page metadata from top lines before first '---'
  let idx = 0;
  let title = '', subtitle = '';
  const metaLines = [];
  while (idx < lines.length && lines[idx].trim() !== '---') {
    const l = lines[idx].trim();
    if (l.startsWith('# ')) title = l.slice(2).trim();
    else if (l.startsWith('## ')) subtitle = l.slice(3).trim();
    else if (l) metaLines.push(l);
    idx++;
  }
  if (idx < lines.length && lines[idx].trim() === '---') idx++;

  const bodyParts = [];
  let inList = null; // 'ul' | 'ol'
  let inRefs = false;
  let paraBuf = [];

  const flushPara = () => {
    if (!paraBuf.length) return;
    const text = paraBuf.join(' ').trim();
    paraBuf = [];
    if (!text) return;
    const cls = inRefs ? (text.startsWith('*Not:') ? ' class="ref-note"' : ' class="apa-ref"') : '';
    bodyParts.push(`<p${cls}>${inlineMd(text)}</p>`);
  };

  const closeList = () => {
    if (inList) {
      bodyParts.push(`</${inList}>`);
      inList = null;
    }
  };

  for (let i = idx; i < lines.length; i++) {
    const raw = lines[i];
    const t = raw.trim();

    if (!t) {
      flushPara();
      closeList();
      continue;
    }
    if (t === '---') {
      flushPara();
      closeList();
      continue;
    }
    const figMatch = t.match(/^<!--\s*FIGURE:(\d+)\s*-->$/);
    if (figMatch) {
      flushPara();
      closeList();
      bodyParts.push(FIGURES[figMatch[1]] || '');
      continue;
    }
    if (t.startsWith('## ')) {
      flushPara();
      closeList();
      const h = t.slice(3).trim();
      inRefs = h.startsWith('8. Kaynakça');
      bodyParts.push(`<h2>${inlineMd(h)}</h2>`);
      continue;
    }
    if (t.startsWith('### ')) {
      flushPara();
      closeList();
      bodyParts.push(`<h3>${inlineMd(t.slice(4).trim())}</h3>`);
      continue;
    }
    if (t.startsWith('> ')) {
      flushPara();
      closeList();
      const qLines = [t.slice(2)];
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith('> ')) {
        i++;
        qLines.push(lines[i].trim().slice(2));
      }
      bodyParts.push(`<blockquote><p>${inlineMd(qLines.join(' '))}</p></blockquote>`);
      continue;
    }
    // Table
    if (t.startsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|/.test(lines[i + 1].trim())) {
      flushPara();
      closeList();
      const parseRow = (rowStr) => rowStr.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
      const headers = parseRow(t);
      i += 2; // skip separator
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      i--;
      const isNumTable = headers[0] === '#';
      const thead = `<thead><tr>${headers.map((h, ci) => `<th${isNumTable && ci === 0 ? ' class="num-col"' : ''}>${inlineMd(h)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${rows.map(r => `<tr>${r.map((c, ci) => `<td${isNumTable && ci === 0 ? ' class="num-col"' : ''}>${inlineMd(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
      bodyParts.push(`<div class="table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }
    // Lists
    const ulMatch = t.match(/^-\s+(.+)$/);
    const olMatch = t.match(/^\d+\.\s+(.+)$/);
    if (ulMatch || olMatch) {
      flushPara();
      const tag = ulMatch ? 'ul' : 'ol';
      if (inList && inList !== tag) closeList();
      if (!inList) {
        bodyParts.push(`<${tag}>`);
        inList = tag;
      }
      const itemText = (ulMatch ? ulMatch[1] : olMatch[1]);
      bodyParts.push(`<li>${inlineMd(itemText)}</li>`);
      continue;
    }
    // Continuation of numbered list with indented bullets ("   - ...")
    if (/^\s+-\s+/.test(raw) && inList) {
      bodyParts.push(`<li class="sub-item">${inlineMd(t.slice(2))}</li>`);
      continue;
    }

    paraBuf.push(t);
  }
  flushPara();
  closeList();

  const coverHtml = `
  <section class="cover-page">
    <div class="cover-inner">
      <div class="cover-brand-row">
        ${ytuLogoSvg}
        <svg class="cover-emblem" viewBox="0 0 220 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="obsArcGrad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stop-color="#4A79BB" />
              <stop offset="52%" stop-color="#FFC857" />
              <stop offset="100%" stop-color="#FF3E1F" />
            </linearGradient>
          </defs>
          <circle cx="110" cy="48" r="40" fill="none" stroke="url(#obsArcGrad)" stroke-width="1.6" stroke-opacity="0.9"/>
          <circle cx="110" cy="48" r="29" fill="none" stroke="#4A79BB" stroke-width="0.9" stroke-opacity="0.55" stroke-dasharray="3 3"/>
          <circle cx="110" cy="48" r="14" fill="none" stroke="#E6F1FF" stroke-width="1" stroke-opacity="0.8"/>
          <circle cx="110" cy="48" r="3" fill="#FFC857"/>
          <line x1="22" y1="48" x2="198" y2="48" stroke="#2B2F3D" stroke-width="0.8"/>
          <circle cx="110" cy="8" r="2.2" fill="#FFC857"/>
          <circle cx="70" cy="48" r="2" fill="#7BB3FF"/>
          <circle cx="150" cy="48" r="2" fill="#FF6B4A"/>
        </svg>
      </div>
      <p class="uni-line">YILDIZ TEKNİK ÜNİVERSİTESİ · SANAT VE TASARIM FAKÜLTESİ</p>
      <h1>${inlineMd(title)}</h1>
      <p class="subtitle">${inlineMd(subtitle)}</p>
      <div class="cover-rule"></div>
      <div class="cover-meta">
        ${metaLines.map(m => `<p>${inlineMd(m)}</p>`).join('\n')}
      </div>
    </div>
  </section>`;

  return { coverHtml, bodyHtml: bodyParts.join('\n') };
}

const md = await fs.readFile(MD_PATH, 'utf8');
const ytuLogoSvg = await fs.readFile(path.join(ROOT, 'images', 'ytu-logo.svg'), 'utf8');
const { coverHtml, bodyHtml } = mdToHtml(md, ytuLogoSvg);

const exoB64 = (await fs.readFile(path.join(ROOT, 'fonts', 'Exo2.ttf'))).toString('base64');
const manropeB64 = (await fs.readFile(path.join(ROOT, 'fonts', 'Manrope.ttf'))).toString('base64');

const fullHtml = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>Spekülatif Tasarım — Araştırma Raporu (ILT_3811)</title>
<style>
  @font-face {
    font-family: 'Exo 2';
    src: url(data:font/ttf;base64,${exoB64}) format('truetype');
    font-weight: 100 900;
  }
  @font-face {
    font-family: 'Manrope';
    src: url(data:font/ttf;base64,${manropeB64}) format('truetype');
    font-weight: 200 800;
  }
  @page {
    size: A4;
    margin: 22mm 20mm 22mm 20mm;
  }
  @page :first {
    margin: 0;
  }
  * { box-sizing: border-box; }
  body {
    font-family: 'Manrope', Georgia, serif;
    font-size: 9.9pt;
    line-height: 1.5;
    font-variant-ligatures: none;
    color: #0B1220;
    margin: 0;
    padding: 0;
    background: #ffffff;
  }
  .cover-page {
    page-break-after: always;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 297mm;
    padding: 20mm;
    background: radial-gradient(circle at 50% 42%, #12172A 0%, #07070A 72%);
    color: #E6F1FF;
    text-align: center;
  }
  .report-body {
    width: 100%;
    max-width: 164mm;
  }
  .cover-inner {
    max-width: 162mm;
    margin: 0 auto;
    border: 1.2px solid #2B2F3D;
    border-radius: 14px;
    padding: 18mm 14mm;
    background: rgba(11, 14, 24, 0.88);
  }
  .cover-brand-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 18px;
    margin-bottom: 18px;
  }
  .cover-brand-row svg:first-child {
    width: 58px;
    height: 58px;
    flex-shrink: 0;
  }
  .cover-emblem {
    width: 160px;
    height: 70px;
    display: block;
  }
  .uni-line {
    font-family: 'Exo 2', 'Manrope', sans-serif;
    font-size: 8.2pt;
    letter-spacing: 0.12em;
    border: 1px solid #4A79BB;
    background: rgba(26, 31, 51, 0.85);
    color: #E6F1FF;
    display: inline-block;
    padding: 5px 14px;
    border-radius: 999px;
    font-weight: 500;
    margin-bottom: 18px;
  }
  .cover-page h1 {
    font-family: 'Exo 2', sans-serif;
    font-size: 25pt;
    font-weight: 300;
    letter-spacing: -0.02em;
    margin: 0 0 12px;
    color: #E6F1FF;
  }
  .cover-page .subtitle {
    font-family: 'Manrope', sans-serif;
    font-size: 11.6pt;
    font-weight: 400;
    line-height: 1.48;
    margin: 0 auto 20px;
    color: #8FA3BF;
  }
  .cover-rule {
    width: 68mm;
    height: 1.5px;
    background: linear-gradient(90deg, #4A79BB, #FFC857, #FF3E1F);
    margin: 0 auto 20px;
  }
  .cover-meta p {
    font-size: 10pt;
    line-height: 1.62;
    margin: 4px 0;
    color: #D2DFEE;
    text-align: center;
  }
  h2 {
    font-family: 'Exo 2', 'Manrope', sans-serif;
    font-size: 12.8pt;
    font-weight: 500;
    color: #0B1220;
    letter-spacing: -0.015em;
    margin: 20px 0 8px;
    padding-bottom: 4px;
    border-bottom: 1.5px solid #1E293B;
    break-after: avoid;
    page-break-after: avoid;
  }
  h3 {
    font-family: 'Exo 2', 'Manrope', sans-serif;
    font-size: 10.8pt;
    font-weight: 500;
    color: #1E293B;
    margin: 14px 0 6px;
    break-after: avoid;
    page-break-after: avoid;
  }
  p {
    margin: 0 0 8.5px;
    text-align: left;
  }
  ul, ol {
    margin: 6px 0 10px;
    padding-left: 20px;
  }
  li {
    margin: 4px 0;
    text-align: left;
  }
  li.sub-item {
    margin-left: 16px;
    list-style-type: disc;
  }
  blockquote {
    margin: 10px 14px;
    padding: 8px 12px;
    background: #f5f5f5;
    border: 1px solid #111111;
    border-radius: 2px;
    break-inside: avoid;
  }
  blockquote p {
    margin: 0;
    font-style: italic;
    text-align: left;
  }
  code {
    font-family: Consolas, monospace;
    font-size: 8.8pt;
    background: #f0f0f0;
    border: 0.5px solid #d4d4d4;
    padding: 1px 4px;
    border-radius: 2px;
  }
  a {
    color: #000000;
    text-decoration: underline;
    overflow-wrap: anywhere;
  }
  .table-wrap {
    margin: 10px 0 14px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 8.4pt;
    line-height: 1.36;
  }
  thead {
    display: table-header-group;
  }
  tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }
  th, td {
    border: 1px solid #c4c4c4;
    padding: 5px 6px;
    vertical-align: top;
    text-align: left;
    overflow-wrap: break-word;
    word-break: normal;
  }
  th.num-col, td.num-col {
    width: 28px;
    min-width: 28px;
    white-space: nowrap;
    text-align: center;
  }
  th {
    background: #111111;
    color: #ffffff;
    border-color: #111111;
    font-weight: 700;
  }
  .report-figure {
    margin: 12px 0 14px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .report-figure svg {
    width: 100%;
    height: auto;
    display: block;
  }
  .report-figure figcaption {
    font-family: Arial, Helvetica, sans-serif;
    font-size: 8.6pt;
    line-height: 1.38;
    color: #262626;
    margin-top: 5px;
    text-align: left;
  }
  .ref-note {
    font-size: 9.2pt;
    font-style: italic;
    color: #404040;
    margin-bottom: 10px;
    text-align: left;
  }
  .apa-ref {
    padding-left: 22px;
    text-indent: -22px;
    margin: 0 0 6px;
    font-size: 9.4pt;
    line-height: 1.42;
    text-align: left;
    overflow-wrap: anywhere;
    break-inside: avoid;
  }
</style>
</head>
<body>
${coverHtml}
<main class="report-body">
${bodyHtml}
</main>
</body>
</html>`;

await fs.mkdir(path.dirname(HTML_DEBUG), { recursive: true });
await fs.writeFile(HTML_DEBUG, fullHtml, 'utf8');

const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Users\\shyle\\AppData\\Local\\ms-playwright\\chromium-1254\\chrome-win64\\chrome.exe'
});

try {
  const page = await browser.newPage();
  await page.setContent(fullHtml, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: PDF_OUT,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: false
  });
  console.log('Generated raw monochrome PDF:', PDF_OUT);
} finally {
  await browser.close();
}

const pyStamp = `
import os, shutil, pymupdf
pdf_path = r'${PDF_OUT}'
tmp_path = pdf_path + '.stamped.pdf'
prev_dir = os.path.join(r'${ROOT}', 'studio', 'tmp', 'pdf_preview')
os.makedirs(prev_dir, exist_ok=True)
doc = pymupdf.open(pdf_path)
total = len(doc)
stray = []
for idx in range(total):
    p = doc[idx]
    txt = p.get_text()
    if '**' in txt:
        stray.append(idx + 1)
    if idx > 0:
        w = p.rect.width
        h = p.rect.height
        font_tr = os.path.join(r'${ROOT}', 'fonts', 'Manrope.ttf')
        p.draw_line((56, 36), (w - 56, 36), color=(0.7, 0.7, 0.7), width=0.5)
        p.insert_text((56, 30), 'YTÜ ILT_3811 · Tasarım Teorisi (2026 Güz) · Öğrenci No: 2308A025', fontsize=7.5, fontname='ManropeTR', fontfile=font_tr, color=(0.25, 0.25, 0.25))
        p.draw_line((56, h - 36), (w - 56, h - 36), color=(0.7, 0.7, 0.7), width=0.5)
        p.insert_text((w - 110, h - 24), f'Sayfa {idx + 1} / {total}', fontsize=7.5, fontname='ManropeTR', fontfile=font_tr, color=(0.25, 0.25, 0.25))
    pix = p.get_pixmap(dpi=144)
    pix.save(os.path.join(prev_dir, f'page-{idx+1:02d}.png'))
doc.save(tmp_path, garbage=4, deflate=True)
doc.close()
shutil.move(tmp_path, pdf_path)
print(f'Final academic PDF pages: {total} | Stray ** pages: {stray}')
`;
const stampOut = execFileSync('python', ['-'], { input: pyStamp, env: { ...process.env, PYTHONUTF8: '1' }, encoding: 'utf8' });
console.log(stampOut.trim());

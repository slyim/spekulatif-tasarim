<script setup lang="ts">
import { COURSE_META } from '../data/slidesData'

const emit = defineEmits<{ navigate: [path: string] }>()
</script>

<template>
  <div class="overview">
    <section class="cover">
      <div>
        <h1>Spekülatif<br />Tasarım</h1>
        <p>Bir gün kendi yiyeceğimizi evde yetiştirmek zorunda kalsak mutfağımız nasıl değişirdi?</p>
        <a class="obs-btn-primary" href="#/slides" @click.prevent="emit('navigate', '/slides')">Sunumu başlat</a>
      </div>
      <figure>
        <img :src="'./images/projects/kitchen.jpg'"  alt="Yemek masasının yanında bitki yetiştirme rafları bulunan Londra dairesi" />
        <figcaption>Superflux, <a href="https://superflux.in/work/mitigation-of-shock/">Mitigation of Shock (London)</a>, 2017–2019</figcaption>
      </figure>
    </section>

    <section id="rapor">
      <h2>Kaynaklar</h2>
      <div class="links">
        <a href="#/ruya">Bu rüya kimin? (Canlı sınıf etkinliği)</a>
        <a href="./sources/ortak-ruya.html">Rüya atölyesi (elle giriş)</a>
        <a href="./downloads/Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf">Araştırma raporu (PDF)</a>
        <a href="./sources/arastirma-raporu-tr.md">Rapor metni (Markdown)</a>
        <a href="#/slides?research=1" @click.prevent="emit('navigate', '/slides?research=1')">Araştırma arşivi (18 slayt)</a>
        <a href="./downloads/Spekulatif_Tasarim_Blooket_TR.csv" download>Blooket soruları (CSV)</a>
      </div>
    </section>
    <footer>{{ COURSE_META.course }} · {{ COURSE_META.term }} · {{ COURSE_META.instructor }} · {{ COURSE_META.studentNo }}</footer>
  </div>
</template>

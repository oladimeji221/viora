<script setup>
import { photo, store } from '../config'
const logo = `${import.meta.env.BASE_URL}brand/logo.webp`
</script>

<template>
  <section id="welcome" class="room grain welcome" v-reveal aria-labelledby="welcome-title">
    <span class="sconce s1" aria-hidden="true" /><span class="sconce s2" aria-hidden="true" />

    <div class="wrap">
      <div class="copy">
        <p class="eyebrow gold">Welcome to</p>
        <h2 id="welcome-title" class="word">
          <img :src="logo" alt="Viora Luxury Hub Ltd · Luxury Redefined by Grace" width="475" height="560" />
        </h2>
        <p class="script hello">A Study in Elegance</p>
        <p class="lead">
          Discover pieces chosen to bring a touch of elegance to your everyday moments and special occasions.
          At Viora Luxury, every detail is an opportunity to express your personal style with beauty, confidence and grace.
        </p>

        <ul class="promises">
          <li>
            <svg viewBox="0 0 24 24"><path d="M7 4h10l3 4-8 12L4 8z M4 8h16 M9 4l3 16 3-16" /></svg>
            <span>Premium<br />Quality</span>
          </li>
          <li>
            <svg viewBox="0 0 24 24"><path d="M4 10h16v10H4z M3 7h18v3H3z M12 7v13 M12 7c-2-4-6-4-6-1s6 1 6 1 6 2 6-1-4-3-6 1" /></svg>
            <span>Perfect for<br />Gifting</span>
          </li>
          <li>
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /><path d="M8.5 12.2l2.4 2.4 4.8-5" /></svg>
            <span>Expertly<br />Designed</span>
          </li>
        </ul>
      </div>

      <figure class="niche" aria-label="Featured piece">
        <div class="arch">
          <span class="beam" aria-hidden="true" />
          <img :src="photo(store.photos.welcomePhoto)" :srcset="`${photo(store.photos.welcomePhoto)} 640w, ${photo(store.photos.welcomePhoto, 'lg')} 1400w`" sizes="(max-width: 800px) 70vw, 34vw" alt="Featured Viora Luxury piece" />
        </div>
        <div class="plinth" />
        <figcaption><span class="script">Select &amp;</span> Order today</figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
.welcome {
  display: grid; place-items: center;
  background:
    radial-gradient(60% 50% at 75% 45%, rgba(173, 120, 60, .22), transparent 70%),
    radial-gradient(50% 40% at 15% 20%, rgba(173, 120, 60, .12), transparent 70%),
    repeating-linear-gradient(90deg, transparent 0 calc(25% - 1px), rgba(207,174,103,.05) calc(25% - 1px) 25%),
    linear-gradient(#17110d, #0d0a08);
}
.wrap {
  position: relative; z-index: 1;
  width: min(1180px, 92vw); padding: 12svh 0 8svh;
  display: grid; grid-template-columns: 1.1fr .9fr; gap: clamp(28px, 6vw, 90px); align-items: center;
}
.gold { color: var(--gold); margin: 0 0 .4rem; }
.word { position: relative; margin: .6rem 0 0; line-height: 0; }
.word img { width: clamp(220px, 24vw, 340px); height: auto; filter: drop-shadow(0 10px 30px rgba(0,0,0,.5)); }
.hello { margin: 1.4rem 0 .4rem; font-size: clamp(1.8rem, 3.6vw, 2.8rem); color: var(--gold); line-height: 1.1; }
.lead { max-width: 34em; color: var(--ivory-dim); font-size: clamp(.95rem, 1.2vw, 1.05rem); }

.promises { list-style: none; margin: 2.2rem 0 0; padding: 0; display: flex; }
.promises li {
  flex: 1; display: grid; justify-items: center; text-align: center; gap: .6rem; padding: 0 .6rem;
  font-size: .68rem; letter-spacing: .2em; text-transform: uppercase; color: var(--ivory-dim); line-height: 1.5;
}
.promises li + li { border-left: 1px solid rgba(207,174,103,.3); }
.promises svg { width: 30px; height: 30px; fill: none; stroke: var(--gold); stroke-width: 1.1; stroke-linejoin: round; }

/* arched display niche */
.niche { margin: 0; display: grid; justify-items: center; }
.arch {
  position: relative; width: min(100%, 420px); aspect-ratio: 3 / 4.2; overflow: hidden;
  border-radius: 999px 999px 6px 6px;
  background: radial-gradient(70% 60% at 50% 25%, #3a2a20, #120d0a);
  box-shadow: inset 0 0 60px rgba(0,0,0,.8), 0 0 0 1px rgba(207,174,103,.35), 0 0 0 10px #120e0b, 0 0 0 11px rgba(207,174,103,.25), 0 40px 80px -30px #000;
}
.arch img {
  width: 100%; height: 100%; object-fit: cover; object-position: 50% 40%;
  filter: brightness(.5) contrast(1.05);
  transform: scale(1.08); transition: filter 1.4s var(--ease) .2s, transform 3s var(--ease);
}
.welcome.is-in .arch img { filter: brightness(1) contrast(1.05); transform: scale(1); }
.beam {
  position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0; transition: opacity 1s .6s;
  background: linear-gradient(180deg, rgba(255,230,190,.18), transparent 45%);
}
.welcome.is-in .beam { opacity: 1; }
.plinth { width: min(110%, 470px); height: 16px; margin-top: -2px; background: linear-gradient(#f1e9dc, #a99c89); box-shadow: 0 20px 30px -10px #000; border-radius: 2px; }
figcaption { margin-top: 1.4rem; font-family: var(--serif); font-size: clamp(1.4rem, 2.4vw, 2rem); color: var(--ivory); }
figcaption .script { color: var(--gold); font-size: 1.3em; margin-right: .2em; }

.sconce { position: absolute; z-index: 0; top: 18%; width: 340px; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(closest-side, rgba(255, 196, 120, .14), transparent); pointer-events: none; }
.s1 { left: -120px; } .s2 { right: -80px; top: 55%; }

.copy > * { opacity: 0; transform: translateY(18px); transition: opacity 1s var(--ease), transform 1s var(--ease); }
.welcome.is-in .copy > * { opacity: 1; transform: none; }
.welcome.is-in .copy > :nth-child(2) { transition-delay: .1s; }
.welcome.is-in .copy > :nth-child(3) { transition-delay: .2s; }
.welcome.is-in .copy > :nth-child(4) { transition-delay: .35s; }
.welcome.is-in .copy > :nth-child(5) { transition-delay: .45s; }
.welcome.is-in .copy > :nth-child(6) { transition-delay: .6s; }

@media (max-width: 820px) {
  .wrap { grid-template-columns: 1fr; width: auto; margin: 0 var(--gutter); padding: calc(var(--header) + 36px) 0 var(--fab-space); gap: 44px; text-align: center; }
  .word img { width: min(64vw, 260px); margin: 0 auto; }
  .hello { margin-top: 1.6rem; }
  .lead { font-size: .95rem; line-height: 1.75; }
  .promises { margin-top: 2.4rem; }
  .promises li { padding: 0 .4rem; font-size: .6rem; letter-spacing: .16em; }
  figcaption { margin-top: 1.2rem; }
  .lead { margin-inline: auto; }
  .niche { order: 1; }
  .arch { width: min(62vw, 300px); }
  .plinth { width: min(70vw, 340px); }
}
</style>

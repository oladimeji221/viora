<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { photo, store } from '../config'
import Logo from './Logo.vue'

const el = ref(null)
const lit = ref(false)

const clamp = (n) => Math.min(1, Math.max(0, n))
const ease = (t) => t * t * (3 - 2 * t)
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

// ── scroll-driven door + walk-in (CSS vars written directly, no re-render) ──
let raf = 0
let progress = 0
function measure() {
  raf = 0
  const node = el.value
  if (!node) return
  const r = node.getBoundingClientRect()
  progress = clamp(-r.top / (r.height - window.innerHeight))
  const door = ease(clamp(progress / 0.45))
  const walk = ease(clamp((progress - 0.25) / 0.75))
  node.style.setProperty('--door', door.toFixed(4))
  node.style.setProperty('--zoom', (1 + walk * walk * 2.6).toFixed(4))
  node.style.setProperty('--veil', ease(clamp((progress - 0.5) / 0.4)).toFixed(4))
  node.style.setProperty('--hint', (1 - clamp(progress / 0.08)).toFixed(4))
}
const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure) }

// ── auto-entry: any scroll / swipe / key / tap plays the walk-in to Welcome ──
let playing = false
const entranceEnd = () => el.value.offsetTop + el.value.offsetHeight - window.innerHeight
const welcomeTop = () => document.getElementById('welcome').offsetTop

function glide(to, duration = 1500) {
  if (playing) return
  playing = true
  const from = window.scrollY
  const t0 = performance.now()
  const step = (now) => {
    const t = clamp((now - t0) / duration)
    window.scrollTo({ top: from + (to - from) * easeInOut(t), behavior: 'instant' })
    if (t < 1) requestAnimationFrame(step)
    else setTimeout(() => (playing = false), 450)
  }
  requestAnimationFrame(step)
}
const enter = () => glide(welcomeTop())
const leave = () => glide(0, 1400)

// true while the visitor is somewhere inside the entrance sequence
const inEntrance = () => window.scrollY < entranceEnd() - 2
// true when standing at the top of Welcome and about to scroll back out
const atWelcomeTop = () => Math.abs(window.scrollY - welcomeTop()) < 40

function intent(dir, e) {
  if (playing) { e?.cancelable && e.preventDefault(); return }
  if (dir > 0 && inEntrance()) { e?.cancelable && e.preventDefault(); enter() }
  else if (dir < 0 && (inEntrance() || atWelcomeTop()) && window.scrollY > 0) { e?.cancelable && e.preventDefault(); leave() }
}

const onWheel = (e) => { if (Math.abs(e.deltaY) > 2) intent(Math.sign(e.deltaY), e) }
let touchY = null
const onTouchStart = (e) => { touchY = e.touches[0].clientY }
const onTouchMove = (e) => {
  if (touchY == null) return
  const dy = touchY - e.touches[0].clientY
  if (playing || inEntrance() || (dy < 0 && atWelcomeTop())) {
    if (Math.abs(dy) > 10) { intent(Math.sign(dy), e); touchY = null }
    else if (e.cancelable && (playing || inEntrance())) e.preventDefault()
  }
}
const onKey = (e) => {
  if (e.target.closest?.('input, textarea, [role="dialog"]')) return
  const down = ['ArrowDown', 'PageDown', ' ', 'Spacebar'].includes(e.key)
  const up = ['ArrowUp', 'PageUp'].includes(e.key)
  if (down || up) intent(down ? 1 : -1, e)
}

const opts = { passive: false }
onMounted(() => {
  measure()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  window.addEventListener('wheel', onWheel, opts)
  window.addEventListener('touchstart', onTouchStart, { passive: true })
  window.addEventListener('touchmove', onTouchMove, opts)
  window.addEventListener('keydown', onKey)
  setTimeout(() => (lit.value = true), 250)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  window.removeEventListener('wheel', onWheel, opts)
  window.removeEventListener('touchstart', onTouchStart)
  window.removeEventListener('touchmove', onTouchMove, opts)
  window.removeEventListener('keydown', onKey)
})

const wordmark = `${import.meta.env.BASE_URL}brand/wordmark.webp`

const bokeh = Array.from({ length: 10 }, (_, i) => ({
  left: `${i * 10 + 3}%`,
  top: `${12 + ((i * 37) % 50)}%`,
  width: `${8 + ((i * 13) % 18)}px`,
  animationDuration: `${4 + i * 0.5}s`,
}))
</script>

<template>
  <section id="entrance" ref="el" class="entrance" :class="{ lit }" aria-label="Viora Luxury boutique entrance">
    <div class="stage">
      <div class="sky" aria-hidden="true"><span v-for="(b, n) in bokeh" :key="n" class="bokeh" :style="b" /></div>
      <div class="street" aria-hidden="true" />

      <div class="facade" @click="enter" role="button" tabindex="-1" aria-label="Step inside">
        <div class="cornice" />
        <header class="sign">
          <span class="sign-glow" aria-hidden="true" />
          <Logo class="sign-logo" />
          <h1 class="sr-only">Viora Luxury</h1>
          <img class="sign-word" :src="wordmark" alt="" aria-hidden="true" />
        </header>

        <div class="bays">
          <div class="window left">
            <div class="display">
              <span class="spot" />
              <img :src="photo(store.photos.windowLeft)" alt="Jewellery in the left shop window" />
              <span class="etch">Statement · Bridal</span>
              <span class="glass" />
            </div>
          </div>

          <div class="doorway">
            <span class="sconce l" /><span class="sconce r" />
            <div class="door">
              <div class="interior">
                <span class="chandelier" />
              </div>
              <div class="leaf l"><span class="pane" /><span class="pull" /></div>
              <div class="leaf r">
                <span class="pane" /><span class="pull" />
                <div class="open-sign" aria-hidden="true"><span class="string" /><span class="plate">Open<small>Order on WhatsApp</small></span></div>
              </div>
            </div>
            <div class="step" />
          </div>

          <div class="window right">
            <div class="display">
              <span class="spot" />
              <img :src="photo(store.photos.windowRight)" alt="Jewellery in the right shop window" />
              <span class="etch">Gifting · Everyday</span>
              <span class="glass" />
            </div>
          </div>
        </div>
      </div>

      <div class="tagline" aria-hidden="true">
        <span class="script">A Study in</span> <span class="eyebrow">Elegance</span>
      </div>

      <button class="hint" @click="enter">
        <span class="eyebrow">Tap or scroll to enter</span>
        <span class="chev" />
      </button>

      <div class="veil" aria-hidden="true" />
    </div>
  </section>
</template>

<style scoped>
.entrance { position: relative; height: 200vh; --door: 0; --zoom: 1; --veil: 0; --hint: 1; }
.stage {
  position: sticky; top: 0; height: 100svh; overflow: hidden;
  background: radial-gradient(120% 80% at 50% 0%, #1b1520 0%, #0b090d 55%, #060506 100%);
}

/* night sky + distant city lights */
.sky { position: absolute; inset: 0 0 30% 0; }
.bokeh {
  position: absolute;
  aspect-ratio: 1; border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 200, 120, 0.55), transparent 70%);
  opacity: 0.5;
  animation: twinkle 5s ease-in-out infinite alternate;
}
@keyframes twinkle { to { opacity: 0.15; } }

.street {
  position: absolute; left: 0; right: 0; bottom: 0; height: 16svh;
  background:
    radial-gradient(40% 70% at 50% 0%, rgba(255, 196, 110, 0.28), transparent 70%),
    repeating-linear-gradient(90deg, transparent 0 119px, rgba(255, 255, 255, 0.03) 119px 120px),
    linear-gradient(#1a1512, #0b0908);
  border-top: 1px solid rgba(255, 220, 160, 0.08);
}

/* the building front */
.facade {
  position: absolute; left: 50%; bottom: 16svh;
  width: min(1120px, 96vw); height: min(76svh, 820px);
  translate: -50% 0; cursor: pointer;
  display: grid; grid-template-rows: auto auto 1fr;
  background:
    linear-gradient(90deg, rgba(0,0,0,.35), transparent 8%, transparent 92%, rgba(0,0,0,.35)),
    repeating-linear-gradient(0deg, transparent 0 59px, rgba(255,255,255,.035) 59px 60px),
    linear-gradient(#24201d, #171412);
  box-shadow: 0 40px 80px -20px rgba(0,0,0,.9);
  transform-origin: 50% 74%;
  transform: scale(var(--zoom));
  will-change: transform;
}
.cornice { height: clamp(10px, 2svh, 22px); background: linear-gradient(#3a332d, #1d1916); border-bottom: 2px solid #8c6c33; }

.sign {
  position: relative; text-align: center;
  margin: clamp(10px, 2.2svh, 26px) auto clamp(10px, 2.6svh, 30px);
  padding: clamp(10px, 2svh, 22px) clamp(28px, 6vw, 80px) clamp(8px, 1.6svh, 16px);
  background: linear-gradient(#0c0a09, #050404);
  border: 1px solid #6e5427;
  box-shadow: inset 0 0 0 4px #0c0a09, inset 0 0 0 5px rgba(207,174,103,.35), 0 18px 40px -10px #000;
}
.sign-glow {
  position: absolute; inset: -40% -20%;
  background: radial-gradient(closest-side, rgba(255, 205, 120, .28), transparent);
  opacity: 0; transition: opacity 1.6s var(--ease) .3s; pointer-events: none;
}
.lit .sign-glow { opacity: 1; animation: flicker 2.4s steps(1) .2s 1; }
@keyframes flicker { 0%{opacity:0} 8%{opacity:1} 12%{opacity:.2} 18%{opacity:1} 22%{opacity:.4} 30%,100%{opacity:1} }
.sign-logo { width: clamp(26px, 4svh, 44px); margin: 0 auto 2px; opacity: 0; transition: opacity 1s .9s; }
.sign-word {
  margin: 0; font-family: var(--serif); font-weight: 400; line-height: 1;
  display: block; height: clamp(44px, 9svh, 96px); width: auto; margin: 0 auto;
  opacity: .25; transition: opacity 1.2s var(--ease) .5s, filter 1.2s .5s;
}
.sign-sub {
  margin: 4px 0 0; font-family: var(--serif); color: var(--gold);
  font-size: clamp(.62rem, 1.5svh, .9rem); letter-spacing: .5em; opacity: .25; transition: opacity 1.2s .8s;
}
.lit .sign-word, .lit .sign-sub, .lit .sign-logo { opacity: 1; }
.lit .sign-word { filter: drop-shadow(0 0 18px rgba(255, 205, 120, .3)); }

.bays {
  display: grid; grid-template-columns: 1fr 1.05fr 1fr; gap: clamp(10px, 2.4vw, 34px);
  padding: 0 clamp(10px, 3vw, 44px); align-items: end; min-height: 0;
}

/* display windows */
.window {
  height: 100%; max-height: 62svh; align-self: end; margin-bottom: clamp(30px, 8svh, 88px);
  padding: clamp(5px, .8vw, 10px);
  background: linear-gradient(135deg, #b8924b, #6d5226 45%, #c9a35a 70%, #7a5c2a);
  box-shadow: 0 20px 40px -14px #000;
}
.display { position: relative; height: 100%; overflow: hidden; background: radial-gradient(90% 70% at 50% 30%, #2a1a14, #0a0706 80%); }
.display img {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  -webkit-mask-image: radial-gradient(85% 75% at 50% 45%, #000 50%, transparent 100%);
  mask-image: radial-gradient(85% 75% at 50% 45%, #000 50%, transparent 100%);
  filter: brightness(.35) saturate(.8);
  transition: filter 1.6s var(--ease) 1s;
}
.lit .display img { filter: brightness(1) saturate(1.05); }
.spot {
  position: absolute; inset: 0; z-index: 2; pointer-events: none;
  background: conic-gradient(from 180deg at 50% -8%, transparent 160deg, rgba(255,230,180,.18) 172deg, rgba(255,230,180,.28) 180deg, rgba(255,230,180,.18) 188deg, transparent 200deg);
  opacity: 0; transition: opacity 1.2s 1.1s;
}
.lit .spot { opacity: 1; }
.etch {
  position: absolute; top: 6%; left: 0; right: 0; z-index: 3; text-align: center;
  font-family: var(--serif); font-style: italic; color: var(--gold);
  font-size: clamp(.62rem, 1.6svh, 1rem); letter-spacing: .12em; text-shadow: 0 1px 0 rgba(0,0,0,.6);
}
.glass {
  position: absolute; inset: 0; z-index: 4; pointer-events: none;
  background:
    linear-gradient(115deg, transparent 30%, rgba(255,255,255,.10) 38%, transparent 46%, transparent 62%, rgba(255,255,255,.05) 66%, transparent 70%),
    linear-gradient(transparent 70%, rgba(255,200,130,.06));
}

/* doorway */
.doorway { position: relative; height: 100%; display: grid; grid-template-rows: 1fr auto; padding-top: clamp(4px, 2svh, 20px); }
.door {
  position: relative; height: 100%; perspective: 1400px;
  border: clamp(4px, .7vw, 9px) solid #a8843f;
  border-bottom: 0;
  background: #000;
  box-shadow: inset 0 0 0 1px #000, 0 0 0 1px #4d3a1b;
}
.interior {
  position: absolute; inset: 0; display: grid; place-items: center;
  background:
    radial-gradient(60% 45% at 50% 30%, rgba(255, 214, 150, .95), rgba(210, 150, 80, .5) 45%, transparent 75%),
    radial-gradient(90% 60% at 50% 100%, #5b3d22, #1b120b);
}
.interior img {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  opacity: .9;
}
.interior::after { content: ''; position: absolute; inset: 0; background: radial-gradient(70% 50% at 50% 25%, rgba(255,214,150,.55), transparent 70%), linear-gradient(transparent 55%, rgba(40,24,12,.85)); }
.interior .script { position: relative; z-index: 2; margin: 55% 0 0; font-size: clamp(1.4rem, 4svh, 2.6rem); color: #f7e6ad; text-shadow: 0 2px 12px rgba(0,0,0,.6); opacity: var(--door); }
.chandelier {
  position: absolute; z-index: 1; top: 8%; left: 50%; width: 46%; aspect-ratio: 2; translate: -50% 0;
  background: radial-gradient(closest-side, #fff8e6, rgba(255,230,170,.6) 40%, transparent);
}
.leaf {
  position: absolute; top: 0; bottom: 0; width: 50%;
  background: linear-gradient(#1a1410, #0d0a08);
  border: clamp(4px, .6vw, 8px) solid #b48f48;
  backface-visibility: hidden;
}
.leaf.l { left: 0; transform-origin: 0 50%; transform: rotateY(calc(var(--door) * -100deg)); }
.leaf.r { right: 0; transform-origin: 100% 50%; transform: rotateY(calc(var(--door) * 100deg)); }
.pane {
  position: absolute; inset: 6% 8%;
  background:
    linear-gradient(120deg, transparent 35%, rgba(255,255,255,.14) 42%, transparent 50%),
    radial-gradient(80% 50% at 50% 30%, rgba(255,214,150,.42), rgba(120,80,40,.18) 60%, rgba(0,0,0,.4));
  border: 1px solid rgba(207,174,103,.4);
}
.pull {
  position: absolute; top: 34%; height: 32%; width: clamp(4px, .5vw, 7px); border-radius: 4px;
  background: linear-gradient(90deg, #7a5a24, #f2d996, #8c6a2c);
  box-shadow: 0 0 10px rgba(255,210,140,.3);
}
.leaf.l .pull { right: 10%; }
.leaf.r .pull { left: 10%; }

.open-sign { position: absolute; top: 14%; left: 50%; translate: -50% 0; display: grid; justify-items: center; transform-origin: 50% 0; animation: swing 5s ease-in-out infinite; }
.open-sign .string { width: 40%; height: clamp(10px, 2svh, 18px); border: 1px solid #c9a35a; border-bottom: 0; border-radius: 40% 40% 0 0; }
.open-sign .plate {
  display: grid; text-align: center; padding: .35em .8em .4em; background: #f3ead6; color: #1d150c;
  font-family: var(--serif); font-size: clamp(.7rem, 1.9svh, 1.1rem); font-weight: 600; letter-spacing: .2em; text-transform: uppercase; line-height: 1.1;
  border-radius: 3px; box-shadow: 0 6px 14px rgba(0,0,0,.5);
}
.open-sign small { font-family: var(--sans); font-size: .48em; letter-spacing: .14em; font-weight: 500; color: #7a5a24; margin-top: 2px; }
@keyframes swing { 0%,100% { rotate: -3deg; } 50% { rotate: 3deg; } }

.step {
  height: clamp(10px, 1.8svh, 18px); margin: 0 -12%;
  background: linear-gradient(#efe7da, #b9ad9c); box-shadow: 0 6px 14px rgba(0,0,0,.6);
}
.sconce {
  position: absolute; top: 18%; width: clamp(6px, .8vw, 10px); height: clamp(22px, 4svh, 40px);
  background: linear-gradient(#e7c983, #8a6a2c); border-radius: 3px;
}
.sconce::after {
  content: ''; position: absolute; left: 50%; top: 0; width: clamp(80px, 14vw, 170px); aspect-ratio: 1; translate: -50% -40%;
  background: radial-gradient(closest-side, rgba(255,210,140,.38), transparent); pointer-events: none;
  opacity: 0; transition: opacity 1.5s 1.3s;
}
.lit .sconce::after { opacity: 1; }
.sconce.l { left: calc(-1 * clamp(10px, 1.6vw, 22px)); }
.sconce.r { right: calc(-1 * clamp(10px, 1.6vw, 22px)); }

.tagline {
  position: absolute; left: 0; right: 0; top: clamp(8px, 3svh, 30px); text-align: center; z-index: 3;
  opacity: calc(var(--hint) * .9); color: var(--ivory-dim); display: none;
}

.hint {
  position: absolute; left: 50%; bottom: 3svh; translate: -50% 0; z-index: 5;
  display: grid; justify-items: center; gap: 10px; background: none; border: 0; color: var(--ivory);
  opacity: var(--hint); pointer-events: auto;
}
.chev { width: 22px; height: 34px; border: 1px solid rgba(244,236,220,.55); border-radius: 12px; position: relative; }
.chev::after { content: ''; position: absolute; left: 50%; top: 7px; width: 3px; height: 7px; translate: -50% 0; border-radius: 2px; background: var(--gold); animation: wheel 1.8s infinite; }
@keyframes wheel { 0% { opacity: 0; transform: translateY(0); } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(12px); } }

.veil { position: absolute; inset: 0; z-index: 6; pointer-events: none; background: #16100c; opacity: var(--veil); }

@media (max-width: 640px) {
  .facade { height: 70svh; width: calc(100vw - 32px); bottom: 18svh; }
  .hint { bottom: max(4svh, env(safe-area-inset-bottom)); white-space: nowrap; }
  .hint .eyebrow { font-size: .64rem; letter-spacing: .28em; }
  .bays { grid-template-columns: .8fr 1.1fr .8fr; gap: 8px; padding: 0 8px; }
  .window { margin-bottom: 5svh; }
  .etch { display: none; }
}
@media (min-height: 760px) and (min-width: 900px) {
  .tagline { display: block; }
}
@media (prefers-reduced-motion: reduce) {
  .open-sign { animation: none; }
}
</style>

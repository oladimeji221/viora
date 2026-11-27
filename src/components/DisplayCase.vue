<script setup>
import { ref, computed, onMounted } from 'vue'
import { productsIn } from '../data/catalogue'
import { photo, currency, whatsappLink, store } from '../config'
import { useTray } from '../composables/useTray'

const props = defineProps({ c: Object, index: Number })
const { state, has } = useTray()

const items = computed(() => productsIn(props.c.id))
const shelf = ref(null)
const progress = ref(0)
const atStart = ref(true)
const atEnd = ref(false)

function view(p) {
  const d = p.detail?.[props.c.id]
  if (!d) return { img: p.images[0], style: {}, src: photo(p.images[0]) }
  return {
    img: d.img,
    src: photo(d.img, 'lg'),
    style: { objectPosition: d.focus, transformOrigin: d.focus, transform: `scale(${d.zoom || 1})` },
  }
}

function onShelfScroll() {
  const s = shelf.value
  const max = s.scrollWidth - s.clientWidth
  progress.value = max > 0 ? s.scrollLeft / max : 1
  atStart.value = s.scrollLeft < 8
  atEnd.value = s.scrollLeft > max - 8
}
function nudge(dir) {
  const s = shelf.value
  const step = s.querySelector('.piece')?.getBoundingClientRect().width || 300
  s.scrollBy({ left: dir * (step + 32), behavior: 'smooth' })
}
onMounted(onShelfScroll)

const ask = computed(() => whatsappLink(`Hello ${store.name}, I'm looking for ${props.c.title.toLowerCase()}. What do you have available?`))
const open = (p) => (state.viewing = { product: p, caseId: props.c.id })
const no = computed(() => String(props.index + 1).padStart(2, '0'))
</script>

<template>
  <section
    :id="c.id"
    class="room case"
    :class="c.tone"
    :style="{ '--velvet': c.velvet }"
    v-reveal
    :aria-labelledby="`${c.id}-title`"
  >
    <div class="velvet grain" aria-hidden="true" />

    <div class="track" aria-hidden="true">
      <span v-for="n in 4" :key="n" class="lamp" :style="{ '--n': n }"><i class="beam" /></span>
    </div>

    <header class="plaque">
      <p class="eyebrow caseno">Case {{ no }}</p>
      <h2 :id="`${c.id}-title`">{{ c.title }}</h2>
      <p class="intro">{{ c.intro }}</p>
    </header>

    <div class="vitrine">
      <div class="glass-edge" aria-hidden="true" />
      <div ref="shelf" class="shelf" :class="{ single: items.length < 3 }" @scroll.passive="onShelfScroll" tabindex="0" :aria-label="`${c.title}: ${items.length} pieces`">
        <article v-for="(p, i) in items" :key="p.code" class="piece" :style="{ '--d': i * 90 + 'ms' }">
          <button class="frame" @click="open(p)" :aria-label="`View ${p.name}`">
            <img
              :src="view(p).src"
              :srcset="`${photo(view(p).img)} 640w, ${photo(view(p).img, 'lg')} 1400w`"
              sizes="(max-width: 700px) 70vw, 380px"
              :style="view(p).style"
              :alt="p.name"
              loading="lazy"
              decoding="async"
            />
            <span class="sheen" aria-hidden="true" />
            <span v-if="has(p.code)" class="in-tray">In your tray</span>
            <span v-if="p.sold" class="sold">Sold</span>
          </button>

          <div class="tag" aria-hidden="true">
            <span class="hole" />
            <span class="code">{{ p.code }}</span>
            <span class="price">{{ currency(p.price) || 'Ask for price' }}</span>
          </div>

          <div class="cap">
            <h3>{{ p.name }}</h3>
            <button class="link" @click="open(p)">View piece</button>
          </div>
        </article>
        <a v-if="items.length < 3" class="piece reserved" :href="ask" target="_blank" rel="noopener" :style="{ '--d': items.length * 90 + 'ms' }">
          <span class="stand">
            <span class="card-note">
              <span class="eyebrow">Reserved for</span>
              <span class="script">new arrivals</span>
              <span class="small">Looking for something specific? Ask us on WhatsApp</span>
            </span>
          </span>
        </a>
      </div>
      <div class="glass-front" aria-hidden="true" />
      <div class="base" aria-hidden="true" />
    </div>

    <footer v-if="items.length > 1" class="controls">
      <button class="arrow" :disabled="atStart" @click="nudge(-1)" aria-label="Previous pieces">←</button>
      <div class="bar"><span :style="{ transform: `scaleX(${Math.max(progress, 0.06)})` }" /></div>
      <span class="eyebrow count">{{ items.length }} {{ items.length === 1 ? 'piece' : 'pieces' }}</span>
      <button class="arrow" :disabled="atEnd" @click="nudge(1)" aria-label="More pieces">→</button>
    </footer>
  </section>
</template>

<style scoped>
.case {
  --text: var(--ivory);
  --text-dim: var(--ivory-dim);
  --line: rgba(207, 174, 103, .35);
  --h: min(42svh, 92vw, 500px);
  display: flex; flex-direction: column; justify-content: center;
  padding: calc(64px + 4svh) 0 3svh; color: var(--text);
}
.case.light { --text: #22180f; --text-dim: rgba(34, 24, 15, .7); --line: rgba(120, 86, 34, .4); }

/* velvet back wall: soft pleats + pooled light */
.velvet {
  position: absolute; inset: 0; z-index: -2;
  background:
    radial-gradient(70% 55% at 50% 38%, color-mix(in srgb, var(--velvet), #fff 14%), transparent 75%),
    repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0, transparent 40px, rgba(255,255,255,.03) 80px, transparent 120px, rgba(0,0,0,.18) 160px),
    linear-gradient(180deg, color-mix(in srgb, var(--velvet), #000 35%), var(--velvet) 30%, color-mix(in srgb, var(--velvet), #000 45%));
}
.light .velvet::after { opacity: .5; mix-blend-mode: multiply; }

/* ceiling track lights */
.track {
  position: absolute; top: 60px; left: 8%; right: 8%; height: 8px; z-index: 0;
  display: flex; justify-content: space-around;
  border-bottom: 2px solid rgba(20, 16, 12, .9);
  background: linear-gradient(#2b241e, #0d0a08);
}
.lamp { position: relative; width: 16px; height: 26px; margin-top: 8px; background: linear-gradient(90deg, #6b5228, #e8cd8a, #7d5f2b); border-radius: 0 0 6px 6px; }
.beam {
  position: absolute; left: 50%; top: 22px; width: min(36vw, 520px); height: 92svh; translate: -50% 0;
  background: conic-gradient(from 180deg at 50% 0%, transparent 162deg, rgba(255, 236, 200, .16) 173deg, rgba(255, 240, 210, .26) 180deg, rgba(255, 236, 200, .16) 187deg, transparent 198deg);
  -webkit-mask-image: linear-gradient(#000 40%, transparent 95%);
  mask-image: linear-gradient(#000 40%, transparent 95%);
  pointer-events: none; opacity: 0;
}
.light .beam { filter: opacity(.6); }
.case.is-in .beam { animation: lights-on 1.4s steps(1) calc(var(--n) * 160ms) forwards; }
@keyframes lights-on { 0% { opacity: 0 } 10% { opacity: 1 } 16% { opacity: .2 } 24% { opacity: 1 } 30% { opacity: .5 } 40%, 100% { opacity: 1 } }

/* plaque */
.plaque { position: relative; z-index: 2; width: min(760px, 88vw); margin: 0 auto 2svh; text-align: center; }
.caseno { color: var(--gold); margin: 0; }
.light .caseno { color: #8a6626; }
h2 { margin: .25rem 0 .5rem; font-family: var(--serif); font-weight: 400; font-size: clamp(2rem, 5.2vw, 3.6rem); line-height: 1.05; letter-spacing: .01em; }
.intro { margin: 0 auto; max-width: 40em; font-size: clamp(.9rem, 1.15vw, 1rem); color: var(--text-dim); }

/* glass vitrine */
.vitrine { position: relative; z-index: 1; }
.glass-edge { height: 3px; margin: 0 2vw; background: linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent); opacity: .6; }
.shelf {
  display: flex; gap: clamp(22px, 3vw, 40px);
  overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory;
  padding: 2.5svh max(6vw, calc(50vw - 600px)) 5svh;
  scrollbar-width: none;
}
.shelf::-webkit-scrollbar { display: none; }
.shelf.single { justify-content: safe center; }

.piece {
  position: relative; flex: 0 0 auto; scroll-snap-align: center;
  opacity: 0; transform: translateY(24px);
  transition: opacity .9s var(--ease) calc(var(--d) + .4s), transform .9s var(--ease) calc(var(--d) + .4s);
}
.case.is-in .piece { opacity: 1; transform: none; }

.frame {
  position: relative; display: block; padding: 0; border: 0; overflow: hidden;
  height: var(--h); aspect-ratio: 4 / 5; border-radius: 3px;
  background: #0b0908;
  box-shadow: 0 30px 50px -24px rgba(0,0,0,.85), 0 0 0 1px rgba(255,255,255,.06);
}
@media (min-width: 900px) and (hover: hover) {
  .frame { -webkit-box-reflect: below 6px linear-gradient(transparent 78%, rgba(255,255,255,.16)); }
}
.light .frame { box-shadow: 0 30px 50px -26px rgba(60,40,20,.6), 0 0 0 1px rgba(0,0,0,.08); }
.frame img { width: 100%; height: 100%; object-fit: cover; transition: scale 1.2s var(--ease), filter .6s; }
.frame:hover img { scale: 1.06; }
.sheen {
  position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(115deg, transparent 35%, rgba(255,255,255,.16) 45%, transparent 55%);
  transform: translateX(-100%); transition: transform 1.1s var(--ease);
}
.frame:hover .sheen { transform: translateX(100%); }
.in-tray, .sold {
  position: absolute; left: 10px; top: 10px; padding: .3em .7em; border-radius: 99px;
  font-size: .62rem; letter-spacing: .16em; text-transform: uppercase;
  background: rgba(11,9,8,.85); color: var(--gold); border: 1px solid rgba(207,174,103,.5);
}
.sold { left: auto; right: 10px; color: #f0b6a8; border-color: rgba(240,182,168,.5); }

/* hanging price tag */
.tag {
  position: absolute; right: -14px; top: 14%; z-index: 3;
  display: grid; justify-items: center; gap: 1px;
  padding: 14px 10px 8px; min-width: 86px;
  background: linear-gradient(#fbf5e8, #efe4cf); color: #2a1e12;
  clip-path: polygon(14% 0, 86% 0, 100% 14%, 100% 100%, 0 100%, 0 14%);
  transform-origin: 50% -14px; rotate: 7deg;
  filter: drop-shadow(0 8px 10px rgba(0,0,0,.45));
  transition: rotate .6s var(--ease);
}
.piece::after {
  /* string from frame corner to the tag */
  content: ''; position: absolute; right: 28px; top: calc(14% - 22px); width: 1px; height: 30px; z-index: 2;
  background: linear-gradient(#cfae67, #8a6a2c);
}
.piece:hover .tag { animation: tag-swing 1.4s var(--ease); }
@keyframes tag-swing { 0% { rotate: 7deg } 25% { rotate: -6deg } 50% { rotate: 4deg } 75% { rotate: -1deg } 100% { rotate: 7deg } }
.hole { position: absolute; top: 5px; width: 6px; height: 6px; border-radius: 50%; background: rgba(0,0,0,.25); box-shadow: inset 0 1px 1px rgba(0,0,0,.4); }
.code { font-size: .56rem; letter-spacing: .14em; color: #8a6626; font-weight: 500; }
.price { font-family: var(--serif); font-size: 1.05rem; font-weight: 600; white-space: nowrap; }

.cap { margin-top: 14px; display: flex; align-items: baseline; justify-content: space-between; gap: 12px; width: calc(var(--h) * .8); }
.cap h3 { margin: 0; font-family: var(--serif); font-weight: 500; font-size: 1.15rem; line-height: 1.2; color: var(--text); }
.link {
  flex: none; background: none; border: 0; padding: 0; color: var(--gold);
  font-size: .66rem; letter-spacing: .18em; text-transform: uppercase; border-bottom: 1px solid currentColor;
}
.light .link { color: #6e4f1a; }
.reserved { text-decoration: none; color: inherit; }
.stand {
  display: grid; place-items: center; height: var(--h); aspect-ratio: 4 / 5; border-radius: 3px;
  border: 1px dashed var(--line);
  background: radial-gradient(60% 50% at 50% 35%, rgba(255,255,255,.12), transparent 70%);
}
.card-note {
  display: grid; gap: 4px; justify-items: center; text-align: center; width: 70%; padding: 22px 16px;
  background: linear-gradient(#fbf5e8, #efe4cf); color: #2a1e12; box-shadow: 0 14px 24px -10px rgba(0,0,0,.4); rotate: -2deg;
  transition: rotate .5s var(--ease);
}
.reserved:hover .card-note { rotate: 0deg; }
.card-note .eyebrow { font-size: .58rem; color: #8a6626; }
.card-note .script { font-size: 1.9rem; line-height: 1.1; }
.card-note .small { font-size: .74rem; color: rgba(42,30,18,.7); }

.glass-front {
  position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(100deg, transparent 20%, rgba(255,255,255,.035) 30%, transparent 38%, transparent 70%, rgba(255,255,255,.03) 78%, transparent 84%);
}
.base {
  height: clamp(14px, 2.4svh, 22px);
  background: linear-gradient(#e9dfcf, #a89a85 70%, #6d6252);
  border-top: 2px solid #c9a35a;
  box-shadow: 0 18px 30px -8px rgba(0,0,0,.7);
}
.light .base { background: linear-gradient(#3a2a1e, #1c140e); }

.controls {
  position: relative; z-index: 2; width: min(600px, 86vw); margin: 2svh auto 0;
  display: grid; grid-template-columns: auto 1fr auto auto; align-items: center; gap: 16px;
}
.arrow {
  width: 42px; height: 42px; border-radius: 50%; border: 1px solid var(--line); background: transparent; color: var(--text);
  font-size: 1rem; transition: background .3s, opacity .3s;
}
.arrow:hover:not(:disabled) { background: rgba(207,174,103,.15); }
.arrow:disabled { opacity: .3; cursor: default; }
.bar { height: 1px; background: var(--line); overflow: hidden; }
.bar span { display: block; height: 100%; background: var(--gold); transform-origin: left; transition: transform .2s; }
.count { color: var(--text-dim); font-size: .62rem; }

@media (max-width: 700px) {
  .case { --h: min(44svh, 94vw); padding: calc(var(--header) + 44px) 0 var(--fab-space); }
  .track { top: var(--header); left: var(--gutter); right: var(--gutter); }
  .plaque { width: auto; margin: 0 var(--gutter) 28px; }
  h2 { font-size: clamp(1.9rem, 8.4vw, 2.4rem); margin: .4rem 0 .7rem; }
  .intro { font-size: .93rem; line-height: 1.7; }
  .shelf { gap: 22px; padding: 18px var(--gutter) 34px; scroll-padding-inline: var(--gutter); }
  .piece { scroll-snap-align: start; }
  .tag { right: -8px; top: 10%; min-width: 72px; padding: 12px 8px 7px; }
  .piece::after { right: 22px; top: calc(10% - 20px); height: 26px; }
  .price { font-size: .92rem; }
  .code { font-size: .5rem; }
  .cap { flex-direction: column; align-items: flex-start; gap: 6px; margin-top: 16px; }
  .cap h3 { font-size: 1.12rem; }
  .controls { width: auto; margin: 8px var(--gutter) 0; }
  .track .lamp:nth-child(n+3) { display: none; }
  .controls { grid-template-columns: 1fr auto; }
  .controls .arrow { display: none; }
}
@media (max-height: 640px) and (min-width: 701px) {
  .intro { display: none; }
}
</style>

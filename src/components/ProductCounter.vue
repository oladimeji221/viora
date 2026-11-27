<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { cases } from '../data/catalogue'
import { photo, photoKey, currency } from '../config'
import { useTray, singleOrderLink } from '../composables/useTray'

const { state, has, toggle } = useTray()
const p = computed(() => state.viewing?.product)
const caseTitle = computed(() => cases.find((c) => c.id === state.viewing?.caseId)?.title)
const active = ref(0)
const stage = ref(null)
const closeBtn = ref(null)
const loupe = ref({ on: false, x: 0, y: 0, bx: 0, by: 0 })
const zoomed = ref(false)

watch(p, async (v) => {
  active.value = 0
  zoomed.value = false
  document.body.classList.toggle('locked', !!v)
  if (v) { await nextTick(); closeBtn.value?.focus() }
})

const close = () => (state.viewing = null)
const onKey = (e) => {
  if (!p.value) return
  if (e.key === 'Escape') close()
  if (e.key === 'ArrowRight') active.value = (active.value + 1) % p.value.images.length
  if (e.key === 'ArrowLeft') active.value = (active.value - 1 + p.value.images.length) % p.value.images.length
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

const Z = 2.6
function move(e) {
  if (e.pointerType === 'touch') return
  const img = stage.value.querySelector('img')
  const r = img.getBoundingClientRect()
  const x = e.clientX - r.left
  const y = e.clientY - r.top
  const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height
  loupe.value = {
    on: inside,
    x: e.clientX - stage.value.getBoundingClientRect().left,
    y: e.clientY - stage.value.getBoundingClientRect().top,
    w: r.width * Z, h: r.height * Z,
    bx: -(x * Z - 90), by: -(y * Z - 90),
  }
}
</script>

<template>
  <Transition name="counter">
    <div v-if="p" class="overlay" role="dialog" aria-modal="true" :aria-label="p.name" @click.self="close">
      <div class="counter">
        <button ref="closeBtn" class="close" @click="close" aria-label="Close">✕</button>

        <div class="gallery">
          <div
            ref="stage"
            class="stage"
            :class="{ zoomed }"
            @pointermove="move"
            @pointerleave="loupe.on = false"
            @click="zoomed = !zoomed"
          >
            <img :key="photoKey(p.images[active])" :src="photo(p.images[active], 'lg')" :alt="p.name" />
            <span
              v-show="loupe.on && !zoomed"
              class="loupe"
              aria-hidden="true"
              :style="{
                left: loupe.x + 'px', top: loupe.y + 'px',
                backgroundImage: `url(${photo(p.images[active], 'lg')})`,
                backgroundSize: `${loupe.w}px ${loupe.h}px`,
                backgroundPosition: `${loupe.bx}px ${loupe.by}px`,
              }"
            />
            <span class="hint eyebrow">{{ zoomed ? 'Tap to fit' : '' }}<template v-if="!zoomed"><span class="mouse">Hover to inspect · </span>Tap to enlarge</template></span>
          </div>
          <div v-if="p.images.length > 1" class="thumbs">
            <button v-for="(img, i) in p.images" :key="photoKey(img) + i" :class="{ on: i === active }" @click="active = i" :aria-label="`Photo ${i + 1}`">
              <img :src="photo(img)" alt="" loading="lazy" />
            </button>
          </div>
        </div>

        <div class="info">
          <p class="eyebrow where">{{ caseTitle }}</p>
          <h2>{{ p.name }}</h2>
          <p class="code">Product code <strong>{{ p.code }}</strong></p>
          <p class="price">{{ currency(p.price) || 'Price on request' }}</p>
          <p class="desc">{{ p.description }}</p>

          <div v-if="p.includes?.length" class="includes">
            <p class="eyebrow">In the set</p>
            <ul><li v-for="x in p.includes" :key="x">{{ x }}</li></ul>
          </div>

          <div class="actions">
            <a class="btn gold" :href="singleOrderLink(p)" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.4-.3z"/></svg>
              <span><span class="long">Order on </span>WhatsApp</span>
            </a>
            <button class="btn" @click="toggle(p.code)">{{ has(p.code) ? '✓ In tray' : '+ Add to tray' }}</button>
          </div>
          <p class="note">Quote the product code and please confirm availability before making payment.</p>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.overlay {
  position: fixed; inset: 0; z-index: 60; display: grid; place-items: center;
  padding: clamp(0px, 3vw, 40px);
  background: rgba(6, 5, 4, .92);
}
.counter {
  position: relative; width: min(1180px, 100%); max-height: 100%; overflow: auto;
  display: grid; grid-template-columns: 1.15fr 1fr;
  background:
    linear-gradient(180deg, rgba(255,255,255,.03), transparent 30%),
    linear-gradient(135deg, #17120e, #0d0a08);
  border: 1px solid rgba(207,174,103,.28);
  box-shadow: 0 60px 120px -30px #000;
}
.close {
  position: absolute; top: 14px; right: 14px; z-index: 5; width: 42px; height: 42px; border-radius: 50%;
  background: rgba(11,9,8,.7); border: 1px solid rgba(207,174,103,.4); color: var(--ivory);
}
.gallery { padding: clamp(12px, 2vw, 24px); display: grid; gap: 12px; align-content: start; }
.stage {
  position: relative; overflow: hidden; height: min(74svh, 760px);
  display: grid; place-items: center; cursor: zoom-in;
  background: radial-gradient(60% 50% at 50% 40%, #2b2019, #0b0807);
  border-radius: 2px;
}
.stage img { max-width: 100%; max-height: 100%; object-fit: contain; animation: fade .5s var(--ease); }
.stage.zoomed { cursor: zoom-out; overflow: auto; place-items: start; }
.stage.zoomed img { max-width: none; max-height: none; width: 200%; }
@keyframes fade { from { opacity: 0; transform: scale(.98); } }
.loupe {
  position: absolute; width: 180px; height: 180px; border-radius: 50%; pointer-events: none;
  translate: -50% -50%; background-repeat: no-repeat; background-color: #000;
  border: 3px solid #cfae67;
  box-shadow: 0 0 0 6px rgba(11,9,8,.85), 0 0 0 7px rgba(207,174,103,.5), 0 20px 40px rgba(0,0,0,.7), inset 0 0 30px rgba(0,0,0,.4);
}
.hint { position: absolute; bottom: 12px; left: 50%; translate: -50% 0; padding: .5em 1.1em; border-radius: 99px; white-space: nowrap; background: rgba(11,9,8,.72); backdrop-filter: blur(6px); font-size: .58rem; color: var(--ivory); pointer-events: none; }
@media (hover: none) { .mouse { display: none; } }
.thumbs { display: flex; gap: 10px; overflow-x: auto; scrollbar-width: none; }
.thumbs button { flex: none; width: 66px; aspect-ratio: 4/5; padding: 0; border: 1px solid transparent; background: none; opacity: .55; transition: opacity .3s, border-color .3s; }
.thumbs button.on { opacity: 1; border-color: var(--gold); }
.thumbs img { width: 100%; height: 100%; object-fit: cover; }

.info { padding: clamp(24px, 4vw, 56px) clamp(20px, 4vw, 52px); display: flex; flex-direction: column; align-self: center; }
.where { color: var(--gold); margin: 0; }
h2 { font-family: var(--serif); font-weight: 400; font-size: clamp(2rem, 4vw, 3rem); line-height: 1.05; margin: .5rem 0 .6rem; }
.code { margin: 0; font-size: .8rem; letter-spacing: .12em; color: var(--ivory-dim); text-transform: uppercase; }
.code strong { color: var(--ivory); font-weight: 500; }
.price { margin: 1.1rem 0 .2rem; font-family: var(--serif); font-size: 2rem; }
.desc { color: var(--ivory-dim); margin: .4rem 0 1.4rem; }
.includes .eyebrow { margin: 0 0 .6rem; color: var(--gold); font-size: .62rem; }
.includes ul { list-style: none; padding: 0; margin: 0 0 1.8rem; display: flex; flex-wrap: wrap; gap: 8px; }
.includes li { padding: .35em .9em; border: 1px solid rgba(207,174,103,.3); border-radius: 99px; font-size: .8rem; color: var(--ivory-dim); }
.actions { display: flex; flex-wrap: wrap; gap: 12px; }
.note { margin: 1rem 0 0; font-size: .76rem; color: rgba(244,236,220,.5); }

.counter-enter-active, .counter-leave-active { transition: opacity .4s var(--ease); }
.counter-enter-active .counter, .counter-leave-active .counter { transition: transform .5s var(--ease); }
.counter-enter-from, .counter-leave-to { opacity: 0; }
.counter-enter-from .counter { transform: translateY(30px) scale(.98); }

@media (max-width: 820px) {
  .overlay { padding: 0; place-items: end stretch; }
  .counter { grid-template-columns: 1fr; max-height: 100svh; height: 100svh; }
  .gallery { padding: 0; gap: 14px; }
  .stage { height: 54svh; border-radius: 0; }
  .thumbs { padding: 0 var(--gutter); }
  .info { align-self: start; padding: 20px var(--gutter) 0; }
  h2 { font-size: 2rem; margin: .5rem 0 .7rem; }
  .desc { line-height: 1.7; }
  .close { top: max(14px, env(safe-area-inset-top)); }
  .actions {
    position: sticky; bottom: 0; z-index: 3; margin: 8px calc(-1 * var(--gutter)) 0; padding: 14px var(--gutter) max(16px, env(safe-area-inset-bottom));
    background: linear-gradient(rgba(13,10,8,.6), #0d0a08 35%); flex-wrap: nowrap;
  }
  .actions .btn { flex: 1 1 0; padding: 1.05em .6em; font-size: .68rem; letter-spacing: .14em; white-space: nowrap; }
  .actions .btn.gold { flex: 1.25 1 0; }
}
</style>

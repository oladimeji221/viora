<script setup>
import { watch, ref, onMounted, onBeforeUnmount } from 'vue'
import { photo, currency } from '../config'
import { useTray } from '../composables/useTray'

const { state, items, remove, clear, total, unpriced, orderLink } = useTray()
watch(() => state.open, (o) => document.body.classList.toggle('locked', o))
// keep the button off the entrance so it doesn't cover the "tap to enter" hint
const shown = ref(false)
const check = () => {
  const e = document.getElementById('entrance')
  shown.value = !e || e.getBoundingClientRect().bottom < window.innerHeight * 1.05
}
onMounted(() => { check(); window.addEventListener('scroll', check, { passive: true }) })
onBeforeUnmount(() => window.removeEventListener('scroll', check))
const view = (p) => { state.open = false; state.viewing = { product: p, caseId: p.cases[0] } }
</script>

<template>
  <button class="fab" :class="{ has: items.length, away: !shown }" @click="state.open = true" :aria-label="`Viewing tray, ${items.length} pieces`">
    <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 13h26l-3 11H6z" /><path d="M8 13c0-5 3.6-8 8-8s8 3 8 8" /><circle cx="16" cy="18.5" r="2.4" /></svg>
    <span class="label">Tray</span>
    <span v-if="items.length" class="badge">{{ items.length }}</span>
  </button>

  <Transition name="drawer">
    <div v-if="state.open" class="scrim" @click.self="state.open = false">
      <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="tray-title">
        <header>
          <div>
            <p class="eyebrow">Your selection</p>
            <h2 id="tray-title">Viewing Tray</h2>
          </div>
          <button class="x" @click="state.open = false" aria-label="Close tray">✕</button>
        </header>

        <div class="velvet">
          <p v-if="!items.length" class="empty">
            Your tray is empty.<br /><span>Tap <em>Add to viewing tray</em> on any piece to gather your favourites, then send them to us in one message.</span>
          </p>
          <TransitionGroup name="row" tag="ul">
            <li v-for="p in items" :key="p.code">
              <button class="thumb" @click="view(p)"><img :src="photo(p.images[0])" :alt="p.name" /></button>
              <div class="meta">
                <strong>{{ p.name }}</strong>
                <span class="code">{{ p.code }}</span>
                <span class="pr">{{ currency(p.price) || 'Price on request' }}</span>
              </div>
              <button class="rm" @click="remove(p.code)" :aria-label="`Remove ${p.name}`">Remove</button>
            </li>
          </TransitionGroup>
        </div>

        <footer v-if="items.length">
          <div class="sum">
            <span>{{ items.length }} {{ items.length === 1 ? 'piece' : 'pieces' }}</span>
            <span v-if="total">{{ currency(total) }}<small v-if="unpriced"> + {{ unpriced }} on request</small></span>
            <span v-else>Prices on request</span>
          </div>
          <a class="btn gold" :href="orderLink" target="_blank" rel="noopener">Send tray on WhatsApp</a>
          <button class="clear" @click="clear">Clear tray</button>
          <p class="note">We'll confirm availability before you make payment.</p>
        </footer>
      </aside>
    </div>
  </Transition>
</template>

<style scoped>
.fab {
  position: fixed; right: max(16px, env(safe-area-inset-right)); bottom: max(16px, env(safe-area-inset-bottom)); z-index: 40;
  display: flex; align-items: center; gap: 8px; padding: 12px 18px 12px 14px; border-radius: 99px;
  background: rgba(14, 11, 9, .94); border: 1px solid rgba(207,174,103,.45);
  box-shadow: 0 14px 30px -10px rgba(0,0,0,.8);
  transition: transform .3s var(--ease), background .3s;
}
.fab.away { opacity: 0; pointer-events: none; transform: translateY(20px); }
.fab { transition: transform .3s var(--ease), background .3s, opacity .4s; }
.fab:hover { transform: translateY(-2px); background: rgba(30, 22, 16, .9); }
.fab svg { width: 22px; height: 22px; fill: none; stroke: var(--gold); stroke-width: 1.4; stroke-linejoin: round; }
.label { font-size: .7rem; letter-spacing: .2em; text-transform: uppercase; }
.badge {
  min-width: 22px; height: 22px; padding: 0 6px; display: grid; place-items: center; border-radius: 99px;
  background: var(--gold); color: #1b130a; font-size: .72rem; font-weight: 500;
}
.fab.has { animation: pop .5s var(--ease); }
@keyframes pop { 50% { transform: scale(1.08); } }

.scrim { position: fixed; inset: 0; z-index: 70; background: rgba(5,4,3,.72); }
.drawer {
  position: absolute; top: 0; right: 0; bottom: 0; width: min(440px, 100vw);
  display: flex; flex-direction: column; background: #0f0c0a; border-left: 1px solid rgba(207,174,103,.25);
}
header { display: flex; justify-content: space-between; align-items: flex-start; padding: 28px 24px 18px; }
header .eyebrow { color: var(--gold); margin: 0; font-size: .62rem; }
h2 { margin: .2rem 0 0; font-family: var(--serif); font-weight: 400; font-size: 2rem; }
.x { width: 40px; height: 40px; border-radius: 50%; background: none; border: 1px solid rgba(207,174,103,.35); }

.velvet {
  flex: 1; overflow: auto; margin: 0 16px; padding: 14px; border-radius: 10px;
  background: radial-gradient(80% 60% at 50% 20%, #1f2f6b, #0d1a44 70%, #08112e);
  box-shadow: inset 0 0 0 1px rgba(207,174,103,.35), inset 0 10px 30px rgba(0,0,0,.6);
}
.empty { margin: 30% 10px 0; text-align: center; font-family: var(--serif); font-size: 1.3rem; }
.empty span { font-family: var(--sans); font-size: .85rem; color: var(--ivory-dim); }
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
li { display: grid; grid-template-columns: 64px 1fr auto; gap: 14px; align-items: center; padding: 8px; border-radius: 6px; background: rgba(255,255,255,.04); }
.thumb { padding: 0; border: 0; background: none; }
.thumb img { width: 64px; height: 80px; object-fit: cover; border-radius: 3px; }
.meta { display: grid; line-height: 1.35; }
.meta strong { font-family: var(--serif); font-weight: 500; font-size: 1.05rem; }
.code { font-size: .64rem; letter-spacing: .14em; color: var(--gold); }
.pr { font-size: .85rem; color: var(--ivory-dim); }
.rm { background: none; border: 0; font-size: .62rem; letter-spacing: .14em; text-transform: uppercase; color: var(--ivory-dim); text-decoration: underline; }

footer { padding: 18px 24px max(24px, env(safe-area-inset-bottom)); display: grid; gap: 12px; }
.sum { display: flex; justify-content: space-between; font-family: var(--serif); font-size: 1.2rem; }
.sum small { font-family: var(--sans); font-size: .7rem; color: var(--ivory-dim); }
.clear { background: none; border: 0; font-size: .7rem; letter-spacing: .14em; text-transform: uppercase; color: var(--ivory-dim); }
.note { margin: 0; text-align: center; font-size: .74rem; color: rgba(244,236,220,.5); }

.drawer-enter-active, .drawer-leave-active { transition: opacity .35s; }
.drawer-enter-active .drawer, .drawer-leave-active .drawer { transition: transform .45s var(--ease); }
.drawer-enter-from, .drawer-leave-to { opacity: 0; }
.drawer-enter-from .drawer, .drawer-leave-to .drawer { transform: translateX(100%); }
.row-leave-active { transition: opacity .3s, transform .3s; }
.row-leave-to { opacity: 0; transform: translateX(30px); }
</style>

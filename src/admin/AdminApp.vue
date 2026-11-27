<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { state, checkSession, load, logout, toast } from './api'
import Login from './views/Login.vue'
import Products from './views/Products.vue'
import ProductEdit from './views/ProductEdit.vue'
import Categories from './views/Categories.vue'
import CategoryEdit from './views/CategoryEdit.vue'
import Settings from './views/Settings.vue'

// tiny hash router so the phone's Back button works: #/products, #/product/<id|new>, ...
const route = ref(parse())
function parse() {
  const [, page = 'products', id = ''] = (location.hash || '#/products').split('/')
  return { page, id: decodeURIComponent(id) }
}
const onHash = () => { route.value = parse(); window.scrollTo(0, 0) }
onMounted(async () => {
  window.addEventListener('hashchange', onHash)
  await checkSession()
})
onBeforeUnmount(() => window.removeEventListener('hashchange', onHash))

watch(() => state.authed, (a) => {
  if (a) load().catch((e) => toast(e.message, 'error'))
})

const tab = computed(() => ({ product: 'products', category: 'categories' }[route.value.page] || route.value.page))
const tabs = [
  { id: 'products', label: 'Products', icon: 'M12 3l3 4-3 13L9 7z M5 7h14 M9 7l3-4 3 4' },
  { id: 'categories', label: 'Categories', icon: 'M4 5h7v7H4z M13 5h7v7h-7z M4 14h7v6H4z M13 14h7v6h-7z' },
  { id: 'settings', label: 'Shop details', icon: 'M4 7h16 M4 12h16 M4 17h10' },
]
const siteUrl = '/'
const brand = '/brand/mark.webp'

async function out() { await logout(); location.hash = '#/products' }
</script>

<template>
  <div v-if="state.authed === null" class="splash"><img :src="brand" alt="Viora" /></div>
  <Login v-else-if="!state.authed" />

  <div v-else class="app">
    <header class="top">
      <div class="wrap row">
        <a class="brand" href="#/products">
          <img :src="brand" alt="" />
          <span>Viora <em>Dashboard</em></span>
        </a>
        <div class="actions">
          <a class="link" :href="siteUrl" target="_blank" rel="noopener">Website ↗</a>
          <button class="link" @click="out">Log out</button>
        </div>
      </div>
    </header>

    <main class="main">
      <div v-if="state.loading && !state.products.length" class="wrap empty">Loading your shop…</div>
      <template v-else>
        <ProductEdit v-if="route.page === 'product'" :id="route.id" :key="'p' + route.id" />
        <CategoryEdit v-else-if="route.page === 'category'" :id="route.id" :key="'c' + route.id" />
        <Categories v-else-if="route.page === 'categories'" />
        <Settings v-else-if="route.page === 'settings'" />
        <Products v-else />
      </template>
    </main>

    <nav class="tabs" aria-label="Sections">
      <a v-for="t in tabs" :key="t.id" :href="'#/' + t.id" :class="{ on: tab === t.id }">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="t.icon" /></svg>
        <span>{{ t.label }}</span>
      </a>
    </nav>
  </div>

  <Transition name="toast">
    <div v-if="state.toast" class="toast" :class="state.toast.kind" role="status">{{ state.toast.text }}</div>
  </Transition>
</template>

<style scoped>
.splash { min-height: 100svh; display: grid; place-items: center; }
.splash img { width: 56px; animation: pulse 1.4s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: .35; } }

.top {
  position: sticky; top: 0; z-index: 20; background: rgba(250, 246, 239, .94);
  border-bottom: 1px solid var(--line); padding-top: env(safe-area-inset-top);
}
.row { display: flex; align-items: center; justify-content: space-between; height: 60px; }
.brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink); }
.brand img { height: 30px; width: auto; }
.brand span { font-family: var(--serif); font-size: 1.35rem; font-weight: 600; white-space: nowrap; }
.brand em { font-style: normal; color: var(--gold-ink); }
.actions { display: flex; gap: 4px; }
.link { background: none; border: 0; padding: 10px 8px; color: var(--ink-2); font-size: .9rem; text-decoration: none; white-space: nowrap; }
@media (max-width: 400px) { .brand em { display: none; } }

.main { padding: 20px 0 calc(96px + env(safe-area-inset-bottom)); min-height: 100svh; }

.tabs {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 30;
  display: grid; grid-template-columns: repeat(3, 1fr);
  background: #fff; border-top: 1px solid var(--line);
  padding-bottom: env(safe-area-inset-bottom);
}
.tabs a {
  display: grid; justify-items: center; gap: 2px; padding: 10px 0 9px;
  color: var(--muted); text-decoration: none; font-size: .78rem; font-weight: 500;
}
.tabs a.on { color: var(--ink); }
.tabs a.on svg { stroke: var(--gold); }
.tabs svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linejoin: round; stroke-linecap: round; }

@media (min-width: 900px) {
  .tabs { top: 60px; bottom: auto; left: 50%; right: auto; translate: -50% 0; width: min(760px, 100%); grid-template-columns: repeat(3, auto); justify-content: start; gap: 6px; background: transparent; border: 0; padding: 12px var(--pad) 0; position: absolute; }
  .tabs a { grid-auto-flow: column; gap: 8px; padding: 10px 16px; border-radius: 99px; font-size: .92rem; }
  .tabs a.on { background: #fff; box-shadow: 0 0 0 1px var(--line); }
  .tabs svg { width: 18px; height: 18px; }
  .main { padding-top: 84px; }
}

.toast {
  /* sits above the tab bar AND the save bar, and never blocks taps */
  position: fixed; left: 50%; bottom: calc(146px + env(safe-area-inset-bottom)); translate: -50% 0; z-index: 80; pointer-events: none;
  max-width: calc(100% - 32px); padding: 13px 20px; border-radius: 12px;
  background: var(--ink); color: #fff; font-weight: 500; box-shadow: 0 10px 30px rgba(0,0,0,.2);
}
.toast.error { background: var(--danger); }
.toast-enter-active, .toast-leave-active { transition: opacity .25s, transform .25s; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(10px); }
@media (min-width: 900px) { .toast { bottom: 96px; } }
</style>

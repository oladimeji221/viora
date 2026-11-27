<script setup>
import { ref } from 'vue'
import { state, save, toast } from '../api'
import { WALLS } from '../../data/walls'

const count = (id) => state.products.filter((p) => p.categories?.some((r) => r._ref === id)).length
const busy = ref(false)

async function move(i, d) {
  const list = [...state.categories]
  const j = i + d
  if (j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j], list[i]]
  busy.value = true
  try {
    // renumber everything 1..n so the order is always clean
    await save(list.map((c, k) => ({ ...c, slug: c.slug?.current, order: k + 1 })))
    toast('Order updated on your website')
  } catch (e) { toast(e.message, 'error') } finally { busy.value = false }
}
</script>

<template>
  <div class="wrap">
    <div class="head">
      <div>
        <h1>Categories</h1>
        <p class="hint">Each category is a display case in your shop. Use the arrows to change the order.</p>
      </div>
      <a class="btn gold add" href="#/category/new">+ New category</a>
    </div>

    <ol class="list">
      <li v-for="(c, i) in state.categories" :key="c._id" class="card row">
        <span class="swatch" :style="{ background: WALLS[c.wall]?.velvet }" aria-hidden="true" />
        <a class="info" :href="'#/category/' + encodeURIComponent(c._id)">
          <strong>{{ i + 1 }}. {{ c.title }}</strong>
          <small>{{ count(c._id) }} {{ count(c._id) === 1 ? 'piece' : 'pieces' }}<template v-if="c.hidden"> · <span class="badge hidden">Hidden</span></template></small>
        </a>
        <div class="order">
          <button class="icon-btn" :disabled="busy || i === 0" @click="move(i, -1)" :aria-label="`Move ${c.title} up`">↑</button>
          <button class="icon-btn" :disabled="busy || i === state.categories.length - 1" @click="move(i, 1)" :aria-label="`Move ${c.title} down`">↓</button>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; margin-bottom: 18px; }
.head .hint { margin-top: 4px; }
.list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.row { display: grid; grid-template-columns: 14px 1fr auto; gap: 14px; align-items: center; padding: 12px 12px 12px 14px; }
.swatch { width: 14px; height: 44px; border-radius: 6px; box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); }
.info { display: grid; gap: 2px; text-decoration: none; color: inherit; min-width: 0; }
.info strong { font-weight: 500; }
.info small { color: var(--muted); }
.order { display: flex; gap: 6px; }
.icon-btn:disabled { opacity: .35; }
@media (max-width: 520px) { .head { flex-direction: column; align-items: stretch; } .add { width: 100%; } }
</style>

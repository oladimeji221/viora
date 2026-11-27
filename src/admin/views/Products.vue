<script setup>
import { ref, computed } from 'vue'
import { state, thumb, naira } from '../api'

const q = ref('')
const cat = ref('all')

const catName = (id) => state.categories.find((c) => c._id === id)?.title || ''
const list = computed(() => {
  const s = q.value.trim().toLowerCase()
  return state.products.filter((p) => {
    if (cat.value === 'sold' && !p.sold) return false
    if (cat.value === 'hidden' && !p.hidden) return false
    if (cat.value === 'noprice' && p.price != null) return false
    if (!['all', 'sold', 'hidden', 'noprice'].includes(cat.value) && !p.categories?.some((r) => r._ref === cat.value)) return false
    return !s || p.name?.toLowerCase().includes(s) || p.code?.toLowerCase().includes(s)
  })
})
const filters = computed(() => [
  { id: 'all', label: `All (${state.products.length})` },
  { id: 'noprice', label: 'No price yet' },
  { id: 'sold', label: 'Sold' },
  { id: 'hidden', label: 'Hidden' },
  ...state.categories.map((c) => ({ id: c._id, label: c.title })),
])
</script>

<template>
  <div class="wrap">
    <div class="head">
      <div>
        <h1>Products</h1>
        <p class="hint">Tap a piece to change its name, price or photos.</p>
      </div>
      <a class="btn gold add" href="#/product/new">+ Add product</a>
    </div>

    <input v-model="q" class="input search" type="search" placeholder="Search by name or code" aria-label="Search products" />
    <div class="filters" role="group" aria-label="Filter">
      <button v-for="f in filters" :key="f.id" class="chip" :class="{ on: cat === f.id }" @click="cat = f.id">{{ f.label }}</button>
    </div>

    <ul v-if="list.length" class="grid">
      <li v-for="p in list" :key="p._id">
        <a class="item card" :href="'#/product/' + encodeURIComponent(p._id)">
          <img :src="thumb(p.images?.[0])" :alt="p.name" loading="lazy" />
          <div class="meta">
            <strong>{{ p.name }}</strong>
            <span class="code">{{ p.code }} · {{ catName(p.categories?.[0]?._ref) }}</span>
            <span class="tags">
              <span class="badge price">{{ naira(p.price) || 'Price on request' }}</span>
              <span v-if="p.sold" class="badge sold">Sold</span>
              <span v-if="p.hidden" class="badge hidden">Hidden</span>
            </span>
          </div>
          <span class="chev" aria-hidden="true">›</span>
        </a>
      </li>
    </ul>
    <p v-else class="empty">No products match. <br /><a href="#/product/new">Add a new product</a></p>
  </div>
</template>

<style scoped>
.head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; margin-bottom: 18px; }
.head .hint { margin-top: 4px; }
.search { margin-bottom: 12px; }
.filters { display: flex; gap: 8px; overflow-x: auto; margin: 0 calc(-1 * var(--pad)) 18px; padding: 0 var(--pad) 4px; scrollbar-width: none; }
.filters::-webkit-scrollbar { display: none; }
.filters .chip { flex: none; }
.grid { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.item { display: grid; grid-template-columns: 72px 1fr auto; gap: 14px; align-items: center; padding: 10px; text-decoration: none; color: inherit; }
.item:active { background: #fdfaf4; }
.item img { width: 72px; height: 90px; object-fit: cover; border-radius: 9px; background: #eee5d8; }
.meta { display: grid; gap: 4px; min-width: 0; }
.meta strong { font-weight: 500; line-height: 1.3; }
.code { font-size: .82rem; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tags { display: flex; flex-wrap: wrap; gap: 6px; }
.chev { font-size: 1.6rem; color: var(--muted); padding-right: 4px; }
@media (max-width: 520px) {
  .head { flex-direction: column; align-items: stretch; }
  .add { width: 100%; }
}
</style>

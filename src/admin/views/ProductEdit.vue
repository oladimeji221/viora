<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { state, save, remove, toast } from '../api'
import PhotoField from '../components/PhotoField.vue'

const props = defineProps({ id: String })
const isNew = props.id === 'new'
const original = state.products.find((p) => p._id === props.id)

const PREFIX = { statement: 'SET', necklaces: 'NEC', earrings: 'EAR', bracelets: 'BRC', everyday: 'EVD', bridal: 'BRD', boxes: 'BOX', gifting: 'GFT' }

const form = ref({
  _id: original?._id || 'product-' + Math.random().toString(36).slice(2, 10),
  _type: 'product',
  name: original?.name || '',
  code: original?.code || '',
  price: original?.price ?? null,
  description: original?.description || '',
  includes: [...(original?.includes || [])],
  categories: (original?.categories || []).map((r) => r._ref),
  images: [...(original?.images || [])],
  closeup: original?.closeup || null,
  sold: !!original?.sold,
  hidden: !!original?.hidden,
  order: original?.order,
})
const snapshot = JSON.stringify(form.value)
const dirty = computed(() => JSON.stringify(form.value) !== snapshot)
const codeTouched = ref(!isNew)

// price input shows 45,000 while editing; stored as a number
const priceText = ref(form.value.price != null ? Number(form.value.price).toLocaleString('en-NG') : '')
watch(priceText, (t) => {
  const digits = String(t).replace(/\D/g, '')
  form.value.price = digits ? Number(digits) : null
  const pretty = digits ? Number(digits).toLocaleString('en-NG') : ''
  if (pretty !== t) priceText.value = pretty
})

function toggleCat(id) {
  const c = form.value.categories
  form.value.categories = c.includes(id) ? c.filter((x) => x !== id) : [...c, id]
}
const slugOf = (id) => state.categories.find((c) => c._id === id)?.slug?.current || ''
const wantsCloseup = computed(() => form.value.categories.some((id) => state.categories.find((c) => c._id === id)?.useCloseups))

// suggest the next free code for the main case, e.g. VL-BRC-011
watch(() => form.value.categories[0], (main) => {
  if (codeTouched.value || !main) return
  const pre = PREFIX[slugOf(main)] || slugOf(main).replace(/[^a-z]/g, '').slice(0, 3).toUpperCase() || 'ITM'
  const used = state.products.map((p) => p.code || '').filter((c) => c.startsWith(`VL-${pre}-`)).map((c) => +c.split('-')[2] || 0)
  form.value.code = `VL-${pre}-${String(Math.max(0, ...used) + 1).padStart(3, '0')}`
})

const newItem = ref('')
function addItem() {
  const v = newItem.value.trim()
  if (v && !form.value.includes.includes(v)) form.value.includes.push(v)
  newItem.value = ''
}

const busy = ref(false)
async function submit() {
  if (newItem.value.trim()) addItem()
  busy.value = true
  try {
    await save(form.value)
    toast(isNew ? 'Product added to your shop' : 'Saved — live on your website')
    leaveOk = true
    location.hash = '#/products'
  } catch (e) {
    toast(e.message, 'error')
  } finally {
    busy.value = false
  }
}
async function del() {
  if (!confirm(`Delete "${form.value.name}" permanently? This can't be undone.\n\nTip: use "Hide from website" if you might sell it again.`)) return
  busy.value = true
  try {
    await remove(form.value._id)
    toast('Product deleted')
    leaveOk = true
    location.hash = '#/products'
  } catch (e) { toast(e.message, 'error') } finally { busy.value = false }
}

// warn before leaving with unsaved changes
let leaveOk = false
function back() {
  if (dirty.value && !confirm('Leave without saving your changes?')) return
  leaveOk = true
  location.hash = '#/products'
}
const beforeUnload = (e) => { if (dirty.value && !leaveOk) { e.preventDefault(); e.returnValue = '' } }
onMounted(() => window.addEventListener('beforeunload', beforeUnload))
onBeforeUnmount(() => window.removeEventListener('beforeunload', beforeUnload))
</script>

<template>
  <div v-if="!isNew && !original" class="wrap empty">This product no longer exists. <a href="#/products">Back to products</a></div>
  <form v-else class="wrap" @submit.prevent="submit">
    <div class="head">
      <button type="button" class="icon-btn" @click="back" aria-label="Back">←</button>
      <h1>{{ isNew ? 'New product' : 'Edit product' }}</h1>
    </div>

    <section class="card section">
      <h3>Photos</h3>
      <PhotoField v-model="form.images" multiple label="Product photos" />
      <p class="hint tip">The first photo is the cover in the shop. Tip: photos on a plain background look best.</p>
    </section>

    <section class="card section">
      <h3>Details</h3>
      <div class="field">
        <label for="name">Product name</label>
        <input id="name" v-model="form.name" class="input" maxlength="70" placeholder="e.g. Golden Pearl Necklace Set" required />
      </div>
      <div class="field">
        <label for="price">Price</label>
        <div class="prefix"><span>₦</span><input id="price" v-model="priceText" class="input" inputmode="numeric" placeholder="Leave empty for “Price on request”" /></div>
      </div>
      <div class="field">
        <label for="desc">Description</label>
        <textarea id="desc" v-model="form.description" class="textarea" maxlength="400" placeholder="A sentence or two about the piece" />
        <p class="hint">{{ 400 - form.description.length }} characters left</p>
      </div>
      <div class="field">
        <span class="label">What’s in the set</span>
        <div class="chips">
          <button v-for="(x, i) in form.includes" :key="x" type="button" class="chip" @click="form.includes.splice(i, 1)" :aria-label="'Remove ' + x">{{ x }} <span class="x">✕</span></button>
        </div>
        <div class="add-row">
          <input v-model="newItem" class="input" placeholder="e.g. Necklace" @keydown.enter.prevent="addItem" aria-label="Add an item" />
          <button type="button" class="btn" @click="addItem">Add</button>
        </div>
      </div>
    </section>

    <section class="card section">
      <h3>Display cases</h3>
      <p class="hint">Tap every case this piece should appear in. The first one you pick is its main case.</p>
      <div class="chips cats">
        <button v-for="c in state.categories" :key="c._id" type="button" class="chip" :class="{ on: form.categories.includes(c._id) }" @click="toggleCat(c._id)">
          <span v-if="form.categories[0] === c._id" aria-hidden="true">★</span>{{ c.title }}
        </button>
      </div>
    </section>

    <section v-if="wantsCloseup || form.closeup" class="card section">
      <h3>Close-up photo (optional)</h3>
      <p class="hint">Shown in cases like Earrings. A close shot of the detail works best.</p>
      <PhotoField v-model="form.closeup" label="Close-up photo" />
    </section>

    <section class="card section">
      <h3>Availability</h3>
      <label class="toggle">
        <span><strong>Sold out</strong><small>Shows a “Sold” label but keeps it in the shop</small></span>
        <span class="switch"><input v-model="form.sold" type="checkbox" /><span /></span>
      </label>
      <label class="toggle">
        <span><strong>Hide from website</strong><small>Keeps it here but customers won’t see it</small></span>
        <span class="switch"><input v-model="form.hidden" type="checkbox" /><span /></span>
      </label>
    </section>

    <section class="card section">
      <h3>Product code</h3>
      <div class="field">
        <input v-model="form.code" class="input mono" maxlength="30" placeholder="VL-SET-010" @input="codeTouched = true" aria-label="Product code" />
        <p class="hint">Customers quote this on WhatsApp. It’s filled in for you — only change it if you need to.</p>
      </div>
    </section>

    <button v-if="!isNew" type="button" class="btn danger block del" :disabled="busy" @click="del">Delete product</button>

    <div class="savebar">
      <div class="wrap bar">
        <span class="state">{{ dirty ? 'Unsaved changes' : isNew ? '' : 'All changes saved' }}</span>
        <button class="btn primary" :disabled="busy || (!dirty && !isNew)">{{ busy ? 'Saving…' : isNew ? 'Add to shop' : 'Save changes' }}</button>
      </div>
    </div>
  </form>
</template>

<style scoped>
.head { display: flex; align-items: center; gap: 14px; margin-bottom: 18px; }
.tip { margin-top: 12px; }
.add-row { display: grid; grid-template-columns: 1fr auto; gap: 8px; }
.cats { margin-top: 12px; }
.mono { font-family: ui-monospace, Menlo, monospace; letter-spacing: .04em; text-transform: uppercase; }
.del { margin: 8px 0 24px; }
.savebar {
  position: fixed; left: 0; right: 0; bottom: calc(62px + env(safe-area-inset-bottom)); z-index: 25;
  background: rgba(255,255,255,.97); border-top: 1px solid var(--line); box-shadow: 0 -6px 20px rgba(0,0,0,.05);
}
.bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 10px; padding-bottom: 10px; }
.state { color: var(--muted); font-size: .9rem; }
.bar .btn { min-width: 160px; }
form { padding-bottom: 90px; }
@media (min-width: 900px) { .savebar { bottom: 0; } }
</style>

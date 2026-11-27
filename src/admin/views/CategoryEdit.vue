<script setup>
import { ref, computed } from 'vue'
import { state, save, remove, toast } from '../api'
import { WALLS } from '../../data/walls'

const props = defineProps({ id: String })
const isNew = props.id === 'new'
const original = state.categories.find((c) => c._id === props.id)

const WALL_NAMES = { onyx: 'Onyx black', forest: 'Forest green', plum: 'Plum', espresso: 'Espresso', linen: 'Linen', wine: 'Wine red', blush: 'Blush pink', navy: 'Royal navy', champagne: 'Champagne', emerald: 'Emerald' }

const form = ref({
  _id: original?._id || '',
  _type: 'category',
  title: original?.title || '',
  slug: original?.slug?.current || '',
  short: original?.short || '',
  intro: original?.intro || '',
  wall: original?.wall || 'onyx',
  useCloseups: !!original?.useCloseups,
  hidden: !!original?.hidden,
  order: original?.order ?? state.categories.length + 1,
})
const snapshot = JSON.stringify(form.value)
const dirty = computed(() => JSON.stringify(form.value) !== snapshot)
const pieces = computed(() => state.products.filter((p) => p.categories?.some((r) => r._ref === form.value._id)).length)

const slugify = (t) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)

const busy = ref(false)
async function submit() {
  if (isNew) {
    let slug = slugify(form.value.title) || 'case'
    const taken = new Set(state.categories.map((c) => c.slug?.current))
    for (let n = 2; taken.has(slug); n++) slug = `${slugify(form.value.title)}-${n}`
    form.value.slug = slug
    form.value._id = 'category-' + slug
  }
  busy.value = true
  try {
    await save(form.value)
    toast(isNew ? 'New display case added' : 'Saved — live on your website')
    location.hash = '#/categories'
  } catch (e) { toast(e.message, 'error') } finally { busy.value = false }
}
async function del() {
  if (!confirm(`Delete the "${form.value.title}" category?`)) return
  busy.value = true
  try {
    await remove(form.value._id)
    toast('Category deleted')
    location.hash = '#/categories'
  } catch (e) { toast(e.message, 'error') } finally { busy.value = false }
}
function back() {
  if (dirty.value && !confirm('Leave without saving your changes?')) return
  location.hash = '#/categories'
}
</script>

<template>
  <div v-if="!isNew && !original" class="wrap empty">This category no longer exists. <a href="#/categories">Back</a></div>
  <form v-else class="wrap" @submit.prevent="submit">
    <div class="head">
      <button type="button" class="icon-btn" @click="back" aria-label="Back">←</button>
      <h1>{{ isNew ? 'New category' : 'Edit category' }}</h1>
    </div>

    <section class="card section">
      <h3>Name & introduction</h3>
      <div class="field">
        <label for="t">Category name</label>
        <input id="t" v-model="form.title" class="input" maxlength="60" placeholder="e.g. Rings" required />
      </div>
      <div class="field">
        <label for="s">Short name for the menu</label>
        <input id="s" v-model="form.short" class="input" maxlength="20" :placeholder="form.title || 'e.g. Rings'" />
        <p class="hint">One or two words. Leave empty to use the full name.</p>
      </div>
      <div class="field">
        <label for="i">Introduction</label>
        <textarea id="i" v-model="form.intro" class="textarea" maxlength="260" placeholder="A sentence or two shown under the heading" />
      </div>
    </section>

    <section class="card section">
      <h3>Wall colour</h3>
      <div class="walls" role="radiogroup" aria-label="Wall colour">
        <button v-for="(w, k) in WALLS" :key="k" type="button" role="radio" :aria-checked="form.wall === k" class="wall" :class="{ on: form.wall === k }" @click="form.wall = k">
          <span class="sw" :style="{ background: w.velvet }" />
          <small>{{ WALL_NAMES[k] }}</small>
        </button>
      </div>
    </section>

    <section class="card section">
      <h3>Options</h3>
      <label class="toggle">
        <span><strong>Show close-up photos</strong><small>For cases like Earrings, pieces show their close-up photo</small></span>
        <span class="switch"><input v-model="form.useCloseups" type="checkbox" /><span /></span>
      </label>
      <label class="toggle">
        <span><strong>Hide this case</strong><small>Removes it from the website without deleting it</small></span>
        <span class="switch"><input v-model="form.hidden" type="checkbox" /><span /></span>
      </label>
    </section>

    <template v-if="!isNew">
      <button type="button" class="btn danger block" :disabled="busy || pieces > 0" @click="del">Delete category</button>
      <p v-if="pieces" class="hint center">To delete it, first move its {{ pieces }} {{ pieces === 1 ? 'piece' : 'pieces' }} to another case — or just hide it.</p>
    </template>

    <div class="savebar">
      <div class="wrap bar">
        <span class="state">{{ dirty ? 'Unsaved changes' : '' }}</span>
        <button class="btn primary" :disabled="busy || !form.title || (!dirty && !isNew)">{{ busy ? 'Saving…' : isNew ? 'Create category' : 'Save changes' }}</button>
      </div>
    </div>
  </form>
</template>

<style scoped>
.head { display: flex; align-items: center; gap: 14px; margin-bottom: 18px; }
.walls { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 10px; }
.wall { display: grid; justify-items: center; gap: 6px; padding: 10px 6px; border-radius: 12px; border: 2px solid transparent; background: #fbf8f3; }
.wall.on { border-color: var(--ink); background: #fff; }
.sw { width: 100%; height: 48px; border-radius: 8px; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); }
.wall small { font-size: .8rem; color: var(--ink-2); }
.center { text-align: center; margin-top: 10px; }
form { padding-bottom: 110px; }
.savebar { position: fixed; left: 0; right: 0; bottom: calc(62px + env(safe-area-inset-bottom)); z-index: 25; background: rgba(255,255,255,.97); border-top: 1px solid var(--line); }
.bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 10px; padding-bottom: 10px; }
.state { color: var(--muted); font-size: .9rem; }
.bar .btn { min-width: 160px; }
@media (min-width: 900px) { .savebar { bottom: 0; } }
</style>

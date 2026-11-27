<script setup>
import { ref, computed } from 'vue'
import { uploadPhoto, thumb, toast } from '../api'

// v-model: an array of Cloudinary assets (multiple) or a single asset / null
const props = defineProps({ modelValue: [Array, Object, null], multiple: Boolean, label: String })
const emit = defineEmits(['update:modelValue'])

const list = computed(() => (props.multiple ? props.modelValue || [] : props.modelValue ? [props.modelValue] : []))
const pending = ref(0)
const input = ref(null)

function set(arr) { emit('update:modelValue', props.multiple ? arr : arr[0] || null) }

async function pick(e) {
  const files = [...(e.target.files || [])].slice(0, props.multiple ? 12 : 1)
  e.target.value = ''
  if (!files.length) return
  pending.value += files.length
  for (const f of files) {
    try {
      const a = await uploadPhoto(f)
      // read the current list each time, so reordering during an upload isn't lost
      set(props.multiple ? [...list.value, a] : [a])
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      pending.value--
    }
  }
}
function move(i, d) {
  const a = [...list.value]; const j = i + d
  if (j < 0 || j >= a.length) return
  ;[a[i], a[j]] = [a[j], a[i]]; set(a)
}
function cover(i) { const a = [...list.value]; a.unshift(...a.splice(i, 1)); set(a) }
function drop(i) {
  if (!confirm('Remove this photo?')) return
  const a = [...list.value]; a.splice(i, 1); set(a)
}
</script>

<template>
  <div class="photos">
    <ul class="grid">
      <li v-for="(a, i) in list" :key="(a.public_id || a.secure_url) + i" class="ph">
        <img :src="thumb(a, 360)" alt="" />
        <span v-if="multiple && i === 0" class="cover">Cover</span>
        <div class="tools">
          <template v-if="multiple && list.length > 1">
            <button type="button" :disabled="i === 0" @click="move(i, -1)" aria-label="Move left">←</button>
            <button v-if="i > 0" type="button" class="txt" @click="cover(i)">Cover</button>
            <button type="button" :disabled="i === list.length - 1" @click="move(i, 1)" aria-label="Move right">→</button>
          </template>
          <button type="button" class="rm" @click="drop(i)" aria-label="Remove photo">✕</button>
        </div>
      </li>
      <li v-for="n in pending" :key="'up' + n" class="ph uploading"><span class="spin" /><small>Uploading…</small></li>
      <li v-if="multiple || !list.length" class="ph add">
        <button type="button" @click="input.click()">
          <span class="plus">+</span>
          <span>{{ list.length ? 'Add more' : multiple ? 'Add photos' : 'Add photo' }}</span>
        </button>
      </li>
    </ul>
    <button v-if="!multiple && list.length" type="button" class="btn replace" @click="input.click()">Replace photo</button>
    <input ref="input" class="sr-only" type="file" accept="image/*" :multiple="multiple" @change="pick" :aria-label="label || 'Choose photos'" />
  </div>
</template>

<style scoped>
.grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(140px, 42vw), 1fr)); gap: 10px; }
.ph { position: relative; aspect-ratio: 4 / 5; border-radius: 12px; overflow: hidden; background: #eee5d8; }
.ph img { width: 100%; height: 100%; object-fit: cover; }
.cover { position: absolute; left: 8px; top: 8px; padding: 3px 10px; border-radius: 99px; background: var(--ink); color: #fff; font-size: .75rem; font-weight: 500; }
.tools { position: absolute; left: 0; right: 0; bottom: 0; display: flex; gap: 4px; justify-content: center; padding: 8px 6px; background: linear-gradient(transparent, rgba(0,0,0,.55)); }
.tools button { min-width: 36px; height: 36px; padding: 0 8px; border-radius: 9px; border: 0; background: rgba(255,255,255,.94); font-weight: 500; font-size: .85rem; }
.tools button:disabled { opacity: .4; }
.tools .rm { color: var(--danger); margin-left: auto; }
.uploading { display: grid; place-content: center; justify-items: center; gap: 8px; color: var(--ink-2); }
.spin { width: 26px; height: 26px; border-radius: 50%; border: 3px solid #d9cfc1; border-top-color: var(--gold); animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.add button { width: 100%; height: 100%; border: 2px dashed #d3c6b3; border-radius: 12px; background: #fffdf9; display: grid; place-content: center; justify-items: center; gap: 4px; color: var(--gold-ink); font-weight: 500; }
.plus { font-size: 2rem; line-height: 1; }
.replace { margin-top: 10px; min-height: 44px; }
</style>

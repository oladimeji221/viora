<script setup>
import { ref, computed } from 'vue'
import { state, save, toast } from '../api'
import PhotoField from '../components/PhotoField.vue'

// show the number the way she writes it (0905…), store it the way WhatsApp needs it (234905…)
const toLocal = (n) => (n && n.startsWith('234') ? '0' + n.slice(3) : n || '')
const toIntl = (n) => {
  const d = String(n).replace(/\D/g, '')
  if (d.startsWith('234')) return d
  if (d.startsWith('0')) return '234' + d.slice(1)
  return d
}

const s = state.settings || {}
const form = ref({
  _type: 'siteSettings',
  whatsapp: toLocal(s.whatsapp),
  instagram: s.instagram || '',
  tiktok: s.tiktok || '',
  email: s.email || '',
  phone: s.phone || '',
  windowLeft: s.windowLeft || null,
  windowRight: s.windowRight || null,
  welcomePhoto: s.welcomePhoto || null,
  closingPhoto: s.closingPhoto || null,
})
const snapshot = ref(JSON.stringify(form.value))
const dirty = computed(() => JSON.stringify(form.value) !== snapshot.value)
const waTest = computed(() => `https://wa.me/${toIntl(form.value.whatsapp)}`)

const photos = [
  { key: 'windowLeft', label: 'Shop window — left', hint: 'Seen on the shop front as visitors arrive' },
  { key: 'windowRight', label: 'Shop window — right', hint: '' },
  { key: 'welcomePhoto', label: 'Welcome page photo', hint: 'The piece in the arch on the welcome page' },
  { key: 'closingPhoto', label: 'Closing page background', hint: 'Shown softly behind “Luxury redefined by Grace”' },
]

const busy = ref(false)
async function submit() {
  busy.value = true
  try {
    await save({ ...form.value, whatsapp: toIntl(form.value.whatsapp) })
    snapshot.value = JSON.stringify(form.value)
    toast('Saved — live on your website')
  } catch (e) { toast(e.message, 'error') } finally { busy.value = false }
}
</script>

<template>
  <form class="wrap" @submit.prevent="submit">
    <h1>Shop details</h1>
    <p class="hint lead">How customers reach you, and the photos on your shop front.</p>

    <section class="card section">
      <h3>Contact</h3>
      <div class="field">
        <label for="wa">WhatsApp number</label>
        <input id="wa" v-model="form.whatsapp" class="input" inputmode="tel" placeholder="0905 949 5195" required />
        <p class="hint">Every “Order on WhatsApp” button uses this. <a :href="waTest" target="_blank" rel="noopener">Test it ↗</a></p>
      </div>
      <div class="field">
        <label for="ig">Instagram</label>
        <div class="prefix"><span>@</span><input id="ig" v-model="form.instagram" class="input" placeholder="yourhandle" autocapitalize="off" /></div>
      </div>
      <div class="field">
        <label for="tt">TikTok</label>
        <div class="prefix"><span>@</span><input id="tt" v-model="form.tiktok" class="input" placeholder="yourhandle" autocapitalize="off" /></div>
      </div>
      <div class="field">
        <label for="em">Email</label>
        <input id="em" v-model="form.email" class="input" type="email" placeholder="hello@example.com" />
      </div>
      <div class="field">
        <label for="ph">Phone for calls</label>
        <input id="ph" v-model="form.phone" class="input" inputmode="tel" placeholder="0905 949 5195" />
        <p class="hint">Leave any of these empty to hide it on the website.</p>
      </div>
    </section>

    <section class="card section">
      <h3>Shop photos</h3>
      <div class="photos">
        <div v-for="p in photos" :key="p.key" class="field">
          <span class="label">{{ p.label }}</span>
          <p v-if="p.hint" class="hint">{{ p.hint }}</p>
          <PhotoField v-model="form[p.key]" :label="p.label" />
        </div>
      </div>
    </section>

    <div class="savebar">
      <div class="wrap bar">
        <span class="state">{{ dirty ? 'Unsaved changes' : 'All changes saved' }}</span>
        <button class="btn primary" :disabled="busy || !dirty">{{ busy ? 'Saving…' : 'Save changes' }}</button>
      </div>
    </div>
  </form>
</template>

<style scoped>
h1 { margin-bottom: 4px; }
.lead { margin-bottom: 18px; }
.photos { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr)); gap: 4px 18px; }
.photos :deep(.grid) { grid-template-columns: minmax(0, 170px); }
form { padding-bottom: 110px; }
.savebar { position: fixed; left: 0; right: 0; bottom: calc(62px + env(safe-area-inset-bottom)); z-index: 25; background: rgba(255,255,255,.97); border-top: 1px solid var(--line); }
.bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 10px; padding-bottom: 10px; }
.state { color: var(--muted); font-size: .9rem; }
.bar .btn { min-width: 160px; }
@media (min-width: 900px) { .savebar { bottom: 0; } }
</style>

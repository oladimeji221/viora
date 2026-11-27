<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { cases } from './data/catalogue'
import SiteHeader from './components/SiteHeader.vue'
import Storefront from './components/Storefront.vue'
import Welcome from './components/Welcome.vue'
import Directory from './components/Directory.vue'
import DisplayCase from './components/DisplayCase.vue'
import HowToOrder from './components/HowToOrder.vue'
import ContactCard from './components/ContactCard.vue'
import Closing from './components/Closing.vue'
import ProductCounter from './components/ProductCounter.vue'
import ViewingTray from './components/ViewingTray.vue'

const sections = computed(() => [
  { id: 'entrance', label: 'Entrance' },
  { id: 'welcome', label: 'Welcome' },
  { id: 'directory', label: 'Directory' },
  ...cases.map((c) => ({ id: c.id, label: c.short })),
  { id: 'order', label: 'How to order' },
  { id: 'contact', label: 'Contact' },
  { id: 'closing', label: 'Goodbye' },
])

const current = ref('entrance')
let io
onMounted(() => {
  io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (current.value = e.target.id)),
    { rootMargin: '-45% 0px -45% 0px' },
  )
  observeAll()
})
function observeAll() {
  io.disconnect()
  sections.value.forEach((s) => { const el = document.getElementById(s.id); el && io.observe(el) })
}
// re-watch sections when categories change (e.g. after the dashboard catalogue loads)
watch(sections, () => nextTick(() => io && observeAll()))
onBeforeUnmount(() => io?.disconnect())
</script>

<template>
  <SiteHeader :sections="sections" :current="current" />
  <main>
    <Storefront />
    <Welcome />
    <Directory />
    <DisplayCase v-for="(c, i) in cases" :key="c.id" :c="c" :index="i" />
    <HowToOrder />
    <ContactCard />
    <Closing />
  </main>
  <ProductCounter />
  <ViewingTray />
</template>

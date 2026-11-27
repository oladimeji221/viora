<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Logo from './Logo.vue'

const props = defineProps({ sections: Array, current: String })
const solid = ref(false)
const onScroll = () => {
  const entrance = document.getElementById('entrance')
  solid.value = entrance ? entrance.getBoundingClientRect().bottom < window.innerHeight * 0.6 : true
}
onMounted(() => { onScroll(); window.addEventListener('scroll', onScroll, { passive: true }) })
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
</script>

<template>
  <header class="bar" :class="{ solid }">
    <button class="brand" @click="go('entrance')" aria-label="Viora Luxury, back to the entrance">
      <Logo class="mark" />
      <span class="wm">VIORA<small>LUXURY</small></span>
    </button>
    <nav>
      <button @click="go('directory')">Directory</button>
      <button @click="go('order')">How to order</button>
    </nav>
  </header>

  <nav class="rail" :class="{ solid }" aria-label="Sections">
    <button
      v-for="s in props.sections"
      :key="s.id"
      :class="{ on: s.id === props.current }"
      @click="go(s.id)"
      :aria-label="s.label"
    ><span class="tip">{{ s.label }}</span></button>
  </nav>
</template>

<style scoped>
.bar {
  position: fixed; top: 0; left: 0; right: 0; z-index: 30;
  display: flex; justify-content: space-between; align-items: center;
  padding: max(14px, env(safe-area-inset-top)) clamp(16px, 3vw, 36px) 14px;
  transition: background .5s, backdrop-filter .5s, transform .6s var(--ease), opacity .6s;
  transform: translateY(-100%); opacity: 0;
}
.bar.solid {
  transform: none; opacity: 1;
  background: linear-gradient(rgba(11,9,8,.85), rgba(11,9,8,.55));
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(207,174,103,.15);
}
.brand { display: flex; align-items: center; gap: 10px; background: none; border: 0; padding: 0; }
.mark { width: 30px; height: 30px; }
.wm { display: grid; font-family: var(--serif); font-size: 1.25rem; letter-spacing: .18em; line-height: 1; text-align: left; }
.wm small { font-size: .5rem; letter-spacing: .62em; color: var(--gold); margin-top: 3px; }
nav { display: flex; gap: 4px; }
nav button {
  background: none; border: 0; padding: 8px 12px; font-size: .68rem; letter-spacing: .2em; text-transform: uppercase; color: var(--ivory-dim);
  transition: color .3s;
}
nav button:hover { color: var(--gold); }

.rail {
  position: fixed; right: clamp(10px, 1.6vw, 22px); top: 50%; translate: 0 -50%; z-index: 30;
  display: grid; gap: 10px; opacity: 0; transition: opacity .6s; pointer-events: none;
}
.rail.solid { opacity: 1; pointer-events: auto; }
.rail button { position: relative; width: 16px; height: 16px; padding: 0; border: 0; background: none; }
.rail button::before {
  content: ''; position: absolute; inset: 4px; rotate: 45deg;
  border: 1px solid rgba(207,174,103,.6); transition: background .3s, scale .3s;
}
.rail button.on::before { background: var(--gold); scale: 1.3; }
.tip {
  position: absolute; right: 26px; top: 50%; translate: 0 -50%; white-space: nowrap;
  font-size: .62rem; letter-spacing: .16em; text-transform: uppercase; color: var(--ivory);
  background: rgba(11,9,8,.85); padding: 4px 8px; border-radius: 3px;
  opacity: 0; pointer-events: none; transition: opacity .25s;
}
.rail button:hover .tip { opacity: 1; }

@media (max-width: 700px) {
  nav button:last-child { display: none; }
  .rail { display: none; }
}
</style>

import { createApp } from 'vue'
import App from './App.vue'
import './styles/base.css'
import { loadCatalogue } from './data/catalogue'

const app = createApp(App)

// v-reveal: adds .is-in when an element scrolls into view (used for lights-on, fade-ups)
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('is-in')),
  { threshold: 0.25 },
)
app.directive('reveal', {
  mounted: (el) => io.observe(el),
  unmounted: (el) => io.unobserve(el),
})

app.mount('#app')
loadCatalogue()

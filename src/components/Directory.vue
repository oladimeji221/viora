<script setup>
import { cases, productsIn } from '../data/catalogue'

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
const extra = [
  { id: 'order', title: 'How to Order' },
  { id: 'contact', title: 'Contact & Social Media' },
]
</script>

<template>
  <section id="directory" class="room directory" v-reveal aria-labelledby="dir-title">
    <div class="wall grain" aria-hidden="true" />
    <div class="board">
      <span class="screw tl" /><span class="screw tr" /><span class="screw bl" /><span class="screw br" />
      <p class="eyebrow">Contents</p>
      <h2 id="dir-title">Store Directory</h2>
      <p class="sub">Tap a case to walk straight to it</p>

      <ol class="list">
        <li v-for="(c, i) in cases" :key="c.id" :style="{ '--d': i * 70 + 'ms' }">
          <button @click="go(c.id)">
            <span class="no">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="name">{{ c.title }}</span>
            <span class="dots" aria-hidden="true" />
            <span class="count">{{ productsIn(c.id).length }} {{ productsIn(c.id).length === 1 ? 'piece' : 'pieces' }}</span>
          </button>
        </li>
      </ol>
      <div class="rule" aria-hidden="true"><span /></div>
      <ul class="list small">
        <li v-for="(x, i) in extra" :key="x.id" :style="{ '--d': (cases.length + i) * 70 + 'ms' }">
          <button @click="go(x.id)">
            <span class="no">·</span><span class="name">{{ x.title }}</span><span class="dots" aria-hidden="true" /><span class="count">→</span>
          </button>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.directory { display: grid; place-items: center; padding: calc(64px + 3svh) 4vw 4svh; }
.wall {
  position: absolute; inset: 0; z-index: -1;
  background:
    radial-gradient(50% 50% at 50% 30%, rgba(255, 200, 130, .14), transparent 70%),
    repeating-linear-gradient(90deg, #1d130d 0 3px, #22170f 3px 7px, #1a110b 7px 11px),
    #1c130d;
}
.wall::before {
  content: ''; position: absolute; inset: 0;
  background: repeating-linear-gradient(90deg, transparent 0 calc(20% - 2px), rgba(0,0,0,.45) calc(20% - 2px) 20%);
}

.board {
  position: relative; width: min(640px, 100%);
  padding: clamp(24px, 4svh, 46px) clamp(22px, 5vw, 56px);
  background: linear-gradient(160deg, #141010, #0a0807);
  border: 2px solid transparent;
  border-image: linear-gradient(135deg, #f0d892, #8a6a2c 30%, #d8b56d 60%, #7a5c2a) 1;
  box-shadow: 0 0 0 6px #0b0807, 0 0 0 7px rgba(207,174,103,.3), 0 50px 90px -30px #000, inset 0 0 80px rgba(0,0,0,.7);
  text-align: center;
}
.screw { position: absolute; width: 9px; height: 9px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #f6e3a8, #7a5c2a); }
.screw::after { content: ''; position: absolute; inset: 4px 1px; background: rgba(0,0,0,.5); transform: rotate(35deg); }
.tl { top: 12px; left: 12px; } .tr { top: 12px; right: 12px; } .bl { bottom: 12px; left: 12px; } .br { bottom: 12px; right: 12px; }

.eyebrow { color: var(--gold); margin: 0; }
h2 {
  margin: .2rem 0 0; font-family: var(--serif); font-weight: 400; letter-spacing: .06em;
  font-size: clamp(2rem, 5vw, 3.2rem); line-height: 1.1;
  background: var(--gold-metal); -webkit-background-clip: text; background-clip: text; color: transparent;
}
.sub { margin: .3rem 0 clamp(.6rem, 2svh, 1.6rem); font-family: var(--serif); font-style: italic; color: var(--ivory-dim); }

.list { list-style: none; margin: 0; padding: 0; text-align: left; }
.list li { opacity: 0; transform: translateX(-10px); transition: opacity .7s var(--ease) var(--d), transform .7s var(--ease) var(--d); }
.directory.is-in .list li { opacity: 1; transform: none; }
.list button {
  width: 100%; display: flex; align-items: baseline; gap: .9rem; padding: clamp(.35rem, 1.1svh, .62rem) .2rem;
  background: none; border: 0; border-bottom: 1px solid rgba(207,174,103,.12); text-align: left;
  transition: background .3s, padding .3s var(--ease);
}
.list button:hover { background: rgba(207,174,103,.07); padding-left: .7rem; }
.no { font-family: var(--serif); color: var(--gold); font-size: 1rem; min-width: 1.6em; }
.name { font-family: var(--serif); font-size: clamp(1.1rem, 2.4vw, 1.35rem); color: var(--ivory); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dots { flex: 1; border-bottom: 1px dotted rgba(207,174,103,.35); transform: translateY(-4px); min-width: 12px; }
.count { font-size: .68rem; letter-spacing: .18em; text-transform: uppercase; color: var(--ivory-dim); white-space: nowrap; }
.rule { margin: 1.1rem 0 .4rem; display: flex; justify-content: center; }
.rule span { width: 8px; height: 8px; rotate: 45deg; border: 1px solid var(--gold); }
.small .name { font-size: 1.05rem; color: var(--ivory-dim); }
@media (max-width: 700px) {
  .directory { padding: calc(var(--header) + 28px) var(--gutter) var(--fab-space); }
  .board { padding: 40px 24px 34px; }
  .list button { padding: .78rem .1rem; gap: .8rem; }
  .name { font-size: 1.12rem; }
  .sub { margin-bottom: 1.4rem; }
}
@media (max-width: 480px) { .count { display: none; } }
</style>

<script setup>
import { ref } from 'vue'
import { login } from '../api'

const password = ref('')
const show = ref(false)
const busy = ref(false)
const error = ref('')

async function submit() {
  if (!password.value) return
  busy.value = true
  error.value = ''
  try { await login(password.value) } catch (e) { error.value = e.message } finally { busy.value = false }
}
</script>

<template>
  <div class="login">
    <form class="box" @submit.prevent="submit">
      <img class="logo" src="/brand/logo.webp" alt="Viora Luxury Hub Ltd" />
      <h1>Welcome back</h1>
      <p class="sub">Log in to manage your shop</p>

      <div class="field">
        <label for="pw">Password</label>
        <div class="pw">
          <input id="pw" v-model="password" class="input" :type="show ? 'text' : 'password'" autocomplete="current-password" autofocus />
          <button type="button" class="eye" @click="show = !show">{{ show ? 'Hide' : 'Show' }}</button>
        </div>
      </div>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <button class="btn primary block" :disabled="busy || !password">{{ busy ? 'Checking…' : 'Log in' }}</button>
    </form>
  </div>
</template>

<style scoped>
.login { min-height: 100svh; display: grid; place-items: center; padding: 24px; background: radial-gradient(80% 60% at 50% 0%, #fff, var(--bg)); }
.box { width: min(400px, 100%); text-align: center; }
.logo { width: 150px; margin: 0 auto 18px; background: #0b0908; border-radius: 18px; padding: 18px; }
h1 { font-size: 2.1rem; }
.sub { color: var(--muted); margin: 4px 0 28px; }
.field { text-align: left; }
.pw { position: relative; }
.pw .input { padding-right: 70px; }
.eye { position: absolute; right: 6px; top: 50%; translate: 0 -50%; background: none; border: 0; padding: 10px; color: var(--gold-ink); font-weight: 500; }
.err { color: var(--danger); background: var(--danger-soft); padding: 10px 14px; border-radius: 10px; margin: -8px 0 16px; }
</style>

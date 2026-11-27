<template>
  <!-- Official Viora mark (diamond + V). Full lockup lives at /public/brand/logo.webp -->
  <img class="viora-mark" :src="src" alt="Viora Luxury" width="164" height="192" decoding="async" />
</template>

<script setup>
const src = `${import.meta.env.BASE_URL}brand/mark.webp`
</script>

<style scoped>
.viora-mark { display: block; height: auto; object-fit: contain; }
</style>

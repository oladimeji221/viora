<template>
  <!-- Simple Viora monogram: a diamond resting in a V. Swap for the official logo file anytime. -->
  <svg viewBox="0 0 64 64" role="img" aria-label="Viora monogram">
    <defs>
      <linearGradient id="vg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f6e3a8" />
        <stop offset=".45" stop-color="#b98f43" />
        <stop offset=".7" stop-color="#ecd08f" />
        <stop offset="1" stop-color="#8d6a2c" />
      </linearGradient>
    </defs>
    <path d="M24 9h16l5 7-13 13-13-13z" fill="none" stroke="url(#vg)" stroke-width="1.6" stroke-linejoin="round" />
    <path d="M19 16h26M28 9l-3 7 7 13 7-13-3-7" fill="none" stroke="url(#vg)" stroke-width="1.1" />
    <path d="M8 26h11l13 28 13-28h11L37 60h-10z" fill="url(#vg)" />
  </svg>
</template>

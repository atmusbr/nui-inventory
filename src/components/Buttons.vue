<script setup>
import { useInventory } from "@stores/inventory";
import { theme } from "@stores/theme";

const store = useInventory();
</script>

<template>
  <div class="absolute bottom-64 left-11 space-y-3">
    <div
      v-if="theme.shadow"
      class="absolute top-1/2 -left-11 -translate-y-1/2 -translate-x-1/2 bg-gradient-radial from-from/30 to-from/0 to-[70%] size-[300%]"
    ></div>
    <div
      v-for="(btn, idx) in store.buttons"
      :key="idx"
      class="flex items-center gap-3 relative"
    >
      <div class="relative">
        <svg class="overflow-visible size-8" width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="0.5" y="0.5" width="31" height="31" rx="4" class="fill-neutral-900/50" />
          <rect x="0.5" y="0.5" width="31" height="31" rx="4" fill="url(#button)" />
          <rect x="0.5" y="0.5" width="31" height="31" rx="4" class="stroke-main stroke-2" />
          <defs>
            <linearGradient id="button" x1="16" y1="0" x2="16" y2="32" gradientUnits="userSpaceOnUse">
              <stop style="stop-color: rgb(var(--main))" stop-opacity="0" />
              <stop offset="1" style="stop-color: rgb(var(--main))" stop-opacity="0.2" />
            </linearGradient>
          </defs>
        </svg>

        <p class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-bold">
          {{ btn.Letter }}
        </p>
      </div>
      <div class="font-semibold drop-shadow-light">{{ btn.Text }}</div>
    </div>
  </div>
</template>

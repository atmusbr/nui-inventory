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
      <div
        :class="[
          'relative size-8 flex items-center justify-center rounded-md font-bold',
          theme.grayscale ? 'bg-black text-white' : 'bg-main text-mainText',
        ]"
      >
        <div
          :class="[
            'absolute rounded top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 border border-dashed size-7',
            theme.grayscale ? 'border-white/30' : 'border-from/30',
          ]"
        ></div>
        <p>{{ btn.Letter }}</p>
      </div>
      <div class="font-semibold drop-shadow-light">{{ btn.Text }}</div>
    </div>
  </div>
</template>

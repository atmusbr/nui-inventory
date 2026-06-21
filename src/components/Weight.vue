<script setup>
import { theme } from "@stores/theme";
import { formatWeight } from "@utils/formatNumber";

defineProps({ min: {}, max: {} });
</script>

<template>
  <div class="flex items-center gap-3">
    <div class="whitespace-nowrap text-xs">
      <span class="font-bold">{{ formatWeight(min || 0) }}</span>
      <span class="text-white/30">
        /
        {{ formatWeight(max || 0) }}
        Kg</span
      >
    </div>
    <div class="w-full h-1 bg-white/[0.08] rounded-full overflow-hidden">
      <div
        :class="[
          'max-w-full h-full rounded-full',
          theme.grayscale ? 'bg-white' : 'bg-main',
        ]"
        :style="{ width: Math.max(0, Math.min(100, (min / max) * 100)) + '%' }"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { theme } from "@stores/theme";

defineProps({
  title: {},
  value: {},
  fill: { type: Boolean },
  calligraphy: { type: Boolean },
});
</script>

<template>
  <div
    :class="[
      'flex flex-col justify-between pt-1 border-b border-black/15 px-2',
      {
        'flex-1': fill,
        'overflow-hidden': fill && !calligraphy,
      },
    ]"
  >
    <p
      :class="[
        'font-bold text-xs italic truncate',
        theme.grayscale ? 'text-neutral-400' : 'text-identity',
      ]"
    >
      {{ title }}
    </p>
    <p
      :class="[
        'truncate',
        { 'font-herr-von-muellerhoff text-3xl -mb-2.5': calligraphy },
      ]"
    >
      {{ value }}
    </p>
  </div>
</template>

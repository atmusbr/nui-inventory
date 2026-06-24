<script setup>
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
        'text-[0.48rem] font-semibold uppercase tracking-[0.18em] truncate mb-0.5',
        'text-neutral-500',
      ]"
    >
      {{ title }}
    </p>
    <p
      :class="[
        'truncate text-[0.8rem] font-medium text-black/85',
        {
          'font-herr-von-muellerhoff text-3xl -mb-2.5 font-normal': calligraphy,
        },
      ]"
    >
      {{ value }}
    </p>
  </div>
</template>

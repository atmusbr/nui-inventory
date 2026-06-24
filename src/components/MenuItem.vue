<script setup>
import { useInventory } from "@stores/inventory";
import { theme } from "@stores/theme";

const store = useInventory();

defineProps({
  active: { type: Boolean },
  isFirst: { type: Boolean },
  icon: {},
  title: {},
  description: {},
});

const emit = defineEmits(["click"]);

const onClick = () => {
  if (!store.blocked) emit("click");
};
</script>

<template>
  <div v-if="!isFirst" class="border-t-2 border-white/10 w-20"></div>
  <button
    :class="[
      'flex items-center gap-4 text-left group',
      store.blocked ? 'cursor-default' : '',
    ]"
    @click="onClick"
  >
    <div
      :class="[
        'rounded-md ring-1 size-12 flex items-center justify-center transition',
        active
          ? theme.grayscale
            ? 'bg-white text-from ring-white'
            : 'bg-main text-mainText ring-main'
          : 'bg-white/[0.02] ring-white/[0.08] text-white/50' +
            (store.blocked ? '' : ' group-hover:text-white'),
      ]"
    >
      <component :is="icon" class="size-6" />
    </div>
    <div class="flex-1">
      <h2
        :class="[
          'text-xl font-semibold truncate',
          active
            ? ''
            : 'text-white/60' +
              (store.blocked
                ? ''
                : ' transition-colors group-hover:text-white'),
        ]"
      >
        {{ title }}
      </h2>
      <p
        :class="[
          'text-xs transition-colors',
          active
            ? 'text-white/50'
            : 'text-white/30' +
              (store.blocked ? '' : ' group-hover:text-white/50'),
        ]"
      >
        {{ description }}
      </p>
    </div>
  </button>
</template>

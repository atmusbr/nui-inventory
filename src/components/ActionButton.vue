<script setup>
import { ref, watch } from "vue";
import { useInventory } from "@stores/inventory";
import { theme } from "@stores/theme";

const active = ref(false);
const store = useInventory();
const props = defineProps({
  icon: {},
  tooltip: {},
  action: {},
  highlight: { type: Boolean },
});

const onMouseup = (e) => {
  if (store.draggingItem !== null) {
    if (store.draggingItem.from !== "secondary") {
      store.from.side = store.draggingItem.from;
      store.from.slot = store.draggingItem.slot;
      store[props.action](e.shiftKey);
    }
    store.draggingItem = null;
    store.dropZone.from = null;
    store.dropZone.slot = null;
  }
};
const onMouseenter = () => {
  if (store.draggingItem) active.value = true;
};
const onMouseleave = () => {
  active.value = false;
};

watch(
  () => store.draggingItem,
  () => {
    active.value = false;
  },
);
</script>

<template>
  <div
    v-tooltip="tooltip"
    :class="[
      'text-center size-16 min-w-16 rounded-md ring-1 transition flex items-center justify-center font-semibold',
      active
        ? theme.grayscale
          ? 'bg-white ring-white text-black'
          : 'bg-main ring-main text-mainText'
        : 'bg-white/[0.02] ring-white/[0.08] text-white/50',
    ]"
    @mouseup="onMouseup"
    @mouseenter="onMouseenter"
    @mouseleave="onMouseleave"
  >
    <component :is="icon" class="size-8 min-w-8" />
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from "vue";
import { useRoute } from "vue-router";
import { useInventory } from "@stores/inventory";
import { theme } from "@stores/theme";
import { useKeyboard } from "@composables/useKeyboard";

import Menu from "@components/Menu.vue";
import Slot from "@components/Slot.vue";
import Tooltip from "@components/Tooltip.vue";
import Toasts from "@components/Toasts.vue";
import Scribble from "@icons/Scribble.vue";

const route = useRoute();
const store = useInventory();

useKeyboard("Escape", () => {
  if (store.display) store.close();
});

const onShiftDown = (e) => {
  if (store.draggingItem && e.key === "Shift") {
    e.preventDefault();
    store.draggingItem.amount =
      store.draggingItem.fromAmount ||
      Math.min(parseInt(store.amount) || 1, store.draggingItem.fromAmount);
  }
};
const onShiftUp = (e) => {
  if (store.draggingItem && e.key === "Shift") {
    e.preventDefault();
    store.draggingItem.amount = Math.min(
      parseInt(store.amount) || 1,
      store.draggingItem.fromAmount,
    );
  }
};

onMounted(() => {
  window.addEventListener("mousemove", store.updateMousePosition);
  window.addEventListener("mouseup", store.onMouseUp);
  window.addEventListener("keydown", onShiftDown);
  window.addEventListener("keyup", onShiftUp);
});
onUnmounted(() => {
  window.removeEventListener("mousemove", store.updateMousePosition);
  window.removeEventListener("mouseup", store.onMouseUp);
  window.removeEventListener("keydown", onShiftDown);
  window.removeEventListener("keyup", onShiftUp);
});
</script>

<template>
  <div class="absolute top-0 left-0 flex items-center justify-center size-full">
    <Transition name="fade">
      <div v-if="store.display" class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none">
        <div class="opacity-50">
          <Scribble :class="[
            'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
            theme.grayscale ? 'text-white' : 'text-main',
          ]" />
          <div :class="[
            'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
            theme.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]" />
          <Scribble :class="[
            'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
            theme.grayscale ? 'text-white opacity-50' : 'text-main',
          ]" />
          <div :class="[
            'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
            theme.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]" />
          <Scribble :class="[
            'absolute -bottom-[14.5rem] -right-[12rem] w-[50rem] h-[50rem] opacity-5',
            theme.grayscale ? 'text-white' : 'text-main',
          ]" />
          <div :class="[
            'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
            theme.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]" />
          <Scribble :class="[
            'absolute -bottom-[12.5rem] -right-[5.75rem] w-[36rem] h-[35rem]',
            theme.grayscale ? 'text-white opacity-50' : 'text-main',
          ]" />
          <div :class="[
            'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
            theme.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]" />
        </div>
      </div>
    </Transition>
    <Menu v-if="theme.inventory.missions || theme.inventory.skinweapon" />
    <router-view v-slot="{ Component }">
      <Transition name="fade">
        <component :is="Component" :key="route.fullPath"
          class="absolute z-20 top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2" />
      </Transition>
    </router-view>
    <Slot v-if="store.draggingItem && store.draggingItem.isDragging" :slot="store.draggingItem.slot"
      :from="store.draggingItem.from" class="absolute -translate-x-1/2 -translate-y-1/2 z-[9999] pointer-events-none"
      :style="{
        left: store.draggingItem.position.x + 'px',
        top: store.draggingItem.position.y + 'px',
      }" is-clone />
    <Tooltip />
    <Toasts />
  </div>
</template>

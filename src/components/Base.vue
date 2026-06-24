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
      <div
        v-if="store.display"
        class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none"
      >
        <div class="opacity-50">
          <div
            :class="[
              'absolute top-0 left-0 -translate-y-1/2 -translate-x-1/2 size-[81rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
          <div
            :class="[
              'absolute bottom-0 right-0 translate-y-1/2 translate-x-1/2 size-[81rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
        </div>
      </div>
    </Transition>
    <Menu v-if="theme.inventory.missions || theme.inventory.blueprint" />
    <router-view v-slot="{ Component }">
      <Transition name="fade">
        <component
          :is="Component"
          :key="route.fullPath"
          class="absolute z-20 top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2"
        />
      </Transition>
    </router-view>
    <Slot
      v-if="store.draggingItem && store.draggingItem.isDragging"
      :slot="store.draggingItem.slot"
      :from="store.draggingItem.from"
      class="absolute -translate-x-1/2 -translate-y-1/2 z-[9999] pointer-events-none"
      :style="{
        left: store.draggingItem.position.x + 'px',
        top: store.draggingItem.position.y + 'px',
      }"
      is-clone
    />
    <Tooltip />
    <Toasts />
  </div>
</template>

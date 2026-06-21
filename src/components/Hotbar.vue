<script setup>
import { useInventory } from "@stores/inventory";
import Slot from "@components/Slot.vue";

const store = useInventory();
</script>

<template>
  <Transition name="fade-bottom">
    <div
      v-if="store.hotbar"
      class="absolute z-[9999] bottom-0 pb-24 left-1/2 -translate-x-1/2 grid grid-cols-4 gap-3"
    >
      <div class="relative bg-default rounded-md">
        <Slot from="primary" slot="0" size="sm" />
      </div>
      <div class="relative bg-default rounded-md">
        <Slot from="primary" slot="1" size="sm" />
      </div>
      <div class="relative bg-default rounded-md">
        <Slot from="primary" slot="2" size="sm" />
      </div>
      <div class="relative bg-default rounded-md">
        <Slot from="primary" slot="3" size="sm" />
      </div>
    </div>
  </Transition>
</template>

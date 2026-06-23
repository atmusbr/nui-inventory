<script setup>
import { useInventory } from "@stores/inventory";
import Slot from "@components/Slot.vue";

const store = useInventory();
</script>

<template>
  <Transition name="fade-left">
    <div
      v-if="store.hotbar"
      class="absolute z-[9999] top-1/2 pl-16 left-0 -translate-y-1/2 grid gap-3 pointer-events-none"
    >
      <div class="relative bg-default rounded-md">
        <Slot from="primary" slot="0" />
      </div>
      <div class="relative bg-default rounded-md">
        <Slot from="primary" slot="1" />
      </div>
      <div class="relative bg-default rounded-md">
        <Slot from="primary" slot="2" />
      </div>
      <div class="relative bg-default rounded-md">
        <Slot from="primary" slot="3" />
      </div>
    </div>
  </Transition>
</template>

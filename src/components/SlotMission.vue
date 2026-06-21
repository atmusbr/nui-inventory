<script setup>
import { computed } from "vue";
import { useInventory } from "@stores/inventory";
import { theme } from "@stores/theme";
import itemImage from "@utils/itemImage";
import { formatNumber } from "@utils/formatNumber";
import CardSlot from "@components/CardSlot.vue";

const store = useInventory();
const props = defineProps({ item: {}, amount: {} });

const itemData = computed(() => {
  const key = props.item.split("-")[0];
  return (key && theme.value.items[key]) || null;
});

const onEnter = (e) => {
  store.showTooltip(e, { key: props.item, amount: props.amount });
};
const onLeave = () => {
  store.hideTooltip();
};
const onMove = (e) => {
  if (store.tooltip.display) store.updateTooltipPosition(e);
};
</script>

<template>
  <CardSlot
    size="xs"
    :rarity="itemData ? itemData.Rarity : undefined"
    :has-item="!!itemData"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
    @mousemove="onMove"
  >
    <div v-if="itemData" class="size-full flex flex-col justify-between p-2.5">
      <div
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[80%] bg-contain bg-center bg-no-repeat"
        :style="{ backgroundImage: `url('${itemImage(itemData.Index)}')` }"
      ></div>
      <p class="absolute bottom-1 left-1.5 text-3xs">
        x{{ formatNumber(amount || 1) }}
      </p>
    </div>
  </CardSlot>
</template>

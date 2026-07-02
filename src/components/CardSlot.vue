<script setup>
import { computed } from "vue";
import { useInventory } from "@stores/inventory";
import { theme } from "@stores/theme";
import Corner from "@icons/Corner.vue";

const props = defineProps({
  rarity: {},
  hasItem: { type: Boolean },
  size: { default: "md" },
  isLocked: { type: Boolean },
  isDisabled: { type: Boolean },
});

const store = useInventory();
const rarities = ["common", "rare", "epic", "legendary"];

const hasRarity = computed(
  () => props.rarity && rarities.includes(props.rarity),
);
const canHover = computed(
  () => !store.draggingItem || !store.draggingItem.isDragging,
);

const classes = computed(() => {
  const list = [];
  if (props.size === "xs") list.push("size-12");
  else if (props.size === "sm") list.push("size-24");
  else list.push("size-32");

  if (props.isLocked || props.isDisabled) {
    if (props.isLocked)
      list.push(
        "bg-white/5 ring-white/10 cursor-pointer " +
          (theme.value.grayscale
            ? "hover:bg-white/10 hover:ring-white/30"
            : "hover:bg-main/10 hover:ring-main/50"),
      );
    else list.push("bg-white/[0.015] ring-white/5 cursor-not-allowed");
    return list;
  }

  // Cor base
  if (props.hasItem && hasRarity.value)
    switch (props.rarity) {
      case "common":
        list.push("bg-common/5", "ring-common/50");
        break;
      case "rare":
        list.push("bg-rare/5", "ring-rare/50");
        break;
      case "epic":
        list.push("bg-epic/5", "ring-epic/50");
        break;
      case "legendary":
        list.push("bg-legendary/5", "ring-legendary/50");
        break;
    }
  else list.push("bg-white/5", "ring-white/10");

  // Hover
  if (props.hasItem) {
    if (hasRarity.value && canHover.value && !store.blocked)
      switch (props.rarity) {
        case "common":
          list.push("hover:bg-common/15");
          break;
        case "rare":
          list.push("hover:bg-rare/15");
          break;
        case "epic":
          list.push("hover:bg-epic/15");
          break;
        case "legendary":
          list.push("hover:bg-legendary/15");
          break;
      }
    if (!hasRarity.value || !canHover.value || store.blocked)
      theme.value.grayscale
        ? list.push("hover:bg-white/10", "hover:ring-white/30")
        : list.push("hover:bg-main/10", "hover:ring-main/50");
  }
  return list;
});

const shadowClass = computed(() => {
  switch (props.rarity) {
    case "common":
      return "shadow-common/20";
    case "rare":
      return "shadow-rare/20";
    case "epic":
      return "shadow-epic/20";
    case "legendary":
      return "shadow-legendary/20";
    default:
      return "shadow-transparent";
  }
});

const iconClass = computed(() => {
  switch (props.rarity) {
    case "common":
      return "text-common";
    case "rare":
      return "text-rare";
    case "epic":
      return "text-epic";
    case "legendary":
      return "text-legendary";
    default:
      return "text-transparent";
  }
});
</script>

<template>
  <div
    :class="[
      'aspect-square rounded-md ring-1 flex flex-col overflow-hidden group transition',
      classes,
    ]"
  >
    <div class="relative flex-1">
      <div
        :class="[
          'absolute bottom-0 left-0 translate-y-1/2 w-full scale-x-150 scale-y-110 aspect-square bg-item',
          shadowClass,
        ]"
      ></div>
      <Corner
        :class="[
          'absolute bottom-0 right-0 z-0 opacity-50',
          [
            iconClass,
            size == 'xs' ? 'size-4' : size == 'sm' ? 'size-5' : 'size-6',
          ],
        ]"
      />
      <slot />
    </div>
  </div>
</template>

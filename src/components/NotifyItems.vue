<script setup>
import { itemToasts } from "@stores/notifyItems";
import { theme } from "@stores/theme";
import itemImage from "@utils/itemImage";
import { formatNumber } from "@utils/formatNumber";
import Corner from "@icons/Corner.vue";

const rarities = ["common", "rare", "epic", "legendary"];

const imageUrl = (index) => {
  if (!index) return "";
  const key = index.split("-")?.[0];
  const data = theme.value.items && key ? theme.value.items[key] : null;
  return data && data.Index ? itemImage(data.Index) : "";
};

const hasRarity = (index) => {
  if (!index) return false;
  const key = index.split("-")?.[0];
  const data = theme.value.items && key ? theme.value.items[key] : null;
  return !!(data && data.Rarity && rarities.includes(data.Rarity));
};

const rarityClass = (index, kind) => {
  if (!index || !kind) return "";
  const key = index.split("-")?.[0];
  const data = theme.value.items && key ? theme.value.items[key] : null;
  if (!data || !hasRarity(index)) return "";
  switch (data.Rarity) {
    case "common":
      if (kind === "icon") return "text-common";
      if (kind === "shadow") return "shadow-common/20";
      break;
    case "rare":
      if (kind === "icon") return "text-rare";
      if (kind === "shadow") return "shadow-rare/20";
      break;
    case "epic":
      if (kind === "icon") return "text-epic";
      if (kind === "shadow") return "shadow-epic/20";
      break;
    case "legendary":
      if (kind === "icon") return "text-legendary";
      if (kind === "shadow") return "shadow-legendary/20";
  }
};
</script>

<template>
  <TransitionGroup
    name="item"
    tag="ul"
    class="absolute w-full bottom-40 left-1/2 -translate-x-1/2 h-[7.6rem] flex items-center justify-center gap-4 z-[1000] pointer-events-none"
  >
    <li
      v-for="toast in itemToasts"
      :key="toast.id"
      class="w-[7.6rem] aspect-square rounded-md p-2.5 flex flex-col items-stretch gap-1 overflow-hidden relative before:content-[''] before:absolute before:top-0 before:left-0 before:size-full before:rounded-md before:bg-white/[0.02] before:ring-1 before:ring-white/[0.08] before:z-10 bg-default"
    >
      <div
        v-if="hasRarity(toast.index)"
        :class="[
          'absolute z-20 bottom-0 left-0 translate-y-1/2 w-full scale-x-150 scale-y-110 aspect-square bg-item',
          rarityClass(toast.index, 'shadow'),
        ]"
      ></div>
      <Corner
        v-if="hasRarity(toast.index)"
        :class="[
          'absolute bottom-0 right-0 size-6 z-20 opacity-50',
          rarityClass(toast.index, 'icon'),
        ]"
      />
      <div
        class="absolute top-0 left-0 size-full bg-center bg-no-repeat bg-[length:60%] z-30"
        :style="{ backgroundImage: `url(${imageUrl(toast.index)})` }"
      ></div>
      <div class="relative z-50 flex items-center text-xs gap-2 transition-all">
        <div
          :class="[
            'size-4 min-w-4 min-h-4 rounded flex items-center justify-center whitespace-nowrap overflow-hidden font-light',
            toast.amount <= 0
              ? 'text-lg text-notifyitem-remove-letter bg-notifyitem-remove-background'
              : 'text-base text-notifyitem-add-letter bg-notifyitem-add-background',
          ]"
        >
          {{ toast.amount <= 0 ? "-" : "+" }}
        </div>
        <div class="flex-1 truncate text-white/50">
          {{ toast.amount <= 0 ? "Removido" : "Adicionado" }}
        </div>
      </div>
      <div
        class="absolute bottom-2.5 left-2.5 z-50 flex items-center justify-end text-xs gap-2 transition-all text-white/30"
      >
        <p>x{{ formatNumber(Math.abs(toast.amount)) }}</p>
      </div>
    </li>
  </TransitionGroup>
</template>

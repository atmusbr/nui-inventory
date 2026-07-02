<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useInventory } from "@stores/inventory";
import { theme } from "@stores/theme";
import itemImage from "@utils/itemImage";
import { formatNumber, formatWeight } from "@utils/formatNumber";
import Corner from "@icons/Corner.vue";

const store = useInventory();
const tooltipRef = ref(null);
const rarityNames = {
  common: "Comum",
  rare: "Raro",
  epic: "Épico",
  legendary: "Lendário",
};

const style = computed(() => {
  if (!tooltipRef.value)
    return {
      left: `${store.tooltip.position.x}px`,
      top: `${store.tooltip.position.y}px`,
      transform: "translate(0, 0)",
    };
  const rect = tooltipRef.value.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = store.tooltip.position.x + 12;
  let top = store.tooltip.position.y + 12;
  if (left + rect.width > vw) left = vw - rect.width - 10;
  if (left < 0) left = 10;
  if (top + rect.height > vh) top = vh - rect.height - 10;
  if (top < 0) top = 10;
  return { left: `${left}px`, top: `${top}px`, transform: "translate(0, 0)" };
});

const requiredItems = computed(() => {
	if (!store.tooltip.item?.required) {
		return [];
	}

	return Object.entries(store.tooltip.item.required)
		.map(([key, amount]) => {
			const data = theme.value.items[key];
			return data
				? { key, amount, data }
				: null;
		})
		.filter(Boolean);
});

const itemProgress = computed(() => {
	const item = store.tooltip.item;

	if (!item) return null;

	if (typeof item.charges === "number")
		return Math.max(0, Math.min(100, item.charges));

	if (typeof item.durability === "number") {
		const maxDuration = 3600 * (item.days || 1);
		const percentage = ((maxDuration - Math.min(maxDuration, item.durability + store.activeTime)) / maxDuration) * 100;
		return Math.max(0, Math.min(100, percentage));
	}

	return null;
});

const itemProgressColor = computed(() => {
	if (typeof itemProgress.value !== "number")
		return "#4b9127";

	const progress = itemProgress.value;
	if (progress <= 20) return "#912727";
	if (progress <= 40) return "#916227";
	if (progress <= 60) return "#918027";
	if (progress <= 80) return "#809127";

	return "#4b9127";
});

const durabilityRemaining = computed(() => {
	const item = store.tooltip.item;
	if (!item || typeof item.durability !== "number") {
		return null;
	}

	const maxDuration = 3600 * (item.days || 1);
	const remaining = maxDuration - Math.min(maxDuration, item.durability + store.activeTime);
	if (remaining <= 0)
		return "0s";

	const days = Math.floor(remaining / 86400);
	const hours = Math.floor((remaining % 86400) / 3600);
	const minutes = Math.floor((remaining % 3600) / 60);
	const seconds = Math.floor(remaining % 60);

	const parts = [];
	if (days > 0) parts.push(`${days}d`);
	if (hours > 0) parts.push(`${hours}h`);
	if (minutes > 0) parts.push(`${minutes}m`);
	if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);

	return parts.join(" ");
});

const hasProgress = computed(() => {
	const item = store.tooltip.item;
	if (!item) return false;

	const hasDurability = item.hasOwnProperty("durability") && typeof item.durability === "number";
	const hasCharges = item.hasOwnProperty("charges") && typeof item.charges === "number";
	if (!hasDurability && !hasCharges) return false;

	return ((itemProgress.value !== null && itemProgress.value >= 0) || hasCharges);
});

onMounted(() => {
  if (tooltipRef.value) document.body.appendChild(tooltipRef.value);
});
onUnmounted(() => {
  if (tooltipRef.value && tooltipRef.value.parentNode)
    tooltipRef.value.parentNode.removeChild(tooltipRef.value);
});
</script>

<template>
  <Transition name="fade">
    <div
      v-if="
        store.tooltip.display &&
        !store.draggingItem?.isDragging &&
        !store.blocked
      "
      ref="tooltipRef"
      class="fixed z-[9999] bg-from/90 py-4 px-5 rounded-md pointer-events-none w-80 text-sm"
      :style="style"
    >
      <div v-if="store.tooltip.item">
        <h3 class="text-lg font-semibold">{{
          store.tooltip.item.Data.Name
        }}</h3>
        <p
          v-if="store.tooltip.item.desc || store.tooltip.item.Data.Description"
          class="text-white/50 text-xs mt-1"
          v-html="
            store.tooltip.item.desc || store.tooltip.item.Data.Description
          "
        ></p>
        <div class="flex items-center gap-2 my-3">
          <div class="flex-1 border-t border-white/10" />
          <div class="size-2 border border-white/10 rotate-45" />
          <div class="flex-1 border-t border-white/10" />
        </div>
        <template
          v-if="
            store.tooltip.item.required &&
            requiredItems.length > 0 &&
            store.tooltip.from &&
            'secondary' == store.tooltip.from
          "
        >
          <div class="grid gap-2">
            <template
              v-for="{key,amount,data} in requiredItems"
              :key="`crafting-${store.tooltip.item.key}-${key}`"
            >
              <div
                v-if="data"
                :class="[
                  'relative overflow-hidden bg-white/5 ring-1 ring-white/[0.08] rounded-md py-1 px-2 text-xs text-white/50 leading-5 flex items-center gap-2 bg-gradient-to-l',
                  {
                    'from-common/10': 'common' == data?.Rarity,
                    'from-rare/10': 'rare' == data?.Rarity,
                    'from-epic/10': 'epic' == data?.Rarity,
                    'from-legendary/10': 'legendary' == data?.Rarity,
                  },
                ]"
              >
                <div
                  class="relative size-7 bg-center bg-contain bg-no-repeat"
                  :style="{
                    backgroundImage: `url(${itemImage(data.Index)})`,
                  }"
                ></div>
                <p
                  :class="[
                    'relative truncate',
                    {
                      'text-common': 'common' == data?.Rarity,
                      'text-rare': 'rare' == data?.Rarity,
                      'text-epic':'epic' == data?.Rarity,
                      'text-legendary':'legendary' == data?.Rarity,
                    },
                  ]"
                >
                  {{ formatNumber(amount) }}x
                  {{ data.Name }}
                </p>
                <Corner
                  v-if="rarityNames[data.Rarity]"
                  :class="[
                    'absolute bottom-0 right-0 z-0 size-3',
                    {
                      'text-common': 'common' == data.Rarity,
                      'text-rare': 'rare' == data.Rarity,
                      'text-epic': 'epic' == data.Rarity,
                      'text-legendary': 'legendary' == data.Rarity,
                    },
                  ]"
                />
              </div>
            </template>
          </div>
          <div class="border-t border-white/10 my-3"></div>
        </template>
        <div class="text-xs space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-white/50">
              {{
                "Shops" == store.type &&
                store.tooltip.from &&
                "secondary" == store.tooltip.from &&
                "crafting" != store.resource
                  ? "Preço"
                  : "Quantidade"
              }}:
            </span>
            <span>
              {{
                "Shops" == store.type &&
                store.tooltip.from &&
                "secondary" == store.tooltip.from &&
                "crafting" != store.resource
                  ? theme.currency
                  : "x"
              }}{{
                formatNumber(
                  ("Shops" == store.type &&
                  store.tooltip.from &&
                  "secondary" == store.tooltip.from
                    ? store.tooltip.item.price
                    : store.tooltip.item.amount) || 1,
                )
              }}
            </span>
          </div>
          <div
            v-if="
              store.tooltip.item.Data.Weight &&
              store.tooltip.item.Data.Weight > 0
            "
            class="flex items-center justify-between gap-2"
          >
            <span class="text-white/50">Peso:</span>
            <span>
              {{
                formatWeight(
                  (store.tooltip.item.amount || 1) *
                    store.tooltip.item.Data.Weight,
                )
              }}
              Kg</span
            >
          </div>
          <div
            v-if="hasProgress"
            class="flex items-center justify-between gap-2"
          >
            <span class="text-white/50">Durabilidade:</span>
            <span
              v-if="durabilityRemaining"
              class="font-bold"
              :style="{ color: itemProgressColor }"
            >
              {{ durabilityRemaining }}
            </span>

            <span
              v-else
              class="font-bold"
              :style="{ color: itemProgressColor }"
            >
              {{ Math.floor(itemProgress || 0) }}%
            </span>
          </div>
          <div
            v-if="
              store.tooltip.item.Data.Economy &&
              store.tooltip.item.Data.Economy > 0
            "
            class="flex items-center justify-between gap-2"
          >
            <span class="text-white/50">Economia:</span>
            <span
              >{{ theme.currency
              }}{{ formatNumber(store.tooltip.item.Data.Economy) }}</span
            >
          </div>
          <div
            v-if="
              store.tooltip.item.Data.Rarity &&
              rarityNames[store.tooltip.item.Data.Rarity]
            "
            class="flex items-center justify-between gap-2"
          >
            <span class="text-white/50">Raridade:</span>
            <span
              :class="{
                'text-common': 'common' == store.tooltip.item.Data.Rarity,
                'text-rare': 'rare' == store.tooltip.item.Data.Rarity,
                'text-epic': 'epic' == store.tooltip.item.Data.Rarity,
                'text-legendary': 'legendary' == store.tooltip.item.Data.Rarity,
              }"
            >
              {{ rarityNames[store.tooltip.item.Data.Rarity] }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

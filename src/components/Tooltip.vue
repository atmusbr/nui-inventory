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
        <div class="border-t border-white/10 my-3"></div>
        <template
          v-if="
            store.tooltip.item.required &&
            Object.values(store.tooltip.item.required || {}).length > 0 &&
            store.tooltip.from &&
            'secondary' == store.tooltip.from
          "
        >
          <div class="grid gap-2">
            <template
              v-for="[key, qty] in Object.entries(
                store.tooltip.item.required || {},
              )"
              :key="`crafting-${store.tooltip.item.key}-${key}`"
            >
              <div
                v-if="theme.items[key]"
                :class="[
                  'relative overflow-hidden bg-white/5 ring-1 ring-white/[0.08] rounded-md py-1 px-2 text-xs text-white/50 leading-5 flex items-center gap-2 bg-gradient-to-l',
                  {
                    'from-common/10':
                      theme.items[key].Rarity &&
                      'common' == theme.items[key].Rarity,
                    'from-rare/10':
                      theme.items[key].Rarity &&
                      'rare' == theme.items[key].Rarity,
                    'from-epic/10':
                      theme.items[key].Rarity &&
                      'epic' == theme.items[key].Rarity,
                    'from-legendary/10':
                      theme.items[key].Rarity &&
                      'legendary' == theme.items[key].Rarity,
                  },
                ]"
              >
                <div
                  class="relative size-7 bg-center bg-contain bg-no-repeat"
                  :style="{
                    backgroundImage: `url(${itemImage(theme.items[key].Index)})`,
                  }"
                ></div>
                <p
                  :class="[
                    'relative truncate',
                    {
                      'text-common':
                        theme.items[key].Rarity &&
                        'common' == theme.items[key].Rarity,
                      'text-rare':
                        theme.items[key].Rarity &&
                        'rare' == theme.items[key].Rarity,
                      'text-epic':
                        theme.items[key].Rarity &&
                        'epic' == theme.items[key].Rarity,
                      'text-legendary':
                        theme.items[key].Rarity &&
                        'legendary' == theme.items[key].Rarity,
                    },
                  ]"
                >
                  {{ formatNumber(qty) }}x
                  {{ theme.items[key].Name }}
                </p>
                <Corner
                  v-if="
                    theme.items[key].Rarity &&
                    rarityNames[theme.items[key].Rarity]
                  "
                  :class="[
                    'absolute bottom-0 right-0 z-0 size-3',
                    {
                      'text-common':
                        theme.items[key].Rarity &&
                        'common' == theme.items[key].Rarity,
                      'text-rare':
                        theme.items[key].Rarity &&
                        'rare' == theme.items[key].Rarity,
                      'text-epic':
                        theme.items[key].Rarity &&
                        'epic' == theme.items[key].Rarity,
                      'text-legendary':
                        theme.items[key].Rarity &&
                        'legendary' == theme.items[key].Rarity,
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
          <div class="flex items-center justify-between gap-2">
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

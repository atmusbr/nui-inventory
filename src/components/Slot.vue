<script setup>
import { ref, computed } from "vue";
import { useInventory } from "@stores/inventory";
import { theme } from "@stores/theme";
import itemImage from "@utils/itemImage";
import { formatNumber, formatWeight } from "@utils/formatNumber";
import CardSlot from "@components/CardSlot.vue";
import Lock from "@icons/Lock.vue";
import Scribble from "@icons/Scribble.vue";

const store = useInventory();
const hovering = ref(false);
const emit = defineEmits(["purchase"]);
const props = defineProps({
  from: {},
  slot: {},
  size: { default: "md" },
  isClone: { type: Boolean },
  isLocked: { type: Boolean },
  isDisabled: { type: Boolean },
});

const onPurchase = () => {
  if (props.isLocked) emit("purchase");
};

const slotIndex = computed(() => parseInt(props.slot));
const isSm = computed(() => props.size === "sm");

const item = computed(() => {
  if (props.from === "primary") return store.primary.items[props.slot] || null;
  if (Array.isArray(store.secondary.items)) {
    const i = parseInt(props.slot);
    return store.secondary.items[i] || null;
  }
  return store.secondary.items[props.slot] || null;
});

const itemData = computed(() => {
  const key = item.value?.key.split("-")[0];
  return (key && theme.value.items[key]) || null;
});

const durability = computed(() => {
	if (!item.value) {
		return null;
	}

	if (typeof item.value.charges === "number") {
		return Math.max(0, Math.min(100, item.value.charges));
	}

	if (typeof item.value.durability === "number") {
		const maxDuration = 3600 * (item.value.days || 1);
		const percentage = ((maxDuration - Math.min(maxDuration, item.value.durability + store.activeTime)) / maxDuration) * 100;
		return Math.max(0, Math.min(100, percentage));
	}

	return null;
});

const durabilityColor = computed(() => {
  if (typeof durability.value !== "number") return "#4b9127";
  let color = "#4b9127";
  const v = durability.value;
  if (v >= 61 && v <= 80) color = "#809127";
  if (v >= 41 && v <= 60) color = "#918027";
  if (v >= 21 && v <= 40) color = "#916227";
  if (v <= 20) color = "#912727";
  return color;
});

const showDurability = computed(() => {
  if (!item.value) return false;
  if (
    !(
      (item.value.hasOwnProperty("durability") &&
        typeof item.value.durability === "number") ||
      (item.value.hasOwnProperty("charges") &&
        typeof item.value.charges === "number")
    )
  )
    return false;
  return (
    ((props.from === "primary" ||
      (props.from === "secondary" &&
        (store.type === "Chest" || store.type === "Inspect")) ||
      store.type === "Inventory") &&
      durability.value !== null &&
      durability.value >= 0) ||
    item.value.hasOwnProperty("charges")
  );
});

const onTooltipEnter = (e) => {
  hovering.value = true;
  if (!store.draggingItem && item.value)
    store.showTooltip(e, item.value, props.from);
};
const onTooltipLeave = () => {
  hovering.value = false;
  store.hideTooltip();
};
const onTooltipMove = (e) => {
  if (store.tooltip.display) store.updateTooltipPosition(e);
};

const startDrag = (e) => {
  if (e.button !== 0) return;
  store.mouse.start.x = e.clientX;
  store.mouse.start.y = e.clientY;
  let raw;
  if (props.from === "primary") raw = store.primary.items[props.slot];
  else if (Array.isArray(store.secondary.items))
    raw = store.secondary.items[parseInt(props.slot)];
  else raw = store.secondary.items[props.slot];
  if (itemData.value && raw) {
    store.draggingItem = {
      isDragging: false,
      item: itemData.value,
      amount: store.amount ? Math.min(parseInt(store.amount), raw.amount) : 1,
      fromAmount: raw.amount,
      slot: props.slot,
      from: props.from,
      position: { x: e.clientX, y: e.clientY },
    };
    e.preventDefault();
  }
};

const rightClick = (e) => {
  if (e.button !== 2) return;
  store.from.side = props.from;
  store.from.slot = props.slot;
  if (props.from === "primary") {
    if (store.type === "Inventory") store.use(e.shiftKey);
    else if (
      store.type === "Chest" ||
      store.type === "Inspect" ||
      (store.type === "Shops" && store.mode === "Sell")
    )
      store.store(e.shiftKey, true);
  } else store.take(e.shiftKey, true);
};

const onMousedown = (e) => {
  if (e.button === 0) startDrag(e);
  else if (e.button === 2) rightClick(e);
};

const onDblclick = (e) => {
  if (e.button === 0) {
    store.from.side = props.from;
    store.from.slot = props.slot;
    if (props.from === "primary") store.use(e.shiftKey);
    else store.take(e.shiftKey, true);
  }
};

const onMouseup = (e) => {
  if (!store.draggingItem || props.isDisabled || props.isLocked) return;
  store.onDropSlot(
    store.draggingItem.from,
    store.draggingItem.slot,
    props.from,
    props.slot,
    e.shiftKey,
  );
  store.onMouseUp();
  setTimeout(() => {
    if (hovering.value && !store.draggingItem && item.value)
      store.showTooltip(e, item.value, props.from);
  }, 50);
};

const onDropEnter = () => {
  if (!store.draggingItem || props.isDisabled || props.isLocked) return;
  store.dropZone.from = props.from;
  store.dropZone.slot = props.slot;
};
const onDropLeave = () => {
  store.dropZone.from = null;
  store.dropZone.slot = null;
};
</script>

<template>
  <CardSlot
    :size="size"
    :rarity="item && itemData ? itemData.Rarity : undefined"
    :has-item="!(!item || !itemData)"
    :is-locked="isLocked"
    :is-disabled="isDisabled"
    @click="onPurchase"
    @mouseup="onMouseup"
    @mouseenter="onDropEnter"
    @mouseleave="onDropLeave"
  >
    <div
      v-if="isLocked || isDisabled"
      class="absolute top-0 left-0 flex items-center justify-center size-full"
    >
      <Lock
        :class="[
          'size-8 transition',
          isLocked ? 'text-white/75 group-hover:text-white' : 'text-white/30',
        ]"
      />
    </div>
    <div
      v-else
      class="relative z-10 size-full"
      @mouseenter="onTooltipEnter"
      @mouseleave="onTooltipLeave"
      @mousemove="onTooltipMove"
    >
      <template v-if="slotIndex < 5 && from === 'primary'">
        <div
          v-if="slotIndex < 4"
          :class="[
            'absolute bottom-0 right-0 size-5 flex items-center justify-center rounded-tl-md font-bold text-xs transition-all z-30 pointer-events-none',
            isSm ? 'size-4 text-2xs' : 'size-5 text-xs',
            theme.grayscale ? 'bg-white text-black' : 'bg-main text-mainText',
          ]"
        >
          {{ slotIndex + 1 }}
        </div>
        <Scribble
          v-else-if="!(item && itemData) && 4 == slotIndex"
          :class="[
            'absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 text-2xl text-white/20',
            isSm ? 'size-10' : 'size-14',
          ]"
        />
      </template>
      <div
        v-if="item && itemData"
        :class="[
          'size-full flex flex-col justify-between',
          isSm ? 'p-1.5' : 'p-2.5',
        ]"
        @mousedown="onMousedown"
        @dblclick="onDblclick"
      >
        <p :class="['truncate', isSm ? 'text-2xs' : 'text-sm']">
          {{ itemData.Name }}
        </p>
        <div
          :class="['relative text-white/50', isSm ? 'text-3xs' : 'text-2xs']"
        >
          <p
            :class="[
              'absolute bottom-0 left-0',
              (store.draggingItem && store.draggingItem.isDragging) ||
              store.blocked
                ? ''
                : 'transition-opacity group-hover:opacity-0',
            ]"
          >
            {{
              "Shops" == store.type &&
              "secondary" == from &&
              "crafting" != store.resource
                ? theme.currency
                : "x"
            }}{{
              formatNumber(
                ("Shops" == store.type && "secondary" == from
                  ? item.price
                  : isClone && store.draggingItem
                    ? store.draggingItem.amount
                    : item.amount) || 1,
              )
            }}
          </p>
          <p
            :class="[
              'absolute bottom-0 left-0 opacity-0',
              (store.draggingItem && store.draggingItem.isDragging) ||
              store.blocked
                ? ''
                : 'transition-opacity group-hover:opacity-100',
            ]"
          >
            {{ formatWeight((item.amount || 1) * itemData.Weight) }}
            Kg
          </p>
        </div>
        <div
          :class="[
            'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-contain bg-center bg-no-repeat',
            isSm ? 'size-[50%]' : 'size-[60%]',
          ]"
          :style="{ backgroundImage: `url('${itemImage(itemData.Index)}')` }"
        ></div>
        <div
          v-if="showDurability"
          :class="[
            'absolute left-0 bottom-0 px-2 pb-1 z-10 w-full',
            from === 'primary' && slotIndex < 4 && !isClone
              ? 'w-[calc(100%-1rem)]'
              : 'w-full'
          ]"
        >
          <div class="w-full h-1 bg-black/50 rounded-full overflow-hidden">
            <div
              class="w-full h-1 rounded-full"
              :style="{
                width: !durability || durability <= 0 ? 100 : durability + '%',
                backgroundColor: durabilityColor,
              }"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </CardSlot>
</template>

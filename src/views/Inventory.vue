<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { useVirtualList, useWindowSize } from "@vueuse/core";
import { useInventory } from "@stores/inventory";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import itemImage from "@utils/itemImage";
import { formatNumber } from "@utils/formatNumber";
import { vMaska } from "maska/vue";

import Slot from "@components/Slot.vue";
import Weight from "@components/Weight.vue";
import Dialog from "@components/Dialog.vue";
import Input from "@components/Input.vue";
import Select from "@components/Select.vue";
import Container from "@components/Container.vue";
import ActionButton from "@components/ActionButton.vue";
import Scribble from "@icons/Scribble.vue";
import Box from "@icons/Box.vue";
import Document from "@icons/Document.vue";
import Shop from "@icons/Shop.vue";
import User from "@icons/User.vue";
import Gem from "@icons/Gem.vue";
import Hand from "@icons/Hand.vue";
import Send from "@icons/Send.vue";
import Trash from "@icons/Trash.vue";
import Shield from "@icons/Shield.vue";

const store = useInventory();

const secondaryIcon = computed(() => {
  switch (store.type) {
    case "Chest":
    default:
      return Box;
    case "Blueprint":
      return Document;
    case "Shops":
      return Shop;
    case "Inspect":
      return User;
  }
});

/* ----- Admin (spawn de itens) ----- */
const adminMode = ref("player");
const adminPassport = ref("");
const adminDistance = ref("");
const spawnAmount = ref("");
const itemValue = ref("");
const adminAmountRef = ref(null);
const submitting = ref(false);
const adminOpen = ref(false);

const itemOptions = computed(() =>
  Object.keys(theme.value.items)
    .map((key) => {
      const data = theme.value.items[key];
      return data
        ? data.AdminLevel && store.admin && store.admin.Level > data.AdminLevel
          ? null
          : { Label: data.Name, Value: key, Image: itemImage(data.Index) }
        : null;
    })
    .filter((e) => !!e),
);

watch(adminMode, (value) => {
  if (value === "player") {
    adminPassport.value = store.player.passport.toString() || "";
    adminDistance.value = "";
  } else {
    adminPassport.value = "";
    adminDistance.value = "";
  }
});

const toggleAdmin = (value) => {
  if (value) {
    submitting.value = false;
    adminMode.value = "player";
    adminDistance.value = "";
    adminPassport.value = store.player.passport.toString() || "";
    spawnAmount.value = "1";
    itemValue.value = "";
    nextTick(() => {
      setTimeout(() => {
        adminAmountRef.value?.focus();
      }, 100);
    });
  }
  adminOpen.value = value;
};

const spawnItem = () => {
  if (submitting.value) return;
  if (
    adminMode.value === "player" &&
    validateFields([
      { label: "Passaporte", value: parseInt(adminPassport.value) },
      { label: "Quantidade", value: parseInt(spawnAmount.value) },
      { label: "Item", value: itemValue.value },
    ])
  )
    return;
  if (
    adminMode.value === "area" &&
    validateFields([
      { label: "Distância", value: parseInt(adminDistance.value) },
      { label: "Quantidade", value: parseInt(spawnAmount.value) },
      { label: "Item", value: itemValue.value },
    ])
  )
    return;
  if (
    adminMode.value === "all" &&
    validateFields([
      { label: "Quantidade", value: parseInt(spawnAmount.value) },
      { label: "Item", value: itemValue.value },
    ])
  )
    return;
  const payload = {
    Amount: parseInt(spawnAmount.value),
    Item: itemValue.value,
    Mode: adminMode.value,
  };
  if (adminMode.value === "player" && adminPassport.value)
    payload.Passport = parseInt(adminPassport.value);
  if (adminMode.value === "area" && adminDistance.value)
    payload.Distance = parseInt(adminDistance.value);
  submitting.value = true;
  fetchNui("SpawnItem", payload)
    .then(() => {
      submitting.value = false;
      toggleAdmin(false);
    })
    .finally(() => toggleAdmin(false));
};

/* ----- Compra de slots ----- */
const slotsInput = ref("");
const amountRef = ref(null);

const baseSlots = computed(
  () => store.primarySlots - theme.value.inventory.slots.default,
);
const priceFor = (arr, count) => {
  let total = 0;
  for (let i = 0; i < count; i++) {
    total += arr[Math.min(baseSlots.value + i, arr.length - 1)] || 0;
  }
  return total;
};
const bankPrice = computed(() => {
  const count = parseInt(slotsInput.value);
  return !count || count <= 0
    ? 0
    : priceFor(theme.value.inventory.slots.bank, count);
});
const gemPrice = computed(() => {
  const count = parseInt(slotsInput.value);
  return !count || count <= 0
    ? 0
    : priceFor(theme.value.inventory.slots.gemstone, count);
});

const paymentMode = ref("Bank");
const buyOpen = ref(false);
const buying = ref(false);

const toggleBuy = (value) => {
  if (value) {
    buying.value = false;
    paymentMode.value = "Bank";
    slotsInput.value = "";
    setTimeout(() => {
      amountRef.value?.focus();
    }, 100);
  }
  buyOpen.value = value;
};

const purchase = async () => {
  if (buying.value || !slotsInput.value) return;
  if (!parseInt(slotsInput.value) || parseInt(slotsInput.value) <= 0) return;
  buying.value = true;
  const count = parseInt(slotsInput.value);
  fetchNui(
    "PurchaseSlot",
    { Amount: count, Mode: paymentMode.value },
    "inventory",
  )
    .then((ok) => {
      if (ok) store.primary.slots += count;
    })
    .finally(() => toggleBuy(false));
};

watch(
  () => store.display,
  () => {
    toggleBuy(false);
    toggleAdmin(false);
  },
);

const itemHeight = ref(140);
const { width: winW } = useWindowSize();

watch(
  winW,
  () => {
    const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    itemHeight.value = 7.199375 * root;
  },
  { immediate: true }
);

const primaryGrid = computed(() =>
  Array.from({
    length:
      store.primarySlots -
      5 +
      (store.primarySlots < theme.value.inventory.slots.max
        ? 5 - ((store.primarySlots - 5) % 5)
        : 0),
  }).map((e, i) => i + 5),
);

const chunkPrimary = computed(() => {
  const out = [];
  const arr = primaryGrid.value;
  for (let i = 0; i < arr.length; i += 5) {
    out.push(arr.slice(i, i + 5));
  }

  return out;
});

const {
  list: primaryList,
  containerProps: primaryContainerProps,
  wrapperProps: primaryWrapperProps,
} = useVirtualList(chunkPrimary, {
  itemHeight: () => itemHeight.value
});

const secondaryGrid = computed(() =>
  Array.from({
    length:
      store.secondarySlots +
      (store.secondarySlots % 5 !== 0 ? 5 - (store.secondarySlots % 5) : 0),
  }).map((e, i) => i),
);

const chunkSecondary = computed(() => {
  const out = [];
  const arr = secondaryGrid.value;
  for (let i = 0; i < arr.length; i += 5) {
    out.push(arr.slice(i, i + 5));
  }

  return out;
});

const {
  list: secondaryList,
  containerProps: secondaryContainerProps,
  wrapperProps: secondaryWrapperProps,
} = useVirtualList(chunkSecondary, {
  itemHeight: () => itemHeight.value
});
</script>

<template>
  <div class="flex items-stretch h-[47.5rem] gap-8">
    <div class="w-32 h-full flex flex-col items-stretch justify-end gap-6">
      <div class="flex flex-col justify-end gap-3">
        <Slot
          v-for="i in 5"
          :slot="(i - 1).toString()"
          from="primary"
          :key="'hotbar-' + (i - 1)"
        />
      </div>
    </div>
    <div
      class="w-[44rem] min-w-[44rem] h-full flex flex-col items-stretch gap-6"
    >
      <div class="flex items-center gap-4">
        <div
          class="rounded-md bg-white/[0.02] ring-1 ring-white/[0.08] size-12 flex items-center justify-center"
        >
          <Scribble class="size-6" />
        </div>
        <div class="flex-1 overflow-hidden">
          <div class="w-full flex items-center gap-2">
            <div
              :class="[
                'rounded py-0.5 px-2 text-xs',
                theme.grayscale
                  ? 'bg-white text-from'
                  : 'bg-main text-mainText',
              ]"
            >
              #{{ store.player.passport }}
            </div>
            <h2 class="flex-1 truncate relative text-xl font-bold">
              {{ store.player.name }}
            </h2>
          </div>
          <Weight :min="store.primaryWeight" :max="store.primary.weight" />
        </div>
      </div>
      <div
        ref="primary"
        :class="[
          'flex-1 overflow-hidden overflow-y-scroll pr-4 primary',
          theme.grayscale ? 'scrollbar-custom-grayscale' : 'scrollbar-custom',
        ]"
        v-bind="primaryContainerProps"
      >
        <div
          class="space-y-3"
          v-bind="primaryWrapperProps"
        >
          <div
            v-for="list in primaryList"
            :key="list.index"
          >
            <div class="grid grid-cols-5 gap-3 h-full">
              <Slot
                v-for="e in list.data"
                :slot="e.toString()"
                from="primary"
                :is-disabled="e >= store.primarySlots"
                :is-locked="e === store.primarySlots"
                @purchase="toggleBuy(true)"
                :key="`primary-${e}`"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="h-full flex flex-col items-stretch justify-center gap-3">
      <input
        v-maska
        v-model="store.amount"
        type="text"
        placeholder="Qtd."
        data-maska="###############"
        :class="[
          'text-center size-16 min-w-16 rounded-md bg-white/[0.02] border border-white/[0.08] placeholder:text-white/50 flex items-center justify-center font-semibold transition-all',
          store.blocked ? 'pointer-events-none' : '',
          theme.grayscale
            ? 'focus:border-white focus:bg-white/20 focus:text-white'
            : 'focus:border-main focus:bg-main/20 focus:text-main',
        ]"
      />
      <Transition name="fade">
        <div
          v-if="store.type === 'Inventory'"
          class="w-full border-b-2 border-white/10 my-2"
        ></div>
      </Transition>
      <Transition name="fade">
        <ActionButton
          v-if="store.type === 'Inventory' && !store.force"
          action="use"
          :icon="Hand"
          tooltip="Usar item"
        />
      </Transition>
      <Transition name="fade">
        <ActionButton
          v-if="store.type === 'Inventory' && !store.force"
          action="send"
          :icon="Send"
          tooltip="Enviar item"
        />
      </Transition>
      <Transition name="fade">
        <ActionButton
          v-if="store.type === 'Inventory' && !store.force"
          action="destroy"
          :icon="Trash"
          tooltip="Descartar item"
        />
      </Transition>
      <Transition name="fade">
        <button
          v-if="store.admin && store.type === 'Inventory' && !store.force"
          v-tooltip="'Itens (Admin)'"
          :class="[
            'text-center size-16 min-w-16 rounded-md ring-1 transition flex items-center justify-center font-semibold bg-white/[0.02] ring-white/[0.08] text-white/50',
            theme.grayscale
              ? 'hover:bg-white hover:ring-white hover:text-from'
              : 'hover:bg-main hover:ring-main hover:text-mainText',
          ]"
          @click="toggleAdmin(true)"
        >
          <Shield class="size-8 min-w-8" />
        </button>
      </Transition>
    </div>
    <div
      class="w-[44rem] min-w-[44rem] h-full flex flex-col items-stretch gap-6"
    >
      <div class="flex items-center gap-4">
        <div
          class="rounded-md bg-white/[0.02] ring-1 ring-white/[0.08] size-12 flex items-center justify-center"
        >
          <component :is="secondaryIcon" class="size-6" />
        </div>
        <div class="flex-1 overflow-hidden">
          <h2 class="text-xl font-semibold truncate">{{
            store.secondary.name
          }}</h2>
          <Weight
            v-if="store.secondary.weight > 0"
            :min="store.secondaryWeight"
            :max="store.secondary.weight"
          />
        </div>
      </div>
      <div
        ref="secondary"
        :class="[
          'flex-1 overflow-hidden overflow-y-scroll pr-4 space-y-6',
          theme.grayscale ? 'scrollbar-custom-grayscale' : 'scrollbar-custom',
        ]"
        v-bind="secondaryContainerProps"
      >
        <div
          class="space-y-3"
          v-bind="secondaryWrapperProps"
        >
          <div
            v-for="list in secondaryList"
            :key="list.index"
          >
            <div class="grid grid-cols-5 gap-3 h-full">
              <Slot
                v-for="e in list.data"
                :slot="e.toString()"
                from="secondary"
                :is-disabled="e >= store.secondarySlots"
                :key="`secondary-${e}`"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Diálogo: compra de slots -->
    <Dialog
      :show="buyOpen"
      :icon="Scribble"
      title="Adquirir slot"
      confirm-text="Confirmar"
      :loading="buying"
      @close="toggleBuy(false)"
      @confirm="purchase"
    >
      <div class="space-y-3">
        <p class="text-white/50 text-center mb-4">
          Adquira um novo slot usando a forma de pagamento:
        </p>
        <Input
          ref="amountRef"
          label="Quantidade de slots"
          placeholder="Digite a quantidade de slots que deseja adquirir"
          v-model="slotsInput"
          number
          :max="theme.inventory.slots.max - store.primarySlots"
          :disabled="buying"
        />
        <Container
          :class="[
            'relative transition overflow-hidden',
            'Bank' === paymentMode
              ? theme.grayscale
                ? '!bg-white/10 !ring-white/50'
                : '!bg-main/10 !ring-main/50'
              : 'bg-white/[0.025] ring-white/5 cursor-pointer ' +
                (theme.grayscale
                  ? 'bg-white/10 ring-white/50'
                  : 'hover:bg-main/10 hover:ring-main/50'),
          ]"
          @click="buying ? null : (paymentMode = 'Bank')"
        >
          <label
            class="absolute top-3 left-5 text-white/50 text-xs pointer-events-none"
            >Dinheiro do banco</label
          >
          <p class="w-full pt-7 pb-3 pl-5 pr-12 truncate">
            {{ theme.currency }}{{ formatNumber(bankPrice || 0) }}
          </p>
          <div
            :class="[
              'absolute top-1/2 right-5 -translate-y-1/2 size-4 min-w-4 ring-1 rounded-full flex items-center justify-center p-1 transition',
              'Bank' === paymentMode
                ? theme.grayscale
                  ? 'ring-white'
                  : 'ring-main'
                : 'ring-white/50',
            ]"
          >
            <Transition name="zoom">
              <div
                v-if="'Bank' === paymentMode"
                class="size-full bg-main rounded-full !duration-150"
              ></div>
            </Transition>
          </div>
        </Container>
        <Container
          :class="[
            'relative transition overflow-hidden',
            'Gemstone' === paymentMode
              ? theme.grayscale
                ? '!bg-white/10 !ring-white/50'
                : '!bg-main/10 !ring-main/50'
              : 'bg-white/[0.025] ring-white/5 cursor-pointer ' +
                (theme.grayscale
                  ? 'bg-white/10 ring-white/50'
                  : 'hover:bg-main/10 hover:ring-main/50'),
          ]"
          @click="buying ? null : (paymentMode = 'Gemstone')"
        >
          <label
            class="absolute top-3 left-5 text-white/50 text-xs pointer-events-none"
            >Diamantes</label
          >
          <div
            class="w-full pt-7 pb-3 pl-5 pr-12 flex items-center gap-1 overflow-hidden"
          >
            <Gem class="size-4 min-w-4" />
            <p class="truncate">
              {{ formatNumber(gemPrice || 0) }}
            </p>
          </div>
          <div
            :class="[
              'absolute top-1/2 right-5 -translate-y-1/2 size-4 min-w-4 ring-1 rounded-full flex items-center justify-center p-1 transition',
              'Gemstone' === paymentMode
                ? theme.grayscale
                  ? 'ring-white'
                  : 'ring-main'
                : 'ring-white/50',
            ]"
          >
            <Transition name="zoom">
              <div
                v-if="'Gemstone' === paymentMode"
                class="size-full bg-main rounded-full !duration-150"
              ></div>
            </Transition>
          </div>
        </Container>
      </div>
    </Dialog>

    <!-- Diálogo: itens (admin) -->
    <Dialog
      :show="!(!adminOpen || !store.admin)"
      :icon="Shield"
      title="Itens (Admin)"
      confirm-text="Confirmar"
      :loading="submitting"
      @close="toggleAdmin(false)"
      @confirm="spawnItem"
    >
      <div class="space-y-3">
        <Input
          ref="adminAmountRef"
          number
          label="Quantidade"
          placeholder="Digite a quantidade"
          v-model="spawnAmount"
        />
        <Select
          label="Item"
          :options="itemOptions"
          search-placeholder="Pesquisar..."
          v-model="itemValue"
        />
        <Select
          label="Tipo"
          :options="store.spawnAdminTypes"
          hide-search
          search-placeholder="Pesquisar..."
          v-model="adminMode"
        />
        <Input
          v-if="adminMode === 'player'"
          number
          label="Passaporte"
          placeholder="Digite o passaporte"
          v-model="adminPassport"
        />
        <Input
          v-if="adminMode === 'area'"
          number
          label="Distância (em metros)"
          placeholder="Digite a distância"
          v-model="adminDistance"
        />
      </div>
    </Dialog>
  </div>
</template>

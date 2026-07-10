<script setup>
import { onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useInventory } from "@stores/inventory";
import { useNuiEvent } from "@composables/useNuiEvent";
import registerTheme from "@utils/registerTheme";
import { notify } from "@stores/notifications";
import { notifyItem } from "@stores/notifyItems";

import Base from "@components/Base.vue";
import Hotbar from "@components/Hotbar.vue";
import NotifyItems from "@components/NotifyItems.vue";

import Buttons from "@views/Buttons.vue";
import Identity from "@views/Identity.vue";
import Notepad from "@views/Notepad.vue";

const route = useRoute();
const router = useRouter();
const store = useInventory();

useNuiEvent("Open", (e) => {
  store.shop = "";
  store.mode = "";
  store.force = false;
  const {
    Primary,
    Secondary,
    Type,
    Resource,
    Force,
    Mode,
    Item,
    Right,
    Admin,
    Player,
  } = e;
  store.admin =
    typeof Admin === "object" &&
    Admin.Spawn.filter((t) => ["area", "player", "all"].includes(t)).some((t) =>
      Admin.Spawn.includes(t),
    )
      ? Admin
      : null;
  store.player.passport = Player.Passport || 0;
  store.player.name = Player.Name || "";
  store.type = Type;
  store.secondary.name = Right;
  store.resource = Resource;
  if (Force) store.force = Force;
  if (Type === "Shops") {
    store.mode = Mode || "";
    store.item = Item || "";
  }
  store.resetPrimary();
  store.resetSecondary();
  if (Type !== "Blueprint") store.requestInventory();
  else {
    Object.assign(store.primary.items, Primary.Data);
    Object.assign(store.secondary.items, Secondary.Data);
    store.primary.weight = Primary.MaxWeight;
    store.secondary.weight = Secondary.MaxWeight || 0;
    store.primary.slots =
      Primary.Slots && typeof Primary.Slots === "number" ? Primary.Slots : 30;
    store.secondary.slots =
      Secondary.Slots && typeof Secondary.Slots === "number"
        ? Secondary.Slots
        : 25;
  }
  router.push({ name: "Inventory" });
  store.display = true;
});

useNuiEvent("Hotbar", (e) => {
  if (!e) return (store.hotbar = false);
  Object.assign(store.primary.items, e);
  store.hotbar = true;
});

useNuiEvent("Identity", (e) => {
  const { ServerName, Avatar, Passport, Name, Blood, Nationality, Expedition } =
    e;
  store.identity.serverName = ServerName;
  store.identity.avatar = Avatar;
  store.identity.passport = Passport;
  store.identity.name = Name;
  store.identity.blood = Blood;
  store.identity.nationality = Nationality;
  store.identity.expedition = Expedition;
  router.push({ name: "Identity" });
  store.display = true;
});

useNuiEvent("Notepad", (e) => {
  const { Id, Text } = e
  store.notepad.id = Id;
  store.notepad.text = Text;
  router.push({ name: "Notepad" });
  store.display = true;
});

useNuiEvent("NotifyItem", (e) => {
  const { Index, Amount } = e;
  notifyItem({ index: Index, amount: Amount });
});

useNuiEvent("Notify", (e) => {
  const { Title, Message, Type } = e;
  notify({ type: Type, title: Title, text: Message });
});

useNuiEvent("Backpack", () => {
  store.requestInventory();
});

useNuiEvent("Buttons", (e) => {
  router.push({ name: "Buttons" });
  store.buttons = e;
  store.display = true;
});

useNuiEvent("Close", () => {
  store.display = false;
});

watch(
  () => store.display,
  () => {
    store.hideTooltip();
    store.resetDragState();
  },
);

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    identity: { rgb: true, default: "#777777" },
    inventory: {
      variable: "inventory",
      default: {
        missions: true,
        blueprint: true,
        slots: { max: 100, default: 30, bank: [], gemstone: [] },
      },
    },
    currency: { variable: "currency", default: "$" },
    items: { variable: "items", default: {} },
    shadow: { variable: "shadow", default: true },
    common: { rgb: true, default: "#6fc66a" },
    rare: { rgb: true, default: "#6ac6c5" },
    epic: { rgb: true, default: "#c66a75" },
    legendary: { rgb: true, default: "#c6986a" },
    "notifyitem-add-letter": { rgb: true, default: "#dcffe9" },
    "notifyitem-add-background": { rgb: true, default: "#3fa466" },
    "notifyitem-remove-letter": { rgb: true, default: "#ffe8e8" },
    "notifyitem-remove-background": { rgb: true, default: "#ad4443" },
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="fade">
      <Base
        v-if="
          store.display && route.name !== 'Buttons' && route.name !== 'Identity' && route.name !== 'Notepad'
        "
      />
    </Transition>
    <Transition name="fade-left" appear>
      <Buttons v-if="store.display && route.name === 'Buttons'" />
    </Transition>
    <Transition name="fade" mode="out-in" appear>
      <Identity
        v-if="store.display && route.name === 'Identity'"
        :key="store.identity.passport"
      />
    </Transition>
    <Transition name="fade-right" appear>
      <Notepad
        v-if="store.display && route.name === 'Notepad'"
        :key="store.notepad.id"
      />
    </Transition>
    <Hotbar />
    <NotifyItems />
  </div>
</template>

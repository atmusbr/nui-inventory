<script setup>
import { useRoute, useRouter } from "vue-router";
import { useInventory } from "@stores/inventory";
import { theme } from "@stores/theme";
import MenuItem from "@components/MenuItem.vue";
import Scribble from "@icons/Scribble.vue";
import Sparkles from "@icons/Sparkles.vue";
import Book from "@icons/Book.vue";

const route = useRoute();
const router = useRouter();
const store = useInventory();

const onClick = (which) => {
  if (store.blocked) return;
  if (which === "inventory") {
    if (store.type === "Inventory" && route.name === "Inventory") return;
    store.backInventory();
    router.push({ name: "Inventory" });
  } else if (which === "missions") {
    if (route.name === "Missions") return;
    router.push({ name: "Missions" });
  } else if (which === "learning") {
    if (
      route.name === "Inventory" &&
      store.type === "Blueprint" &&
      store.force
    )
      return;
    store.blueprint();
  }
};
</script>

<template>
  <div
    v-if="
      store.type == 'Inventory' ||
      store.type == 'Blueprint' ||
      (store.type == 'Chest' && store.force)
    "
    class="absolute top-14 left-1/2 -translate-x-1/2 flex items-center justify-center gap-4 z-20"
  >
    <MenuItem
      :active="route.name === 'Inventory' && store.type === 'Inventory'"
      :is-first="true"
      :icon="Scribble"
      title="Mochila"
      description="Seus itens e recursos"
      @click="onClick('inventory')"
    />
    <template
      v-if="
        (store.type === 'Inventory' || store.type === 'Blueprint') &&
        (theme.inventory.missions || theme.inventory.blueprint)
      "
    >
      <MenuItem
        v-if="theme.inventory.missions"
        :active="route.name === 'Missions'"
        :icon="Sparkles"
        title="Missões"
        description="Objetivos a cumprir"
        @click="onClick('missions')"
      />
      <MenuItem
        v-if="theme.inventory.blueprint"
        :active="
          route.name === 'Inventory' &&
          store.type === 'Blueprint' &&
          store.force
        "
        :icon="Book"
        title="Aprendizado"
        description="Conhecimento adquirido"
        @click="onClick('learning')"
      />
    </template>
  </div>
</template>

import { createRouter, createWebHashHistory } from "vue-router";
import Inventory from "@views/Inventory.vue";
import Missions from "@views/Missions.vue";
import Identity from "@views/Identity.vue";
import Buttons from "@components/Buttons.vue";

const routes = [
  {
    path: "/",
    name: "Inventory",
    component: Inventory,
    meta: { layout: "inventory" },
  },
  {
    path: "/Missions",
    name: "Missions",
    component: Missions,
    meta: { layout: "inventory" },
  },
  { path: "/Buttons", name: "Buttons", component: Buttons },
  { path: "/Identity", name: "Identity", component: Identity },
];

export default createRouter({
  history: createWebHashHistory(),
  routes,
});

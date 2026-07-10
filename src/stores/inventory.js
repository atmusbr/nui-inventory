import { defineStore } from "pinia";
import { ref, computed, watch } from "vue";
import fetchNui from "@utils/fetchNui";
import { theme } from "@stores/theme";

/**
 * Store principal do inventário: estado dos slots primário/secundário, item
 * em arraste, tooltip e toda a lógica de mover/guardar/pegar itens.
 */
export const useInventory = defineStore("settings", () => {
  const display = ref(false);
  const hotbar = ref(false);
  const admin = ref(null);
  const player = ref({ passport: 0, name: "" });
  const notepad = ref({ id: null, text: "" });
  const identity = ref({
    serverName: "",
    avatar: "",
    passport: 0,
    name: "",
    blood: "",
    nationality: "",
    expedition: 0,
  });
  const blocked = ref(false);
  const type = ref("Inventory");
  const resource = ref("inventory");
  const buttons = ref([]);
  const primary = ref({ slots: 30, weight: 0, items: {} });
  const secondary = ref({ slots: 25, name: "", weight: 0, items: [] });
  const amount = ref("");
  const force = ref(false);
  const shop = ref("");
  const mode = ref("");
  const item = ref("");
  const mouse = ref({ current: { x: 0, y: 0 }, start: { x: 0, y: 0 } });
  const dropZone = ref({ from: null, slot: null });
  const tooltip = ref({
    display: false,
    from: "primary",
    position: { x: 0, y: 0 },
    item: null,
  });
  const draggingItem = ref(null);
  const from = ref({ side: null, slot: null });
  const target = ref({ side: null, slot: null });

  let intervalId = null;
  const activeTime = ref(0);
  watch(display, active => {
    clearInterval(intervalId);
    if (!active) return;
    activeTime.value = 0;
    intervalId = setInterval(() => activeTime.value++, 1000);
  });

  const spawnAdminTypes = computed(() => {
    if (!admin.value) return [];
    const spawn = admin.value.Spawn;
    const list = [];
    if (spawn.includes("all")) list.push({ Label: "Todos", Value: "all" });
    if (spawn.includes("area")) list.push({ Label: "Área", Value: "area" });
    if (spawn.includes("player"))
      list.push({ Label: "Jogador", Value: "player" });
    return list;
  });

  const primarySlots = computed(() =>
    Math.min(primary.value.slots, theme.value.inventory.slots.max),
  );
  const secondarySlots = computed(() =>
    type.value === "Inspect"
      ? Math.min(secondary.value.slots, theme.value.inventory.slots.max)
      : secondary.value.slots,
  );
  const primaryWeight = computed(() =>
    Object.values(primary.value.items).reduce((acc, it) => {
      const key = it?.key.split("-")[0];
      if (!key) return acc;
      const data = theme.value.items[key];
      return acc + (data?.Weight ? data.Weight * it.amount : 0);
    }, 0),
  );
  const secondaryWeight = computed(() =>
    Object.values(secondary.value.items).reduce((acc, it) => {
      const key = it?.key.split("-")[0];
      if (!key) return acc;
      const data = theme.value.items[key];
      const qty = type.value !== "Shops" ? it.amount : 1;
      return acc + (data?.Weight ? data.Weight * qty : 0);
    }, 0),
  );

  const itemFrom = computed(() => {
    if (!from.value.slot) return null;
    if (from.value.side === "primary")
      return primary.value.items[from.value.slot] || null;
    if (Array.isArray(secondary.value.items)) {
      const i = parseInt(from.value.slot);
      return secondary.value.items[i] || null;
    }
    return secondary.value.items[from.value.slot] || null;
  });
  const itemTarget = computed(() =>
    target.value.slot
      ? target.value.side === "primary"
        ? primary.value.items[target.value.slot] || null
        : target.value.side === "secondary"
          ? Array.isArray(secondary.value.items)
            ? secondary.value.items[parseInt(target.value.slot)] || null
            : secondary.value.items[target.value.slot] || null
          : null
      : null,
  );
  const treatAmount = computed(() => {
    const value = parseInt(amount.value.trim().replace(/\D/g, ""));
    return itemFrom.value &&
      typeof value === "number" &&
      (type.value === "Inventory" ||
        type.value === "Inspect" ||
        type.value === "Chest") &&
      value > itemFrom.value.amount
      ? itemFrom.value.amount
      : typeof value === "number" && value > 0
        ? value
        : 1;
  });

  const resetPrimary = () => {
    secondary.value.slots = 30;
    primary.value.weight = 0;
    primary.value.items = {};
  };
  const resetSecondary = () => {
    secondary.value.slots = 25;
    secondary.value.weight = 0;
    secondary.value.items = {};
  };
  const hideTooltip = () => {
    tooltip.value.display = false;
    tooltip.value.item = null;
  };
  const resetDragState = () => {
    draggingItem.value = null;
    dropZone.value.from = null;
    dropZone.value.slot = null;
    amount.value = "";
  };

  const update = (full, resourceName) => {
    if (
      from.value.side !== target.value.side ||
      (from.value.side === "secondary" &&
        target.value.side === "secondary" &&
        type.value !== "Chest")
    )
      return;
    if (!from.value.slot || !target.value.slot || !itemFrom.value) return;
    const current = itemFrom.value;
    const qty = full ? current.amount : treatAmount.value;
    blocked.value = true;
    fetchNui(
      "Update",
      { Slot: from.value.slot, Target: target.value.slot, Amount: qty },
      resourceName,
    )
      .then((ok) => {
        if (!(ok && from.value.slot && target.value.slot && itemFrom.value))
          return;
        const items =
          from.value.side === "primary" && target.value.side === "primary"
            ? primary.value.items
            : secondary.value.items;
        if (!!itemTarget.value && itemFrom.value.key === itemTarget.value.key) {
          if (Array.isArray(items)) {
            const t = parseInt(target.value.slot);
            const f = parseInt(from.value.slot);
            const tItem = items[t];
            const fItem = items[f];
            if (tItem && fItem) {
              tItem.amount += qty;
              if (fItem.amount === qty) items.splice(f, 1);
              else fItem.amount -= qty;
            }
          } else {
            const tItem = items[target.value.slot];
            const fItem = items[from.value.slot];
            if (tItem && fItem) {
              tItem.amount += qty;
              if (fItem.amount === qty) delete items[from.value.slot];
              else fItem.amount -= qty;
            }
          }
        } else {
          const hasTarget = !!itemTarget.value;
          if (Array.isArray(items)) {
            const t = parseInt(target.value.slot);
            const f = parseInt(from.value.slot);
            if (hasTarget) {
              const tItem = items[t];
              if (tItem && itemFrom.value) {
                items[t] = itemFrom.value;
                items[f] = tItem;
              }
            } else if (itemFrom.value) {
              items[t] = { ...itemFrom.value, amount: qty };
              if (itemFrom.value.amount === qty) items.splice(f, 1);
              else {
                const fItem = items[f];
                if (fItem) fItem.amount -= qty;
              }
            }
          } else if (hasTarget) {
            const tItem = items[target.value.slot];
            if (tItem && itemFrom.value) {
              items[target.value.slot] = itemFrom.value;
              items[from.value.slot] = tItem;
            }
          } else if (itemFrom.value) {
            items[target.value.slot] = { ...itemFrom.value, amount: qty };
            if (itemFrom.value.amount === qty) delete items[from.value.slot];
            else {
              const fItem = items[from.value.slot];
              if (fItem) fItem.amount -= qty;
            }
          }
        }
      })
      .finally(() => (blocked.value = false));
    amount.value = "";
  };

  const findEmptyOrStackable = (side, key, count) => {
    for (let i = 0; i < count; i++) {
      const slot =
        side === "primary"
          ? primary.value.items[i]
          : Array.isArray(secondary.value.items)
            ? secondary.value.items[i]
            : secondary.value.items[i.toString()];
      if (slot?.key === key || !slot) return [i.toString(), slot?.key === key];
    }
    return [null, false];
  };

  const store = (full, toEmpty = false) => {
    if (from.value.side !== "primary" && from.value.side !== "secondary")
      return;
    if (
      type.value !== "Inventory" &&
      type.value !== "Inspect" &&
      type.value !== "Chest" &&
      (type.value !== "Shops" || mode.value !== "Sell")
    )
      return;
    if (!from.value.slot || !target.value.slot || !itemFrom.value) return;
    const current = itemFrom.value;
    const qty = full ? current.amount : treatAmount.value;
    let payload = {
      Item: itemFrom.value.key,
      Slot: from.value.slot,
      Amount: qty,
    };
    let stack = false;
    if (type.value === "Chest" || type.value === "Inspect") {
      if (toEmpty) {
        let slot;
        [slot, stack] = findEmptyOrStackable(
          "secondary",
          itemFrom.value.key,
          secondary.value.slots,
        );
        if (slot === null) return;
        target.value.side = "secondary";
        target.value.slot = slot;
      } else
        stack =
          !!itemTarget.value && itemFrom.value.key === itemTarget.value.key;
      payload.Target = target.value.slot;
    }
    blocked.value = true;
    fetchNui("Store", payload)
      .then((ok) => {
        if (
          ok &&
          from.value.slot &&
          target.value.slot &&
          itemFrom.value &&
          (type.value === "Chest" || type.value === "Inspect")
        ) {
          const dst = secondary.value.items;
          const src = primary.value.items;
          if (stack) {
            if (itemTarget.value) itemTarget.value.amount += qty;
            const fItem = src[from.value.slot];
            if (fItem) {
              if (fItem.amount == qty) delete src[from.value.slot];
              else fItem.amount -= qty;
            }
          } else {
            const hasTarget = !!itemTarget.value;
            if (hasTarget && itemTarget.value) {
              const tItem = itemTarget.value;
              if (Array.isArray(dst))
                dst[parseInt(target.value.slot)] = itemFrom.value;
              else dst[target.value.slot] = itemFrom.value;
              src[from.value.slot] = tItem;
            } else {
              if (Array.isArray(dst))
                dst[parseInt(target.value.slot)] = {
                  ...itemFrom.value,
                  amount: qty,
                };
              else dst[target.value.slot] = { ...itemFrom.value, amount: qty };
              const fItem = src[from.value.slot];
              if (fItem) {
                if (itemFrom.value.amount === qty) {
                  if (hasTarget && itemTarget.value)
                    src[from.value.slot] = itemTarget.value;
                  else delete src[from.value.slot];
                } else fItem.amount -= qty;
              }
            }
          }
        }
      })
      .finally(() => (blocked.value = false));
    amount.value = "";
  };

  const take = (full, toEmpty = false) => {
    if (from.value.side !== "secondary" && from.value.side !== "primary")
      return;
    if (
      type.value !== "Inventory" &&
      type.value !== "Blueprint" &&
      type.value !== "Inspect" &&
      type.value !== "Chest" &&
      (type.value !== "Shops" || mode.value !== "Buy")
    )
      return;
    if (!from.value.slot || (!toEmpty && !target.value.slot) || !itemFrom.value)
      return;
    const current = itemFrom.value;
    const qty =
      !full ||
      (type.value !== "Inventory" &&
        type.value !== "Inspect" &&
        type.value !== "Chest")
        ? treatAmount.value
        : current.amount;
    let payload = { Amount: qty, Target: "" };
    if (type.value === "Inventory") {
      payload.Id = itemFrom.value.id;
      payload.Route = itemFrom.value.route;
    } else if (type.value === "Shops" || type.value === "Blueprint") {
      payload.Shop = shop.value;
      payload.Item = itemFrom.value.key;
    } else {
      payload.Slot = from.value.slot;
      payload.Item = itemFrom.value.key;
    }
    let stack =
      !!itemTarget.value && itemFrom.value.key === itemTarget.value.key;
    if (
      (type.value === "Inventory" ||
        type.value === "Inspect" ||
        type.value === "Chest") &&
      toEmpty
    ) {
      let slot;
      [slot, stack] = findEmptyOrStackable(
        "primary",
        itemFrom.value.key,
        primary.value.slots,
      );
      if (slot === null) return;
      target.value.side = "primary";
      target.value.slot = slot;
    }
    if (target.value.slot) {
      payload.Target = target.value.slot;
      blocked.value = true;
      fetchNui(type.value === "Blueprint" ? "Crafting" : "Take", payload)
        .then((ok) => {
          if (
            ok &&
            from.value.slot &&
            target.value.slot &&
            itemFrom.value &&
            (type.value === "Inventory" ||
              type.value === "Inspect" ||
              type.value === "Chest")
          ) {
            const src = secondary.value.items;
            if (stack) {
              if (itemTarget.value) itemTarget.value.amount += qty;
              if (Array.isArray(src)) {
                const f = parseInt(from.value.slot);
                const fItem = src[f];
                if (fItem) {
                  if (fItem.amount === qty) src.splice(f, 1);
                  else fItem.amount -= qty;
                }
              } else {
                const fItem = src[from.value.slot];
                if (fItem) {
                  if (fItem.amount === qty) delete src[from.value.slot];
                  else fItem.amount -= qty;
                }
              }
            } else if (!!itemTarget.value && itemTarget.value) {
              const tItem = itemTarget.value;
              primary.value.items[target.value.slot] = itemFrom.value;
              if (Array.isArray(secondary.value.items))
                secondary.value.items[parseInt(from.value.slot)] = tItem;
              else secondary.value.items[from.value.slot] = tItem;
            } else if (
              ((primary.value.items[target.value.slot] = {
                ...itemFrom.value,
                amount: qty,
              }),
              itemFrom.value.amount === qty)
            ) {
              if (Array.isArray(secondary.value.items))
                secondary.value.items.splice(parseInt(from.value.slot), 1);
              else delete secondary.value.items[from.value.slot];
            } else {
              const fItem = Array.isArray(secondary.value.items)
                ? secondary.value.items[parseInt(from.value.slot)]
                : secondary.value.items[from.value.slot];
              if (fItem) fItem.amount -= qty;
            }
          }
        })
        .finally(() => (blocked.value = false));
      amount.value = "";
    }
  };

  return {
    display,
    hotbar,
    admin,
    player,
    identity,
    notepad,
    blocked,
    type,
    resource,
    buttons,
    primary,
    secondary,
    amount,
    force,
    shop,
    mode,
    item,
    mouse,
    dropZone,
    tooltip,
    draggingItem,
    from,
    target,
    activeTime,
    spawnAdminTypes,
    primarySlots,
    secondarySlots,
    primaryWeight,
    secondaryWeight,
    itemFrom,
    itemTarget,
    treatAmount,
    resetPrimary,
    resetSecondary,
    showTooltip: (event, slotItem, side) => {
      const key = slotItem.key.split("-")[0];
      if (!key) return null;
      const data = theme.value.items[key];
      if (!data) return;
      const enriched = { ...slotItem, Data: data };
      tooltip.value.from = side || null;
      tooltip.value.display = true;
      tooltip.value.position.x = event.clientX;
      tooltip.value.position.y = event.clientY;
      tooltip.value.item = enriched;
    },
    hideTooltip,
    updateTooltipPosition: (event) => {
      if (tooltip.value.display) {
        tooltip.value.position.x = event.clientX;
        tooltip.value.position.y = event.clientY;
      }
    },
    resetDragState,
    updateMousePosition: (event) => {
      mouse.value.current.x = event.clientX;
      mouse.value.current.y = event.clientY;
      if (draggingItem.value) {
        if (
          (!draggingItem.value.isDragging &&
            mouse.value.current.x !== draggingItem.value.position.x) ||
          mouse.value.current.y !== draggingItem.value.position.y
        )
          draggingItem.value.isDragging = true;
        draggingItem.value.position.x = mouse.value.current.x;
        draggingItem.value.position.y = mouse.value.current.y;
      }
    },
    onMouseUp: () => {
      resetDragState();
    },
    use: (full) => {
      if (from.value.side !== "primary" || !from.value.slot) return;
      const qty =
        full && itemFrom.value ? itemFrom.value.amount : treatAmount.value;
      fetchNui("Use", { Slot: from.value.slot, Amount: qty });
      amount.value = "";
    },
    send: (full) => {
      if (from.value.side !== "primary" || !from.value.slot) return;
      const qty =
        full && itemFrom.value ? itemFrom.value.amount : treatAmount.value;
      fetchNui("Send", { Slot: from.value.slot, Amount: qty });
      amount.value = "";
    },
    destroy: (full) => {
      if (from.value.side !== "primary" || !from.value.slot) return;
      const qty =
        full && itemFrom.value ? itemFrom.value.amount : treatAmount.value;
      fetchNui("Destroy", { Slot: from.value.slot, Amount: qty });
      amount.value = "";
    },
    update,
    store,
    take,
    requestInventory: () => {
      blocked.value = true;
      fetchNui("Mount")
        .then((data) => {
          if (!data) return;
          const { Primary, Secondary } = data;
          resetPrimary();
          resetSecondary();
          Object.assign(primary.value.items, Primary.Data);
          Object.assign(secondary.value.items, Secondary.Data);
          primary.value.weight = Primary.MaxWeight;
          if (Secondary.MaxWeight) secondary.value.weight = Secondary.MaxWeight;
          primary.value.slots =
            Primary.Slots && typeof Primary.Slots === "number"
              ? Primary.Slots
              : 30;
          secondary.value.slots =
            Secondary.Slots && typeof Secondary.Slots === "number"
              ? Secondary.Slots
              : 25;
        })
        .finally(() => (blocked.value = false));
    },
    backInventory: () => {
      fetchNui("BackInventory", undefined, "inventory");
    },
    blueprint: () => {
      fetchNui("Blueprint");
    },
    onDropSlot: (fromSide, fromSlot, toSide, toSlot, shiftKey) => {
      if (fromSlot === toSlot && fromSide === toSide) return;
      from.value.side = fromSide;
      from.value.slot = fromSlot;
      target.value.side = toSide;
      target.value.slot = toSlot;
      const handlers = {
        "primary-primary": () => update(shiftKey),
        "primary-secondary": () => store(shiftKey),
        "secondary-primary": () => take(shiftKey),
        "secondary-secondary": () => update(shiftKey),
      };
      handlers[`${from.value.side}-${target.value.side}`]?.();
      resetDragState();
    },
    close: () => {
      fetchNui("Close", undefined, "inventory");
      display.value = false;
      hideTooltip();
      resetDragState();
    },
  };
});

/**
 * Mock de browser (somente dev).
 *
 * Permite testar a UI fora do FiveM: intercepta as chamadas `fetchNui` com
 * dados falsos (`mockFetch`) e dispara eventos NUI simulados (`send`) via
 * `window.postMessage` no formato `{ Action, Payload }` esperado pelo
 * `useNuiEvent`. Nada disto entra na build de produção — é importado
 * dinamicamente dentro de `if (import.meta.env.DEV && isBrowser())`.
 *
 * O mock lê a própria store (`type`/`mode`) para responder o `Mount` conforme o
 * contexto (loja com preços, baú, inspeção...) e reage a `Blueprint`/
 * `BackInventory` reabrindo a tela certa — assim os botões internos (Menu,
 * Aprendizado) funcionam no navegador.
 *
 * As imagens dos itens vêm do resource `vrp` (`nui://vrp/...`), que não existe
 * no browser — então os ícones aparecem vazios; o resto (slots, peso, raridade,
 * tooltip, missões, lojas, crafting) funciona normalmente.
 */

import { useInventory } from "@stores/inventory";

// Tema/fundo ao vivo da Atmus (como no inventory-hype). Cai no tema
// sintético abaixo se o fetch falhar (offline, etc).
const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
const BG_URL = "https://cdn.atmus.dev.br/background-blur.jpg";
const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

// Tema sintético de fallback (cores + config + catálogo). Espelha o shape
// devolvido pelo resource `vrp` em produção (lido por `registerTheme`).
const FALLBACK_THEME = {
  main: "#5865f2",
  mainText: "#ffffff",
  identity: "#777777",
  currency: "$",
  shadow: true,
  common: "#6fc66a",
  rare: "#6ac6c5",
  epic: "#c66a75",
  legendary: "#c6986a",
  notifyitem: {
    add: { letter: "#dcffe9", background: "#3fa466" },
    remove: { letter: "#ffe8e8", background: "#ad4443" },
  },
  inventory: {
    missions: true,
    blueprint: true,
    slots: {
      max: 100,
      default: 30,
      bank: [500, 750, 1000, 1500, 2000, 3000],
      gemstone: [5, 8, 10, 15, 20, 30],
    },
  },
  items: {
    water: {
      Index: "water",
      Name: "Água",
      Weight: 0.5,
      Rarity: "common",
      Description: "Garrafa de água mineral.",
      Economy: 5,
    },
    bread: {
      Index: "bread",
      Name: "Pão",
      Weight: 0.3,
      Rarity: "common",
      Description: "Pão fresco da padaria.",
      Economy: 8,
    },
    burger: {
      Index: "burger",
      Name: "Hambúrguer",
      Weight: 0.6,
      Rarity: "common",
      Description: "Recupera fome.",
      Economy: 25,
    },
    coffee: {
      Index: "coffee",
      Name: "Café",
      Weight: 0.2,
      Rarity: "common",
      Description: "Mantém você acordado.",
      Economy: 10,
    },
    bandage: {
      Index: "bandage",
      Name: "Bandagem",
      Weight: 0.1,
      Rarity: "common",
      Description: "Estanca sangramentos.",
      Economy: 30,
    },
    phone: {
      Index: "phone",
      Name: "Celular",
      Weight: 1,
      Rarity: "rare",
      Description: "Smartphone moderno.",
      Economy: 850,
    },
    radio: {
      Index: "radio",
      Name: "Rádio",
      Weight: 1.2,
      Rarity: "rare",
      Description: "Comunicação por frequência.",
      Economy: 400,
    },
    watch: {
      Index: "watch",
      Name: "Relógio",
      Weight: 0.4,
      Rarity: "rare",
      Description: "Relógio de luxo.",
      Economy: 1200,
    },
    lockpick: {
      Index: "lockpick",
      Name: "Lockpick",
      Weight: 0.3,
      Rarity: "rare",
      Description: "Abre fechaduras simples.",
      Economy: 150,
    },
    medkit: {
      Index: "medkit",
      Name: "Kit Médico",
      Weight: 2,
      Rarity: "epic",
      Description: "Cura ferimentos graves.",
      Economy: 2500,
    },
    pistol: {
      Index: "pistol",
      Name: "Pistola",
      Weight: 2.5,
      Rarity: "epic",
      Description: "Arma de fogo curta.",
      Economy: 8000,
      AdminLevel: 5,
    },
    ammo: {
      Index: "ammo",
      Name: "Munição",
      Weight: 0.05,
      Rarity: "epic",
      Description: "Caixa de munição 9mm.",
      Economy: 300,
    },
    rifle: {
      Index: "rifle",
      Name: "Fuzil",
      Weight: 5,
      Rarity: "legendary",
      Description: "Arma de fogo longa.",
      Economy: 35000,
      AdminLevel: 8,
    },
    gold: {
      Index: "gold",
      Name: "Barra de Ouro",
      Weight: 8,
      Rarity: "legendary",
      Description: "Ouro puro.",
      Economy: 50000,
    },
    diamond: {
      Index: "diamond",
      Name: "Diamante",
      Weight: 0.1,
      Rarity: "legendary",
      Description: "Pedra preciosa.",
      Economy: 75000,
    },
  },
};

let themeCache = null;

/** Garante que as chaves exigidas por `registerTheme`/UI sempre existam. */
function withDefaults(t) {
  const f = FALLBACK_THEME;
  return {
    ...f,
    ...t,
    currency: t.currency ?? f.currency,
    shadow: t.shadow ?? f.shadow,
    notifyitem: t.notifyitem ?? f.notifyitem,
    inventory: {
      ...f.inventory,
      ...(t.inventory || {}),
      slots: {
        ...f.inventory.slots,
        ...((t.inventory && t.inventory.slots) || {}),
      },
    },
    items: t.items && Object.keys(t.items).length ? t.items : f.items,
  };
}

/** Busca (e cacheia) o tema ao vivo da Atmus; cai no fallback em erro. */
async function loadTheme() {
  if (themeCache) return themeCache;
  try {
    const res = await fetch(THEME_URL, { cache: "no-cache" });
    themeCache = withDefaults(await res.json());
  } catch (e) {
    console.warn("[mock] falha ao buscar theme.json, usando fallback.", e);
    themeCache = FALLBACK_THEME;
  }
  return themeCache;
}

/** Tema já carregado (síncrono); usa o fallback antes do primeiro fetch. */
const currentTheme = () => themeCache || FALLBACK_THEME;
const itemIds = (theme) => Object.keys(theme.items);

let uid = 0;
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const pickIds = (ids, n) => {
  const out = [];
  while (out.length < Math.min(n, ids.length)) {
    const id = pick(ids);
    if (!out.includes(id)) out.push(id);
  }
  return out;
};

const slot = (id, amount, extra = {}) => ({
  key: `${id}-${++uid}`,
  amount,
  ...extra,
});

/** Map slot->item aleatório (inventário comum / baú / inspeção). */
function randomFill(ids, count, range) {
  const result = {};
  const slots = [];
  while (slots.length < Math.min(count, range)) {
    const s = randInt(0, range - 1);
    if (!slots.includes(s)) slots.push(s);
  }
  for (const s of slots) {
    const extra =
      Math.random() < 0.25
        ? { durability: randInt(60, 3000), days: pick([1, 3, 5]) }
        : {};
    result[s.toString()] = slot(pick(ids), randInt(1, 500), extra);
  }
  return result;
}

/** Map de loja: itens em slots sequenciais com `price` (estoque em `amount`). */
function shopFill(theme, count) {
  const result = {};
  pickIds(itemIds(theme), count).forEach((id, i) => {
    result[i.toString()] = slot(id, randInt(5, 100), {
      price: theme.items[id].Economy || randInt(50, 5000),
    });
  });
  return result;
}

/** Map de receitas: cada slot é um item resultante com ingredientes `required`. */
function blueprintFill(theme, count) {
  const ids = itemIds(theme);
  const result = {};
  pickIds(ids, count).forEach((id, i) => {
    const ingredients = pickIds(ids, randInt(1, 3)).filter((x) => x !== id);
    const required = {};
    ingredients.forEach((ing) => (required[ing] = randInt(1, 5)));
    result[i.toString()] = slot(id, randInt(1, 10), {
      required,
      desc: `Fabrica ${theme.items[id].Name}.`,
    });
  });
  return result;
}

const MISSIONS_LEVELS = [0, 1000, 3000, 6000, 10000, 15000];

/** Payload de Open para Blueprint (carrega Primary/Secondary no próprio evento). */
export function buildBlueprintOpen() {
  const theme = currentTheme();
  return {
    Primary: {
      Data: randomFill(itemIds(theme), randInt(8, 14), 30),
      MaxWeight: 60,
      Slots: 30,
    },
    Secondary: {
      Data: blueprintFill(theme, randInt(6, 10)),
      MaxWeight: 0,
      Slots: 25,
    },
  };
}

/**
 * Resposta simulada para uma chamada `fetchNui`.
 * @param {string} method
 * @param {object} [data]
 * @param {string} [resource]
 * @returns {Promise<any>}
 */
export async function mockFetch(method, data = {}, resource) {
  console.debug(`[mock] fetchNui("${method}")`, data, resource || "");
  const store = useInventory();
  const theme = await loadTheme();
  const ids = itemIds(theme);

  switch (method) {
    case "Theme":
      return theme;

    case "Mount": {
      const type = store.type;
      if (type === "Shops") {
        return {
          Primary: {
            Data: randomFill(ids, randInt(10, 18), 30),
            MaxWeight: 60,
            Slots: 30,
          },
          Secondary: {
            Data: shopFill(theme, randInt(10, 18)),
            MaxWeight: 0,
            Slots: 25,
          },
        };
      }
      return {
        Primary: {
          Data: randomFill(ids, randInt(12, 20), 30),
          MaxWeight: 60,
          Slots: 30,
        },
        Secondary: {
          Data: randomFill(ids, randInt(6, 12), 25),
          MaxWeight: type === "Inspect" || type === "Chest" ? 120 : 0,
          Slots: 25,
        },
      };
    }

    case "Missions": {
      const at = (i) => ids[i % ids.length];
      const mission = (title, desc, xp, req, rew, active = false) => ({
        Title: title,
        Description: desc,
        Active: active,
        Xp: xp,
        Required: req,
        Rewards: rew,
      });
      return {
        Experience: 4200,
        Levels: MISSIONS_LEVELS,
        Daily: [
          mission(
            "Primeiros Passos",
            "Colete itens básicos pela cidade.",
            500,
            { [at(0)]: 5, [at(1)]: 3 },
            { [at(2)]: 100 },
          ),
          mission(
            "Veterano",
            "Missão já resgatada.",
            1000,
            { [at(3)]: 1 },
            { [at(5)]: 500 },
            true,
          ),
        ],
        Weekly: [
          mission(
            "Caçador de Tesouros",
            "Encontre um item lendário.",
            2500,
            { [at(14)]: 1 },
            { [at(13)]: 1, [at(11)]: 2 },
          ),
          mission(
            "Contrabandista",
            "Transporte mercadorias ilegais.",
            3500,
            { [at(4)]: 10, [at(6)]: 5 },
            { [at(7)]: 2 },
          ),
        ],
        Monthly: [
          mission(
            "O Grande Roubo",
            "Complete a missão mensal épica.",
            10000,
            { [at(8)]: 3, [at(9)]: 2 },
            { [at(10)]: 1 },
          ),
        ],
      };
    }

    // Botão "Aprendizado" (Menu) — em produção o server responde com Open.
    case "Blueprint":
      setTimeout(
        () =>
          send("Open", {
            Type: "Blueprint",
            Resource: "inventory",
            Right: "Receitas",
            Force: store.force,
            Player: {
              Passport: store.player.passport,
              Name: store.player.name,
            },
            ...buildBlueprintOpen(),
          }),
        0,
      );
      return true;

    // Botão "Mochila" (Menu) saindo do Blueprint — server responde com Open.
    case "BackInventory":
      setTimeout(
        () =>
          send("Open", {
            Type: "Inventory",
            Resource: "inventory",
            Right: store.secondary.name || "Mochila",
            Player: {
              Passport: store.player.passport,
              Name: store.player.name,
            },
          }),
        0,
      );
      return true;
    case "Notepad":
      console.log(`[mock] Notepad:`, data)
      return true

    default:
      // Use / Send / Destroy / Update / Store / Take / Crafting / SpawnItem /
      // PurchaseSlot / RescueMission / Close...
      return true;
  }
}

/** Envia um evento NUI simulado (`{ Action, Payload }`) via postMessage. */
export const send = (Action, Payload) =>
  window.postMessage({ Action, Payload }, "*");

/** Aplica o favicon da ATMUS (só no navegador). */
function applyFavicon() {
  let link = document.querySelector("link[rel~='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.type = "image/png";
  link.href = FAVICON_URL;
}

/** Aplica um fundo escuro no `body` para enxergar a NUI transparente. */
function applyBackground() {
  document.documentElement.style.background = "transparent";
  Object.assign(document.body.style, {
    backgroundColor: "#101418",
    backgroundImage: `url(${BG_URL})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  });
}

/**
 * Inicia o ambiente de testes no browser: aplica o fundo, abre o inventário e
 * expõe helpers em `window.mock` para disparar outros eventos manualmente.
 */
export function startMock() {
  applyFavicon();
  applyBackground();

  const player = { Passport: 1234, Name: "John Doe" };
  const open = (extra = {}) =>
    send("Open", {
      Type: "Inventory",
      Resource: "inventory",
      Right: "Mochila",
      Player: player,
      ...extra,
    });

  // Helpers acessíveis pelo console do navegador.
  window.mock = {
    open,
    chest: () => open({ Type: "Chest", Right: "Baú" }),
    inspect: () => open({ Type: "Inspect", Right: "John Doe" }),
    shop: (mode = "Buy") =>
      open({ Type: "Shops", Mode: mode, Right: "Loja 24h" }),
    blueprint: () =>
      send("Open", {
        Type: "Blueprint",
        Resource: "inventory",
        Right: "Receitas",
        Player: player,
        ...buildBlueprintOpen(),
      }),
    admin: () =>
      open({ Admin: { Spawn: ["all", "area", "player"], Level: 10 } }),
    close: () => send("Close"),
    notify: (type = "verde") =>
      send("Notify", {
        Title: "Teste",
        Message: "Mensagem de <b>exemplo</b>.",
        Type: type,
      }),
    notifyItem: (id, amount = 5) =>
      send("NotifyItem", {
        Index: `${id || itemIds(currentTheme())[0]}-x`,
        Amount: amount,
      }),
    identity: () =>
      send("Identity", {
        ServerName: "Atmus",
        Avatar: "",
        Passport: 1234,
        Name: "John Doe",
        Blood: "O+",
        Nationality: "Brasileiro",
        Expedition: 1735689600,
      }),
    notepad: () =>
      send("Notepad", { Id: "notepad-1", Text: "Teste ai zé" }),
    buttons: () =>
      send("Buttons", [
        { Letter: "E", Text: "Abrir" },
        { Letter: "G", Text: "Guardar" },
      ]),
    hotbar: () => send("Hotbar", randomFill(itemIds(currentTheme()), 4, 4)),
    hideHotbar: () => send("Hotbar", false),
    backpack: () => send("Backpack"),
  };

  console.info(
    "%c[mock] modo browser ativo — window.mock.open()/.chest()/.shop()/.blueprint()/.admin()/.identity()/.notepad()/.notify()",
    "color:#5865f2;font-weight:bold",
  );

  // Abre o inventário automaticamente.
  setTimeout(() => open(), 300);
}

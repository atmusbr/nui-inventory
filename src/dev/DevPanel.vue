<script setup>
import { reactive, computed, watch, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useInventory } from "@stores/inventory";
import { theme } from "@stores/theme";
import { send, buildBlueprintOpen } from "@mock/browser";

// CSS injetado em runtime (só roda no dev) para não entrar no style.css de produção.
const STYLE = `
.dev{position:fixed;bottom:16px;right:16px;z-index:99999;font-family:ui-monospace,monospace;font-size:11px;color:#fff;user-select:none}
.dev *{box-sizing:border-box}
.dev__toggle{width:100%;margin-bottom:4px;padding:4px 8px;font-size:10px;color:#fff;background:rgba(0,0,0,.8);border:1px solid rgba(255,255,255,.2);border-radius:4px;cursor:pointer}
.dev__toggle:hover{background:rgba(255,255,255,.1)}
.dev__panel{display:flex;flex-direction:column;gap:8px;width:224px;max-height:88vh;overflow-y:auto;overflow-x:hidden;padding:12px;background:rgba(0,0,0,.85);border:1px solid rgba(255,255,255,.2);border-radius:4px;backdrop-filter:blur(8px);scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.2) transparent}
.dev__panel::-webkit-scrollbar{width:6px}
.dev__panel::-webkit-scrollbar-track{background:transparent}
.dev__panel::-webkit-scrollbar-thumb{background:rgba(255,255,255,.2);border-radius:3px}
.dev__panel::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,.35)}
.dev__title{margin-top:4px;padding-bottom:4px;font-size:9px;text-transform:uppercase;letter-spacing:.08em;color:rgba(255,255,255,.4);border-bottom:1px solid rgba(255,255,255,.1)}
.dev__field{display:flex;flex-direction:column;gap:4px;min-width:0}
.dev__field>span{color:rgba(255,255,255,.5)}
.dev__field input,.dev__field select{width:100%;padding:2px 4px;color:#fff;background:rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.2);border-radius:4px}
.dev__check{display:flex;align-items:center;gap:8px;cursor:pointer}
.dev__row{display:grid;grid-template-columns:1fr 1fr;gap:4px;align-items:end}
.dev__row--3{grid-template-columns:1fr 1fr 1fr}
.dev__btn{min-width:0;padding:4px 6px;color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:4px;cursor:pointer;transition:background .15s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dev__btn:hover{background:rgba(255,255,255,.2)}
.dev__btn--primary{background:rgba(79,70,229,.7);border-color:rgba(129,140,248,.4)}
.dev__btn--primary:hover{background:rgb(79,70,229)}
.dev__btn--danger{background:rgba(220,38,38,.6);border-color:rgba(248,113,113,.4)}
.dev__btn--danger:hover{background:rgb(220,38,38)}
.dev__btn--green{background:rgba(22,163,74,.6);border-color:rgba(74,222,128,.3)}
.dev__btn--green:hover{background:rgb(22,163,74)}
.dev__btn--yellow{background:rgba(234,179,8,.6);color:#000}
.dev__btn--yellow:hover{background:rgb(234,179,8)}
`;

onMounted(() => {
  if (document.getElementById("dev-panel-style")) return;
  const el = document.createElement("style");
  el.id = "dev-panel-style";
  el.textContent = STYLE;
  document.head.appendChild(el);
});

const router = useRouter();
const store = useInventory();

const state = reactive({
  open: true,
  type: "Inventory",
  right: "Mochila",
  mode: "Buy",
  force: false,
  admin: false,
  notifyId: "",
  notifyAmount: 5,
});

const TYPES = ["Inventory", "Chest", "Inspect", "Shops", "Blueprint"];

const itemIds = computed(() => Object.keys(theme.value.items || {}));

// Abre/atualiza o inventário com o tipo/dados atuais (re-randomiza os itens).
function openInventory() {
  const payload = {
    Type: state.type,
    Resource: "inventory",
    Right: state.right,
    Force: state.force,
    Player: { Passport: store.player.passport, Name: store.player.name },
  };
  if (state.type === "Shops") payload.Mode = state.mode;
  if (state.admin) payload.Admin = ADMIN;
  // Blueprint carrega os dados no próprio evento (não passa por Mount).
  if (state.type === "Blueprint") Object.assign(payload, buildBlueprintOpen());
  send("Open", payload);
}

const reroll = () => store.requestInventory();

// Reflete o toggle Admin na store em tempo real (sem reabrir o inventário).
const ADMIN = { Spawn: ["all", "area", "player"], Level: 10 };
watch(
  () => state.admin,
  (on) => (store.admin = on ? ADMIN : null),
);

// Reaproveita o helper exposto pelo mock (itens aleatórios na hotbar).
const hotbar = () => window.mock?.hotbar?.();

function goMissions() {
  store.display = true;
  router.push({ name: "Missions" });
}

function identity() {
  send("Identity", {
    ServerName: "Atmus",
    Avatar: "",
    Passport: Number(store.player.passport),
    Name: store.player.name,
    Blood: "O+",
    Nationality: "Brasileiro",
    Expedition: 1735689600,
  });
}

function buttons() {
  send("Buttons", [
    { Letter: "E", Text: "Abrir" },
    { Letter: "G", Text: "Guardar" },
    { Letter: "X", Text: "Fechar" },
  ]);
}

function notifyItem(sign) {
  const id =
    state.notifyId ||
    itemIds.value[Math.floor(Math.random() * itemIds.value.length)] ||
    "water";
  send("NotifyItem", {
    Index: `${id}-x`,
    Amount: sign * Math.abs(Number(state.notifyAmount)),
  });
}
</script>

<template>
  <div class="dev">
    <button class="dev__toggle" @click="state.open = !state.open">
      {{ state.open ? "▼ DevPanel" : "▲ DevPanel" }}
    </button>

    <div v-if="state.open" class="dev__panel">
      <div class="dev__title">Inventário</div>
      <label class="dev__field">
        <span>Tipo</span>
        <select v-model="state.type">
          <option v-for="t in TYPES" :key="t" :value="t">{{ t }}</option>
        </select>
      </label>
      <label class="dev__field">
        <span>Título secundário</span>
        <input v-model="state.right" />
      </label>
      <label v-if="state.type === 'Shops'" class="dev__field">
        <span>Modo</span>
        <select v-model="state.mode">
          <option value="Buy">Buy</option>
          <option value="Sell">Sell</option>
        </select>
      </label>
      <label class="dev__check">
        <input type="checkbox" v-model="state.force" />
        <span>Force (esconde ações)</span>
      </label>
      <label class="dev__check">
        <input type="checkbox" v-model="state.admin" />
        <span>Admin (spawn itens)</span>
      </label>
      <div class="dev__row">
        <button class="dev__btn dev__btn--primary" @click="openInventory"
          >Abrir</button
        >
        <button class="dev__btn" @click="reroll">Sortear</button>
      </div>

      <div class="dev__title">Telas</div>
      <div class="dev__row">
        <button class="dev__btn" @click="goMissions">Missões</button>
        <button class="dev__btn" @click="identity">Identidade</button>
        <button class="dev__btn" @click="buttons">Botões</button>
        <button class="dev__btn dev__btn--danger" @click="store.close()"
          >Fechar</button
        >
      </div>
      <div class="dev__row dev__row--3">
        <button class="dev__btn" @click="send('Hotbar', null)">Hotbar -</button>
        <button class="dev__btn" @click="hotbar">Hotbar +</button>
        <button class="dev__btn" @click="send('Backpack')">Backpack</button>
      </div>

      <div class="dev__title">Aparência</div>
      <label class="dev__check">
        <input type="checkbox" v-model="theme.grayscale" />
        <span>Grayscale</span>
      </label>
      <label class="dev__check">
        <input type="checkbox" v-model="theme.shadow" />
        <span>Sombra</span>
      </label>

      <div class="dev__title">Player</div>
      <label class="dev__field">
        <span>Nome</span>
        <input v-model="store.player.name" />
      </label>
      <label class="dev__field">
        <span>Passaporte</span>
        <input v-model.number="store.player.passport" type="number" />
      </label>

      <div class="dev__title">Notificações</div>
      <div class="dev__row dev__row--3">
        <button
          class="dev__btn dev__btn--green"
          @click="
            send('Notify', {
              Title: 'Sucesso',
              Message: 'Mensagem de <b>exemplo</b>.',
              Type: 'verde',
            })
          "
          >Verde</button
        >
        <button
          class="dev__btn dev__btn--yellow"
          @click="
            send('Notify', {
              Title: 'Aviso',
              Message: 'Mensagem de <b>exemplo</b>.',
              Type: 'amarelo',
            })
          "
          >Amar.</button
        >
        <button
          class="dev__btn dev__btn--danger"
          @click="
            send('Notify', {
              Title: 'Erro',
              Message: 'Mensagem de <b>exemplo</b>.',
              Type: 'vermelho',
            })
          "
          >Verm.</button
        >
      </div>
      <div class="dev__row">
        <label class="dev__field" style="flex: 1">
          <span>Item id</span>
          <input v-model="state.notifyId" placeholder="auto" />
        </label>
        <label class="dev__field" style="width: 56px">
          <span>Qtd</span>
          <input v-model.number="state.notifyAmount" type="number" />
        </label>
      </div>
      <div class="dev__row">
        <button class="dev__btn dev__btn--green" @click="notifyItem(1)"
          >+ Recebeu</button
        >
        <button class="dev__btn dev__btn--danger" @click="notifyItem(-1)"
          >- Enviou</button
        >
      </div>
    </div>
  </div>
</template>

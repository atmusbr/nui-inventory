<script setup>
import { ref, computed } from "vue";
import { useInventory } from "@stores/inventory";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import { useKeyboard } from "@composables/useKeyboard";

import IdentityItem from "@components/IdentityItem.vue";
import Close from "@icons/Close.vue";
import Cursor from "@icons/Cursor.vue";
import Chip from "@icons/Chip.vue";

const store = useInventory();
const flipped = ref(false);

const watermark = "./images/watermark.webp";

const formatDateOnly = (value) => formatDate(value).split(" ")[0];

const mrzLine1 = computed(() => {
  const raw = (store.identity.name || "").toUpperCase().replace(/\s+/g, "<");
  return `P<BRA${raw}<`.padEnd(44, "<").slice(0, 44);
});
const mrzLine2 = computed(() => {
  const num = String(store.identity.passport || "").padEnd(9, "<");
  return `${num}BRA<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<`.slice(0, 44);
});

const onAvatarError = (e) => {
  e.target.src = "./images/user.svg";
};
const flip = () => {
  if (!flipped.value) flipped.value = true;
};
const close = () => {
  fetchNui("Close");
  if (flipped.value) {
    flipped.value = false;
    setTimeout(() => {
      store.display = false;
    }, 1000);
  } else {
    store.display = false;
  }
};

useKeyboard("Escape", () => {
  if (store.display) close();
});
</script>

<template>
  <div class="size-full flex justify-center items-center text-black">
    <div
      :class="[
        'relative w-[20rem] h-[26.5rem] transition-transform duration-1000 [transform-style:preserve-3d]',
        { 'rotate-90 scale-150': flipped },
      ]"
    >
      <!-- ── Passaporte aberto ── -->
      <div
        class="absolute inset-0 pr-2 rounded-l-none rounded-r-xl shadow-[5px_5px_15px_rgba(0,0,0,0.1)] z-10 bg-neutral-900"
      >
        <div
          class="absolute z-10 top-0 left-0 size-full bg-gradient-to-r from-black/15 to-10% pointer-events-none"
        ></div>
        <div
          class="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 -ml-1 -rotate-90 w-[25.5rem] h-[19.5rem] overflow-hidden size-full rounded-b-md flex flex-col text-sm"
          style="background: #e8e8e8"
        >
          <!-- Guilhoché -->
          <div
            class="absolute inset-0 pointer-events-none"
            style="
              background-image: repeating-linear-gradient(
                45deg,
                transparent 0px,
                transparent 3px,
                rgba(0, 0, 0, 0.025) 3px,
                rgba(0, 0, 0, 0.025) 4px
              );
            "
          />

          <!-- Marca d'água -->
          <img
            :src="watermark"
            class="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 size-44 object-contain pointer-events-none select-none"
            style="opacity: 0.04; filter: grayscale(1)"
          />

          <!-- Botão fechar -->
          <button
            class="absolute top-2 right-2 z-20 size-4 rounded-full flex items-center justify-center transition-colors bg-black/10 hover:bg-black/20 text-black/50"
            @click="close"
          >
            <Close class="size-2.5" />
          </button>

          <!-- Header -->
          <div
            class="relative shrink-0 px-3 pt-2 pb-1 flex items-center gap-1.5"
          >
            <img
              :src="watermark"
              class="size-3.5 object-contain opacity-30"
              style="filter: grayscale(1)"
            />
            <p
              class="text-[0.45rem] font-mono tracking-[0.28em] uppercase text-neutral-500"
            >
              {{ store.identity.serverName }} · Passaporte
            </p>
          </div>

          <!-- Row: TIPO SANGUÍNEO | PAÍS EMISSOR | REGISTRO Nº -->
          <div class="relative flex items-stretch px-3 pt-2">
            <IdentityItem
              class="border-r"
              fill
              title="TIPO SANGUÍNEO"
              :value="store.identity.blood"
            />
            <IdentityItem
              class="border-r"
              fill
              title="PAÍS EMISSOR"
              value="BRASIL"
            />
            <IdentityItem
              title="REGISTRO Nº"
              :value="store.identity.passport"
            />
          </div>

          <!-- Body: foto + campos -->
          <div class="relative flex-1 flex gap-3 px-3 min-h-0">
            <div class="w-24 min-w-24 flex items-end justify-center pb-3">
              <img
                :src="store.identity.avatar || './images/user.svg'"
                class="w-full aspect-[3/4] object-cover border border-neutral-400/50"
                @error="onAvatarError"
              />
            </div>
            <div class="flex-1 flex flex-col overflow-hidden pb-3">
              <IdentityItem
                fill
                title="NATURALIDADE"
                :value="store.identity.nationality"
              />
              <IdentityItem fill title="NOME" :value="store.identity.name" />
              <IdentityItem
                fill
                title="DATA DE EXPEDIÇÃO"
                :value="formatDateOnly(store.identity.expedition)"
              />
              <IdentityItem
                fill
                calligraphy
                title="ASSINATURA"
                :value="store.identity.name"
              />
            </div>
          </div>

          <!-- MRZ -->
          <div
            class="shrink-0 px-4 py-2 border-t bg-neutral-300/40 border-neutral-400/40"
          >
            <p
              class="font-mono text-[0.42rem] tracking-[0.08em] leading-relaxed truncate text-neutral-500"
              >{{ mrzLine1 }}</p
            >
            <p
              class="font-mono text-[0.42rem] tracking-[0.08em] leading-relaxed truncate text-neutral-500"
              >{{ mrzLine2 }}</p
            >
          </div>
        </div>
      </div>

      <!-- ── Capa (vira ao clicar) ── -->
      <div
        :class="[
          'absolute inset-0 origin-left [transform-style:preserve-3d] transition-transform duration-1000 ease-[cubic-bezier(0.645,0.045,0.355,1)] z-20',
          flipped ? '[transform:rotateY(-180deg)]' : 'cursor-pointer',
        ]"
        @click="flip"
      >
        <!-- Frente da capa -->
        <div
          class="absolute overflow-hidden inset-0 [backface-visibility:hidden] flex flex-col rounded-l-none rounded-r-xl shadow-[inset_4px_0_10px_rgba(0,0,0,0.3)]"
          style="background: #0e0e1a"
        >
          <div class="absolute inset-0 noise pointer-events-none opacity-20" />
          <div
            class="absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-black/40 pointer-events-none"
          />
          <div
            class="absolute inset-0 pointer-events-none"
            style="
              background-image: repeating-linear-gradient(
                45deg,
                transparent 0px,
                transparent 4px,
                rgba(255, 255, 255, 0.02) 4px,
                rgba(255, 255, 255, 0.02) 5px
              );
            "
          />
          <div
            class="absolute top-0 left-0 right-0 h-[3px] pointer-events-none"
            style="
              background: linear-gradient(
                90deg,
                transparent,
                rgba(255, 255, 255, 0.3),
                transparent
              );
            "
          />

          <!-- Topo -->
          <div class="relative flex items-center justify-between px-6 pt-7">
            <div class="flex items-center gap-2">
              <img
                :src="watermark"
                class="size-3.5 object-contain"
                style="opacity: 0.7; filter: grayscale(1) brightness(2)"
              />
              <span
                class="text-[0.5rem] font-mono tracking-[0.4em] uppercase"
                style="color: rgba(255, 255, 255, 0.6)"
                >Brasil</span
              >
            </div>
            <Chip class="size-4" style="color: rgba(255, 255, 255, 0.5)" />
          </div>

          <!-- Centro -->
          <div
            class="relative flex-1 flex flex-col items-center justify-center gap-0 px-6"
          >
            <div
              class="w-full flex items-center gap-3 mb-5"
              style="color: rgba(255, 255, 255, 0.2)"
            >
              <div class="flex-1 h-px bg-current" />
              <div class="size-1 rounded-full bg-current" />
              <div class="flex-1 h-px bg-current" />
            </div>

            <div
              class="relative text-center flex flex-col items-center gap-2.5"
            >
              <p
                class="text-[0.45rem] font-mono tracking-[0.5em] uppercase"
                style="color: rgba(255, 255, 255, 0.5)"
                >República Federativa do</p
              >
              <img
                :src="watermark"
                class="size-9 object-contain"
                style="opacity: 0.95; filter: grayscale(1) brightness(2)"
              />
              <h1
                class="text-[2.25rem] font-black tracking-tight leading-none -mt-1 text-white"
              >
                {{ store.identity.serverName }}
              </h1>
              <div
                class="flex items-center justify-center gap-2.5"
                style="color: rgba(255, 255, 255, 0.4)"
              >
                <div class="h-px w-6 bg-current" />
                <p class="text-[0.5rem] font-mono tracking-[0.45em]"
                  >PASSAPORTE</p
                >
                <div class="h-px w-6 bg-current" />
              </div>
            </div>

            <div
              class="w-full flex items-center gap-3 mt-5"
              style="color: rgba(255, 255, 255, 0.2)"
            >
              <div class="flex-1 h-px bg-current" />
              <div class="size-1 rounded-full bg-current" />
              <div class="flex-1 h-px bg-current" />
            </div>
          </div>

          <!-- Rodapé -->
          <div
            class="relative flex items-center justify-between px-6 pb-7"
            style="color: rgba(255, 255, 255, 0.4)"
          >
            <div class="flex items-center gap-1.5">
              <Cursor class="size-3" />
              <p class="text-[0.48rem] font-mono tracking-wider"
                >Clique para abrir</p
              >
            </div>
            <div class="flex gap-1">
              <div
                v-for="i in 3"
                :key="i"
                :class="[
                  'size-1 rounded-full bg-current',
                  i === 1
                    ? 'opacity-100'
                    : i === 2
                      ? 'opacity-60'
                      : 'opacity-30',
                ]"
              />
            </div>
          </div>
        </div>

        <!-- Verso da capa -->
        <div
          class="absolute inset-0 [backface-visibility:hidden] flex flex-col justify-center items-center rounded-r-none rounded-l-xl text-center py-2 pl-2 shadow-[inset_-4px_0_10px_rgba(0,0,0,0.1)] [transform:rotateY(180deg)] bg-neutral-900"
        >
          <div
            class="absolute z-10 top-0 left-0 size-full bg-gradient-to-l from-black/15 to-10% pointer-events-none"
          ></div>
          <div
            class="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 ml-1 -rotate-90 w-[25.5rem] h-[19.5rem] overflow-hidden size-full rounded-t-md flex flex-col items-center justify-center gap-3"
            style="background: #e8e8e8"
          >
            <!-- Guilhoché -->
            <div
              class="absolute inset-0 pointer-events-none"
              style="
                background-image: repeating-linear-gradient(
                  45deg,
                  transparent 0px,
                  transparent 3px,
                  rgba(0, 0, 0, 0.025) 3px,
                  rgba(0, 0, 0, 0.025) 4px
                );
              "
            />
            <!-- Borda ornamental dupla -->
            <div
              class="absolute inset-3 pointer-events-none rounded-sm"
              style="border: 1px solid rgba(0, 0, 0, 0.1)"
            />
            <div
              class="absolute inset-[14px] pointer-events-none rounded-sm"
              style="border: 1px solid rgba(0, 0, 0, 0.06)"
            />

            <p
              class="relative text-[0.42rem] font-mono tracking-[0.5em] uppercase text-neutral-500"
            >
              República Federativa do
            </p>
            <img
              :src="watermark"
              class="relative object-contain"
              style="
                width: 7rem;
                height: 7rem;
                opacity: 0.2;
                filter: grayscale(1);
              "
            />
            <div class="relative text-center text-neutral-600">
              <h2 class="text-lg font-black tracking-wider uppercase">{{
                store.identity.serverName
              }}</h2>
              <div class="flex items-center justify-center gap-2 mt-1">
                <div class="h-px w-5 bg-current opacity-40" />
                <p
                  class="text-[0.42rem] font-mono tracking-[0.4em] uppercase opacity-60"
                  >Passaporte</p
                >
                <div class="h-px w-5 bg-current opacity-40" />
              </div>
            </div>

            <p
              class="relative text-center text-[0.38rem] font-mono leading-relaxed px-6 mt-2 text-neutral-400"
            >
              Este documento é propriedade do servidor
              {{ store.identity.serverName }} e deve ser apresentado às
              autoridades quando solicitado. Em caso de perda ou roubo,
              comunique imediatamente.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

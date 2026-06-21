<script setup>
import { ref } from "vue";
import { useInventory } from "@stores/inventory";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import { useKeyboard } from "@composables/useKeyboard";

import IdentityItem from "@components/IdentityItem.vue";
import Close from "@icons/Close.vue";
import Cursor from "@icons/Cursor.vue";
import Chip from "@icons/Chip.vue";

const store = useInventory();
const flipped = ref(false);

const watermark = "./images/watermark.png";
const barImage = "./images/bar.png";
const logo = "./images/logo.png";

const onAvatarError = (e) => {
  e.target.src = "./images/user.svg";
};
const flip = () => {
  if (!flipped.value) flipped.value = true;
};
const close = () => {
  fetchNui("Close");
  flipped.value = false;
  store.display = false;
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
      <!-- Passaporte aberto -->
      <div
        :class="[
          'absolute inset-0 py-2 pr-2 rounded-l-none rounded-r-xl shadow-[5px_5px_15px_rgba(0,0,0,0.1)] z-10',
          theme.grayscale ? 'bg-neutral-900' : 'bg-mainHover',
        ]"
      >
        <div
          class="absolute z-10 top-0 left-0 size-full bg-gradient-to-r from-black/15 to-10% pointer-events-none"
        ></div>
        <div
          class="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 -ml-1 -rotate-90 w-[25.5rem] h-[19.5rem] overflow-hidden size-full bg-white rounded-b-md pt-6 px-4 flex flex-col gap-4 text-sm"
        >
          <div
            :class="[
              'absolute top-0 left-0 size-full',
              theme.grayscale ? 'bg-black/10' : 'bg-main/10',
            ]"
          ></div>
          <img
            :src="watermark"
            class="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 -ml-12 size-40 object-center object-contain opacity-10"
          />
          <img
            :src="watermark"
            class="absolute top-1/2 right-6 -translate-y-1/2 translate-x-1/2 size-56 object-center object-contain opacity-5"
          />
          <template v-for="row in 2" :key="`b-b-${row}`">
            <div
              :class="[
                'absolute left-1/2 -translate-x-1/2 w-full h-5 flex items-center justify-center gap-1 opacity-20',
                1 === row ? 'top-0' : 'bottom-0',
              ]"
            >
              <div
                v-for="bar in 10"
                :key="`b-${bar}`"
                class="h-14 min-h-14 flex items-center justify-center"
              >
                <img :src="barImage" class="w-14 min-w-14 object-center object-contain" />
              </div>
            </div>
          </template>
          <div
            :class="[
              'relative flex items-center justify-between gap-2',
              theme.grayscale ? 'text-neutral-400' : 'text-identity',
            ]"
          >
            <h2 class="font-bold">PASSAPORTE</h2>
            <button
              class="size-5 bg-from/20 rounded-full text-white flex items-center justify-center hover:bg-from/40 transition-colors"
              @click="close"
            >
              <Close class="size-3" />
            </button>
          </div>
          <div class="relative w-full overflow-hidden flex items-stretch">
            <IdentityItem
              class="border-r"
              fill
              title="TIPO SANGUÍNEO"
              :value="store.identity.blood"
            />
            <IdentityItem class="border-r" fill title="PAÍS EMISSOR" value="BRASIL" />
            <IdentityItem title="REGISTRO Nº" :value="store.identity.passport" />
          </div>
          <div class="relative flex-1 w-full flex gap-4">
            <div class="w-28 min-w-28 flex items-end justify-center pb-6">
              <img
                :src="store.identity.avatar || './images/user.svg'"
                class="w-full aspect-[3/4] object-cover"
                @error="onAvatarError"
              />
            </div>
            <div class="flex-1 flex flex-col overflow-hidden pb-6">
              <IdentityItem fill title="NATURALIDADE" :value="store.identity.nationality" />
              <IdentityItem fill title="NOME" :value="store.identity.name" />
              <IdentityItem
                fill
                title="DATA DE EXPEDIÇÃO"
                :value="formatDate(store.identity.expedition)"
              />
              <IdentityItem
                fill
                calligraphy
                title="ASSINATURA"
                :value="store.identity.name"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Capa (vira ao clicar) -->
      <div
        :class="[
          'absolute inset-0 origin-left [transform-style:preserve-3d] transition-transform duration-1000 ease-[cubic-bezier(0.645,0.045,0.355,1)] z-20',
          flipped ? '[transform:rotateY(-180deg)]' : 'cursor-pointer',
        ]"
        @click="flip"
      >
        <!-- Frente da capa -->
        <div
          :class="[
            'absolute overflow-hidden inset-0 [backface-visibility:hidden] flex flex-col justify-center items-center gap-2 rounded-l-none rounded-r-xl p-5 text-center shadow-[inset_4px_0_10px_rgba(0,0,0,0.2)]',
            theme.grayscale ? 'bg-black text-white' : 'bg-main text-mainText',
          ]"
        >
          <div
            :class="[
              'absolute top-0 left-0 size-full noise',
              theme.grayscale ? 'opacity-15' : 'mix-blend-multiply',
            ]"
          ></div>
          <div
            :class="[
              'absolute top-0 left-0 size-full bg-gradient-radial',
              theme.grayscale ? 'from-white/10' : 'from-transparent to-black/30',
            ]"
          ></div>
          <div class="absolute top-8 right-8 text-right">
            <h1 class="text-3xl font-bold uppercase">{{ store.identity.serverName }}</h1>
            <p>PASSAPORTE</p>
          </div>
          <Cursor class="relative size-6" />
          <p class="relative text-sm">Clique no passaporte para abrir</p>
          <Chip class="absolute bottom-8 right-8 size-8" />
        </div>
        <!-- Verso da capa -->
        <div
          :class="[
            'absolute inset-0 [backface-visibility:hidden] flex flex-col justify-center items-center rounded-r-none rounded-l-xl text-center py-2 pl-2 shadow-[inset_-4px_0_10px_rgba(0,0,0,0.1)] [transform:rotateY(180deg)]',
            theme.grayscale ? 'bg-neutral-900' : 'bg-mainHover',
          ]"
        >
          <div
            class="absolute z-10 top-0 left-0 size-full bg-gradient-to-l from-black/15 to-10% pointer-events-none"
          ></div>
          <div
            class="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 ml-1 -rotate-90 w-[25.5rem] h-[19.5rem] overflow-hidden size-full bg-white rounded-t-md pt-6 px-4 flex flex-col items-center justify-center gap-4 text-sm"
          >
            <div
              :class="[
                'absolute top-0 left-0 size-full',
                theme.grayscale ? 'bg-black/10' : 'bg-main/10',
              ]"
            ></div>
            <img
              :src="watermark"
              class="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 -ml-12 size-40 object-center object-contain opacity-10"
            />
            <img
              :src="watermark"
              class="absolute top-1/2 right-6 -translate-y-1/2 translate-x-1/2 size-56 object-center object-contain opacity-5"
            />
            <template v-for="row in 2" :key="`b-b-${row}`">
              <div
                :class="[
                  'absolute left-1/2 -translate-x-1/2 w-full h-5 flex items-center justify-center gap-1 opacity-20',
                  1 === row ? 'top-0' : 'bottom-0',
                ]"
              >
                <div
                  v-for="bar in 10"
                  :key="`b-${bar}`"
                  class="h-14 min-h-14 flex items-center justify-center"
                >
                  <img :src="barImage" class="w-14 min-w-14 object-center object-contain" />
                </div>
              </div>
            </template>
            <img :src="logo" class="relative w-96 h-32 object-center object-contain" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

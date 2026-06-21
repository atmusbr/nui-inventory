<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useInventory } from "@stores/inventory";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import { formatNumber } from "@utils/formatNumber";

import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import SlotMission from "@components/SlotMission.vue";
import Spinner from "@icons/Spinner.vue";

const router = useRouter();
const store = useInventory();

const loading = ref(true);
const rescuing = ref({});
const list = ref([]);
const levels = ref([]);
const experience = ref(0);

const radius = 20.5;
const circumference = 2 * Math.PI * radius;

const currentLevel = computed(() =>
  levels.value.findLastIndex((threshold) => experience.value >= threshold),
);
const progress = computed(() => {
  const current = experience.value;
  const start = levels.value[currentLevel.value] || 0;
  const next =
    levels.value[currentLevel.value + 1] ??
    levels.value[levels.value.length - 1] ??
    0;
  return start === next
    ? 100
    : Math.min(100, ((current - start) / (next - start)) * 100);
});

const indexed = computed(() =>
  list.value && list.value.length !== 0
    ? list.value.map((m, i) => ({ ...m, Index: i }))
    : [],
);
const sorted = computed(() =>
  indexed.value && indexed.value.length !== 0
    ? [...indexed.value].sort((a, b) =>
        a.Active !== b.Active
          ? (a.Active ? 1 : 0) - (b.Active ? 1 : 0)
          : a.Title.localeCompare(b.Title),
      )
    : [],
);

const rescue = (index) => {
  if (rescuing.value[index] || list.value[index]?.Active) return;
  rescuing.value[index] = true;
  fetchNui("RescueMission", { Index: index + 1 })
    .then((ok) => {
      if (!ok) return;
      const mission = list.value[index];
      if (mission) {
        mission.Active = true;
        experience.value += mission.Xp || 0;
      }
    })
    .finally(() => (rescuing.value[index] = false));
};

onMounted(() => {
  store.hideTooltip();
  if (!theme.value.inventory.missions) return router.push({ name: "Inventory" });
  loading.value = true;
  fetchNui("Missions")
    .then((data) => {
      if (!data) return;
      const { Experience, Levels, List } = data;
      experience.value = Experience;
      levels.value = Levels;
      list.value = List;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div class="w-[80rem] h-[45.625rem] flex flex-col z-20 overflow-hidden">
    <Loading v-if="loading" text="Carregando missões..." />
    <Empty v-else-if="sorted.length <= 0" text="Não há nenhuma missão disponível." />
    <template v-else>
      <div class="pr-3">
        <div
          class="bg-white/[0.02] ring-1 ring-white/[0.08] rounded-md flex items-center gap-4 py-4 px-6 mb-3"
        >
          <div class="relative">
            <svg class="size-11 -rotate-90" viewBox="0 0 44 44">
              <circle
                class="stroke-white/5"
                :r="radius"
                :cx="22"
                :cy="22"
                fill="transparent"
                :stroke-width="3"
              />
              <circle
                :r="radius"
                :cx="22"
                :cy="22"
                fill="transparent"
                :stroke-width="3"
                :stroke-dasharray="circumference"
                :stroke-dashoffset="circumference * ((100 - progress) / 100)"
                :class="[
                  'transition-all',
                  theme.grayscale ? 'stroke-white' : 'stroke-main',
                ]"
              />
            </svg>
            <p
              class="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 font-semibold"
            >
              {{ currentLevel + 1 }}
            </p>
          </div>
          <div class="flex-1 space-y-1 overflow-hidden">
            <div class="flex items-end justify-between gap-3 text-sm">
              <p class="font-semibold">Level</p>
              <p class="text-white/20 whitespace-nowrap truncate">
                {{ formatNumber(experience) }} XP
              </p>
            </div>
            <div class="rounded h-1.5 w-full bg-white/5 overflow-hidden">
              <div
                :class="['h-full rounded', theme.grayscale ? 'bg-white' : 'bg-main']"
                :style="{ width: progress + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>
      <div
        :class="[
          'flex-1 overflow-hidden overflow-y-auto space-y-3 pr-3',
          theme.grayscale ? 'scrollbar-custom-grayscale' : 'scrollbar-custom',
        ]"
      >
        <div
          v-for="mission in sorted"
          :key="mission.Index"
          :class="[
            'bg-white/[0.02] ring-1 ring-white/[0.08] rounded-md flex items-stretch gap-4 py-4 px-6',
            mission.Active ? 'opacity-50' : 'transition hover:bg-white/5 hover:ring-white/10',
          ]"
        >
          <div class="flex-1 flex flex-col items-start">
            <div class="flex-1">
              <h2 class="w-full text-xl">{{ mission.Title }}</h2>
              <p class="text-white/50">{{ mission.Description }}</p>
            </div>
            <button
              :class="[
                'bg-white/[0.02] ring-1 ring-white/[0.08] rounded-md py-2 px-4 transition mt-3 flex items-center gap-2',
                mission.Active
                  ? 'cursor-not-allowed'
                  : theme.grayscale
                    ? 'hover:bg-white hover:text-from hover:ring-white'
                    : 'hover:bg-main hover:text-mainText hover:ring-main',
              ]"
              :disabled="rescuing[mission.Index] || mission.Active"
              @click="rescue(mission.Index)"
            >
              <p>{{ mission.Active ? "Resgatado" : "Resgatar" }}</p>
              <Spinner v-if="rescuing[mission.Index]" class="size-4 min-w-4" />
            </button>
          </div>
          <div class="grid gap-1 auto-rows-min">
            <p class="text-xs text-white/50">Necessário:</p>
            <div class="flex flex-wrap gap-1.5 w-[16.5rem]">
              <SlotMission
                v-for="[key, qty] in Object.entries(mission.Required || {})"
                :item="key"
                :amount="qty"
                :key="`mission-${mission.Index}-${key}`"
              />
            </div>
            <p class="text-xs text-white/50 mt-2">Recompensas:</p>
            <div class="flex flex-wrap gap-1.5 w-[16.5rem]">
              <div
                class="size-12 aspect-square rounded-md bg-white/[0.02] ring-1 ring-white/[0.08] text-2xs text-white/50 flex flex-col items-center justify-center overflow-hidden text-center"
              >
                <p>{{ formatNumber(mission.Xp) }}</p>
                <p class="text-[0.5rem]">XP</p>
              </div>
              <SlotMission
                v-for="[key, qty] in Object.entries(mission.Rewards || {})"
                :item="key"
                :amount="qty"
                :key="`mission-${mission.Index}-${key}`"
              />
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

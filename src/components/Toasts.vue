<script setup>
import { toasts } from "@stores/notifications";
import Warning from "@icons/Warning.vue";
import Check from "@icons/Check.vue";
import Close from "@icons/Close.vue";

const color = (type) =>
  type === "verde" ? "#6BC53D" : type === "vermelho" ? "#D84040" : "#F6B91C";
</script>

<template>
  <TransitionGroup
    name="bottom-right"
    tag="ul"
    class="absolute size-full flex flex-col justify-end gap-4 p-6 z-[9999] pointer-events-none"
  >
    <li
      v-for="toast in toasts"
      :key="`toast-${toast.id}`"
      class="flex flex-col w-full overflow-hidden items-end"
    >
      <div
        class="relative overflow-hidden max-w-96 flex items-start gap-4 px-6 pt-5 pb-6 rounded-md bg-from/50"
      >
        <div
          class="size-9 min-w-9 min-h-9 bg-from/50 rounded-md flex items-center justify-center"
          :style="{ color: color(toast.type) }"
        >
          <Warning v-if="toast.type == 'amarelo'" class="size-6 min-w-max" />
          <Check v-if="toast.type == 'verde'" class="size-6 min-w-max" />
          <Close v-if="toast.type == 'vermelho'" class="size-6 min-w-max" />
        </div>
        <div>
          <h1 class="font-bold">{{ toast.title }}</h1>
          <p
            class="text-sm text-white/50 description"
            :style="{ '--highlight': color(toast.type) }"
            v-html="toast.text"
          ></p>
        </div>
        <div class="absolute bottom-0 left-0 w-full h-1 bg-from/20">
          <div
            class="w-0 h-full animate-progress"
            :style="{
              backgroundColor: color(toast.type),
              '--timeout': `${toast.timeout}ms`,
            }"
          ></div>
        </div>
      </div>
    </li>
  </TransitionGroup>
</template>

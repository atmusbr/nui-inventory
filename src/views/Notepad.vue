<script setup>
import { useInventory } from "@stores/inventory";
import fetchNui from "@utils/fetchNui";
import { useKeyboard } from "@composables/useKeyboard";

const store = useInventory();

const close = () => {
  fetchNui("Close");
  fetchNui("Notepad", { Id: store.notepad.id, Text: store.notepad.text });
  store.display = false;
};

useKeyboard("Escape", () => {
  if (store.display) close();
});
</script>

<template>
  <div
    class="fixed right-[100px] bottom-[75px] w-[627px] h-[896px] notepad"
    :style="{
      background: `url('./images/notepad.webp') no-repeat center 0`,
    }"
  >
    <textarea
      v-model="store.notepad.text"
      maxlength="1500"
      class="block text-black select-text resize-none border-none outline-none bg-transparent overflow-y-scroll mt-[75px] ml-[96px] w-[515px] h-[780px] text-base leading-[29px] font-handwriting"
    />
  </div>
</template>

<style>
.notepad textarea::-webkit-scrollbar {
  width: 0;
}
.notepad textarea::-webkit-scrollbar-track,
.notepad textarea::-webkit-scrollbar-thumb {
  background: transparent;
}
</style>

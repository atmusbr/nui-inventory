<script setup>
import { ref } from "vue";
import { theme } from "@stores/theme";
import { vMaska } from "maska/vue";
import Container from "@components/Container.vue";

const props = defineProps({
  label: {},
  modelValue: {},
  placeholder: {},
  type: { default: "text" },
  disabled: { type: Boolean, default: false },
  number: { type: Boolean, default: false },
  max: {},
});

const emit = defineEmits(["update:modelValue"]);
const inputRef = ref(null);

function onInput(e) {
  let value = e.target.value;
  if (props.number && props.max !== undefined) {
    const n = parseInt(value);
    if (!isNaN(n) && n > props.max) {
      value = props.max.toString();
      e.target.value = value;
    }
  }
  emit("update:modelValue", value);
}

defineExpose({
  focus() {
    inputRef.value?.focus();
  },
});
</script>

<template>
  <Container
    :class="[
      'relative transition overflow-hidden',
      theme.grayscale ? 'focus-within:ring-white' : 'focus-within:ring-main',
    ]"
  >
    <label
      class="absolute top-3 left-5 text-white/50 text-xs pointer-events-none"
    >
      {{ label }}
    </label>
    <input
      ref="inputRef"
      v-maska="number ? '0' : undefined"
      :type="type"
      class="w-full pt-7 pb-3 px-5 bg-transparent placeholder:text-white/50"
      :placeholder="placeholder"
      :value="modelValue"
      :disabled="disabled"
      data-maska-tokens="0:\d:multiple"
      @input="onInput"
    />
  </Container>
</template>

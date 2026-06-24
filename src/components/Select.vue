<script setup>
import {
  ref,
  computed,
  watch,
  onMounted,
  onUnmounted,
  nextTick,
  inject,
} from "vue";
import {
  useWindowSize,
  useElementBounding,
  useDebounceFn,
  useVirtualList,
} from "@vueuse/core";
import { theme } from "@stores/theme";
import Container from "@components/Container.vue";
import Selector from "@icons/Selector.vue";
import Spinner from "@icons/Spinner.vue";

const props = defineProps({
  label: {},
  disabled: { type: Boolean, default: false },
  options: { default: () => [] },
  placeholder: { default: "Selecione uma opção" },
  searchPlaceholder: {},
  params: { default: () => [] },
  hideSearch: { type: Boolean },
  modelValue: {},
  sort: {
    type: Function,
    default: (a, b) => a.Label.localeCompare(b.Label),
  },
  search: {},
});

const emit = defineEmits(["update:modelValue"]);

const inputSearch = ref(null);
const loading = ref(false);
const localOptions = ref(props.options || []);
const search = ref("");
const selected = ref(null);
const open = ref(false);
const selectRef = ref(null);
const dropdownRef = ref(null);
const dialogIgnore = inject("dialogIgnore", []);

const selectByValue = (value) => {
  if (value !== undefined)
    if (value !== null) {
      if (!Array.isArray(value)) {
        const found = localOptions.value.find((o) => o.Value === value);
        if (found) selected.value = found;
        else {
          if (
            selected.value &&
            !Array.isArray(selected.value) &&
            selected.value.Value === value
          )
            return;
          selected.value = null;
        }
        return;
      }
      selected.value = null;
    } else selected.value = null;
  else selected.value = null;
};

watch(
  () => props.modelValue,
  (value) => {
    if (value !== undefined) selectByValue(value);
  },
  { immediate: true },
);
watch(
  () => props.options,
  (value) => {
    localOptions.value = [...value];
    if (selected.value && !Array.isArray(selected.value)) {
      if (
        !value.find((o) => o.Value === selected.value.Value) &&
        value.length > 0
      )
        selected.value = null;
    }
  },
);

const isSelected = (option) =>
  selected.value &&
  !Array.isArray(selected.value) &&
  selected.value.Value === option.Value;

const filtered = computed(() =>
  localOptions.value.filter(
    (o) =>
      o.Label.toLowerCase().includes(search.value.toLowerCase()) ||
      o.Value.toString().toLowerCase().includes(search.value.toLowerCase()),
  ),
);
const showPlaceholder = computed(
  () =>
    !selected.value || Array.isArray(selected.value) || !selected.value.Label,
);
const displayedOptions = computed(() =>
  [
    ...(!search.value || !props.options || props.options.length === 0
      ? localOptions.value
      : filtered.value),
  ].sort(props.sort),
);

const { list, containerProps, wrapperProps, scrollTo } = useVirtualList(
  displayedOptions,
  { itemHeight: 38, overscan: 10 },
);

const { width: winW, height: winH } = useWindowSize();
const { top, bottom, left, width } = useElementBounding(selectRef);
const dropdownStyle = ref({});

const updatePosition = () => {
  if (selectRef.value) {
    const rect = selectRef.value.getBoundingClientRect();
    dropdownStyle.value = {
      top: `${rect.bottom}px`,
      left: `${rect.left}px`,
      width: `${rect.width}px`,
    };
  }
};

const toggle = async (e) => {
  if (props.disabled) return;
  if (e.target instanceof HTMLElement && e.target.closest("#remove-item"))
    return;
  e.preventDefault();
  e.stopPropagation();
  open.value = !open.value;
  if (open.value) {
    await nextTick();
    updatePosition();
  }
};

defineExpose({
  clearSelection: () => {
    selected.value = null;
    emit("update:modelValue", null);
  },
});

const onMousedown = (e) => {
  if (
    e.target instanceof Node &&
    selectRef.value &&
    dropdownRef.value &&
    !selectRef.value.contains(e.target) &&
    !dropdownRef.value.contains(e.target)
  )
    open.value = false;
};
const onScroll = (e) => {
  if (
    e.target instanceof Node &&
    open.value &&
    !(dropdownRef.value && dropdownRef.value.contains(e.target))
  )
    open.value = false;
};

onMounted(() => {
  if (props.modelValue !== undefined) selectByValue(props.modelValue);
  document.addEventListener("mousedown", onMousedown);
});
onUnmounted(() => {
  document.removeEventListener("mousedown", onMousedown);
  document.removeEventListener("scroll", onScroll, true);
  const el = dropdownRef.value;
  if (el) {
    const i = dialogIgnore.indexOf(el);
    if (i !== -1) dialogIgnore.splice(i, 1);
  }
});

watch([winW, winH, top, bottom, left, width], () => {
  if (open.value) updatePosition();
});

watch(open, async (value) => {
  if (!value) {
    if (!props.options || props.options.length === 0) localOptions.value = [];
    document.removeEventListener("scroll", onScroll, true);
  }
  await nextTick();
  const el = dropdownRef.value;
  if (el) {
    if (value) {
      dialogIgnore.push(el);
      updatePosition();
      if (!props.hideSearch && inputSearch.value)
        inputSearch.value.focus({ preventScroll: true });
      if (selected.value && !Array.isArray(selected.value)) {
        const index = displayedOptions.value.findIndex(
          (o) => o.Value === selected.value.Value,
        );
        if (index !== -1) scrollTo(index);
      }
      setTimeout(() => {
        document.addEventListener("scroll", onScroll, true);
      }, 100);
    } else {
      const i = dialogIgnore.indexOf(el);
      if (i !== -1) dialogIgnore.splice(i, 1);
    }
    search.value = "";
  }
});

const runSearch = useDebounceFn(async (value) => {
  loading.value = true;
  if (!value) {
    localOptions.value = [];
    loading.value = false;
    return;
  }
  let result = [];
  if (props.search) result = await props.search(value, ...props.params);
  localOptions.value = result;
  loading.value = false;
}, 250);

watch(search, (value) => {
  if (!(!props.search && props.options && props.options.length !== 0))
    runSearch(value);
});

const select = (option) => {
  selected.value = option;
  open.value = false;
  emit("update:modelValue", option.Value);
};
</script>

<template>
  <div ref="selectRef" class="w-full relative">
    <Container
      :class="[
        'relative z-0 w-full pl-5 pt-7 pb-3 transition',
        [
          open ? (theme.grayscale ? '!ring-white' : '!ring-main') : '',
          { 'cursor-pointer': !disabled },
        ],
      ]"
      @click="toggle"
    >
      <label
        class="absolute top-3 left-5 text-white/50 text-xs pointer-events-none"
      >
        {{ label }}
      </label>
      <div
        :class="[
          'w-full pr-10 rounded flex items-center gap-2',
          { 'text-white/50': showPlaceholder },
        ]"
      >
        <img
          v-if="!showPlaceholder && selected?.Image"
          :src="selected?.Image"
          class="size-5 min-w-5"
        />
        <p class="truncate">{{ selected?.Label || placeholder }}</p>
      </div>
      <div class="absolute inset-y-0 right-0 flex items-center pr-5">
        <Selector class="size-4 text-white/50" aria-hidden="true" />
      </div>
    </Container>
    <Transition name="fade-down" mode="out-in">
      <Teleport v-if="open" to="body">
        <div
          ref="dropdownRef"
          :style="dropdownStyle"
          class="absolute z-[9999] bg-from ring-1 p-2 ring-white/5 after:absolute after:top-0 after:left-0 after:w-full after:h-full after:bg-white/[0.025] after:z-0 after:pointer-events-none space-y-1 animate-fade-in rounded-lg mt-2 flex flex-col items-stretch max-h-64"
        >
          <div v-if="!hideSearch">
            <input
              ref="inputSearch"
              v-model="search"
              type="text"
              class="relative z-10 w-full bg-white/[0.025] ring-1 ring-white/5 rounded py-1.5 px-3 placeholder:text-white/50"
              :placeholder="searchPlaceholder"
            />
          </div>
          <div
            v-if="loading"
            class="w-full h-24 flex items-center justify-center text-center gap-4 text-white/50"
          >
            <Spinner class="w-6 h-6 min-w-6" />
            <p>Buscando</p>
          </div>
          <div
            v-else-if="
              search &&
              (search || !options || options.length === 0
                ? localOptions
                : filtered
              ).length <= 0
            "
            class="w-full h-24 flex items-center justify-center text-center text-white/50"
          >
            Nada encontrado
          </div>
          <div
            v-else
            class="flex-1 overflow-hidden overflow-y-auto scrollbar-custom"
            v-bind="containerProps"
          >
            <div v-bind="wrapperProps">
              <div
                v-for="item in list"
                :key="item.index"
                class="h-[38px] flex items-stretch"
              >
                <div
                  @click="select(item.data)"
                  :class="[
                    'flex-1 relative z-10 rounded py-1.5 px-3 mb-[2px] cursor-pointer ring-1 transition flex items-center gap-2',
                    isSelected(item.data)
                      ? theme.grayscale
                        ? 'bg-white text-from ring-white'
                        : 'bg-main ring-main text-mainText'
                      : theme.grayscale
                        ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                        : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white',
                  ]"
                >
                  <img
                    v-if="item.data.Image"
                    :src="item.data.Image"
                    loading="lazy"
                    class="size-5 min-w-5"
                  />
                  <p class="truncate">{{ item.data.Label }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Teleport>
    </Transition>
  </div>
</template>

import { nextTick } from "vue";

/**
 * Diretiva `v-tooltip`: cria um tooltip flutuante posicionado acima do
 * elemento (com fallback abaixo / dentro da viewport). Aceita uma string ou
 * `{ text, delay }`.
 */

const show = async (el) => {
  if (!el._tooltipInstance) return;
  const { tooltip } = el._tooltipInstance;
  tooltip.style.opacity = "1";
  await nextTick();

  const rect = el.getBoundingClientRect();
  const tip = tooltip.getBoundingClientRect();
  let left = rect.left + rect.width / 2 - tip.width / 2;
  let top = rect.top - tip.height - 8;
  if (left < 2) left = 2;
  if (left + tip.width > window.innerWidth - 2)
    left = window.innerWidth - tip.width - 2;
  if (top < 2) top = rect.bottom + 2;
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
};

const hide = (el) => {
  if (!el._tooltipInstance) return;
  const { tooltip, timeoutId } = el._tooltipInstance;
  if (timeoutId) {
    clearTimeout(timeoutId);
    el._tooltipInstance.timeoutId = null;
  }
  tooltip.style.opacity = "0";
};

const createTooltip = (text) => {
  const el = document.createElement("div");
  el.className =
    "fixed z-[9999] px-3 py-1 text-sm text-white bg-from/90 ring-1 ring-white/10 rounded-md whitespace-nowrap pointer-events-none opacity-0 transition-opacity duration-200";
  el.textContent = text;
  document.body.appendChild(el);
  return el;
};

export default {
  mounted(el, binding) {
    const opts =
      typeof binding.value === "string"
        ? { text: binding.value, delay: 50 }
        : { delay: 50, ...binding.value };
    if (!opts.text) return;

    const tooltip = createTooltip(opts.text);

    const onEnter = () => {
      if (el._tooltipInstance?.timeoutId)
        clearTimeout(el._tooltipInstance.timeoutId);
      el._tooltipInstance.timeoutId = window.setTimeout(() => {
        show(el);
      }, opts.delay);
    };
    const onLeave = () => hide(el);

    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);

    el._tooltipInstance = {
      tooltip,
      timeoutId: null,
      cleanup: () => {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
        if (tooltip.parentNode) document.body.removeChild(tooltip);
        if (el._tooltipInstance?.timeoutId)
          clearTimeout(el._tooltipInstance.timeoutId);
      },
    };
  },
  updated(el, binding) {
    if (!el._tooltipInstance) return;
    const opts =
      typeof binding.value === "string"
        ? { text: binding.value }
        : { ...binding.value };
    el._tooltipInstance.tooltip.textContent = opts.text;
  },
  unmounted(el) {
    if (el._tooltipInstance) {
      el._tooltipInstance.cleanup();
      delete el._tooltipInstance;
    }
  },
};

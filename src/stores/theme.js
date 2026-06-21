import { ref } from "vue";

/**
 * Estado reativo de tema/config visual do inventário. Preenchido por
 * `registerTheme` (cores via CSS vars + variáveis textuais/objetos).
 */
export const theme = ref({
  grayscale: false,
  inventory: {
    missions: true,
    blueprint: true,
    slots: { max: 0, default: 0, bank: [], gemstone: [] },
  },
  currency: "$",
  shadow: true,
  items: {},
});

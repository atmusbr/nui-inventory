import { reactive } from "vue";

/** Estado reativo das notificações de item (adicionado/removido). */
const store = reactive({ id: 0, toasts: [] });

/** Lista reativa (no máximo 5 itens visíveis). */
export const itemToasts = store.toasts;

/**
 * Cria uma notificação de item. Mantém no máximo 5 visíveis.
 * @param {{ index: string|number, amount: number, timeout?: number }} options
 */
export const notifyItem = (options) => {
  const { index, amount, timeout } = options;

  const toast = {
    index,
    amount,
    timeout: (timeout ?? 5000) + 50,
    id: store.id++,
  };

  if (store.toasts.length >= 5) store.toasts.shift();
  store.toasts.push(toast);
  setTimeout(() => {
    const i = store.toasts.indexOf(toast);
    if (i > -1) store.toasts.splice(i, 1);
  }, timeout ?? 5000);
};

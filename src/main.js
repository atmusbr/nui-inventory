import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "@router";
import tooltip from "@directives/tooltip";
import isBrowser from "@utils/isBrowser";
import "./style.css";

const pinia = createPinia();
createApp(App)
  .use(pinia)
  .use(router)
  .directive("tooltip", tooltip)
  .mount("#app");

// Ambiente de testes no browser (somente dev, removido na build de produção).
if (import.meta.env.DEV && isBrowser()) {
  Promise.all([import("@mock/browser"), import("@/dev/DevPanel.vue")]).then(
    ([{ startMock }, { default: DevPanel }]) => {
      startMock();
      const root = document.createElement("div");
      document.body.appendChild(root);
      // Compartilha o mesmo pinia/router do app principal.
      createApp(DevPanel)
        .use(pinia)
        .use(router)
        .directive("tooltip", tooltip)
        .mount(root);
    },
  );
}

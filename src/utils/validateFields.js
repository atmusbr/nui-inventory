import { notify } from "@stores/notifications";

/**
 * Valida campos obrigatórios. Dispara um toast de erro listando os campos
 * vazios e retorna `true` quando há pendências (inválido).
 * @param {{ label: string, value: any, textarea?: boolean }[]} fields
 * @returns {boolean}
 */
export default function validateFields(fields) {
  const missing = [];

  fields.forEach((field) => {
    let invalid = false;
    if (field.value) {
      if (typeof field.value === "string") {
        const trimmed = field.value.trim();
        invalid = field.textarea
          ? trimmed === "" || trimmed === "<p></p>"
          : trimmed === "";
      }
    } else {
      invalid = true;
    }
    if (invalid) missing.push(field.label);
  });

  if (missing.length !== 0) {
    notify({
      type: "vermelho",
      title: "Erro",
      text: `Você precisa preencher ${
        missing.length == 1 ? "o campo" : "os campos"
      } <b class="text-white">${missing.join('</b>, <b class="text-white">')}</b>.`,
    });
    return true;
  }

  return false;
}

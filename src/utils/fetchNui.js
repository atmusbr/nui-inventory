import { useInventory } from "@stores/inventory";
import isBrowser from "./isBrowser";

/**
 * Realiza uma chamada NUI. Quando `resource` não é informado, usa o resource
 * atual da store (`inventory` por padrão, podendo mudar conforme o contexto).
 * @param {string} method
 * @param {object} [data]
 * @param {string} [resource]
 * @returns {Promise<any>}
 */
export default async function fetchNui(method, data, resource) {
  // No navegador (dev), devolve dados simulados em vez de chamar o CEF.
  if (import.meta.env.DEV && isBrowser()) {
    const { mockFetch } = await import("@mock/browser");
    return mockFetch(method, data, resource);
  }

  const store = useInventory();
  const resourceName =
    resource ??
    store.resource ??
    (typeof GetParentResourceName === "function"
      ? GetParentResourceName()
      : "nui-fallback");

  const response = await fetch(`https://${resourceName}/${String(method)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data ?? {}),
  });

  if (!response.ok) {
    throw new Error(`HTTP error on ${String(method)}: ${response.status}`);
  }

  return await response.json();
}

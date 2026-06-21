/**
 * `true` quando rodando num navegador comum (fora do CEF do FiveM).
 * No FiveM a CEF expõe `window.invokeNative`; no browser ela não existe.
 * @returns {boolean}
 */
export default function isBrowser() {
  return typeof window !== "undefined" && !("invokeNative" in window);
}

export function pagefindLoaderSource(): string {
  return `
      import { destroy, search } from "${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/pagefind/pagefind.js";
      window.pagefind = { destroy, search };
      document.querySelector("script[data-pagefind-loader]")?.dispatchEvent(new Event("pagefindload"));
    `;
}

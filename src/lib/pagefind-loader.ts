import { withBasePath } from "./base-path";

export function pagefindLoaderSource(): string {
  return `
      import { destroy, search } from "${withBasePath("/pagefind/pagefind.js")}";
      window.pagefind = { destroy, search };
      document.querySelector("script[data-pagefind-loader]")?.dispatchEvent(new Event("pagefindload"));
    `;
}

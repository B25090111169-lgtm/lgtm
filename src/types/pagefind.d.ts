export interface PagefindSearchResult {
  id: string;
  data(): Promise<{
    url: string;
    excerpt: string;
    meta?: Record<string, string>;
  }>;
}

export interface PagefindAPI {
  search(query: string): Promise<{ results: PagefindSearchResult[] }>;
  destroy?(): void;
}

declare global {
  interface Window {
    pagefind?: PagefindAPI;
  }
}

export {};

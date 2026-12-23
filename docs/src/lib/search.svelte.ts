import { untrack } from "svelte";

type Part = { url: string; title: string };
export type Hit = Part & {
  excerpt: string;
  /** The headings of the page that the words are under. */
  parts: Part[];
};
type Result = {
  data: () => Promise<{
    url: string;
    excerpt: string;
    meta: { title: string };
    sub_results: Part[];
  }>;
};

/** What is typed into a search of the site, and the pages Pagefind finds for it. */
export class SiteSearch {
  query = $state("");
  hits = $state.raw<Hit[]>([]);
  status = $state("");
  #request = 0;

  constructor(private most: number) {
    $effect(() => {
      const term = this.query.trim();
      untrack(() => this.#find(term));
    });
  }

  async #find(term: string) {
    const id = ++this.#request;
    if (!term) {
      this.hits = [];
      this.status = "";
      return;
    }

    if (!this.hits.length) this.status = "Searching…";
    try {
      const engine = await import(/* @vite-ignore */ `${location.origin}/pagefind/pagefind.js`);
      const found = await engine.debouncedSearch(term);
      if (id !== this.#request || !found) return;

      const hits = await Promise.all(
        found.results.slice(0, this.most).map(async (result: Result) => {
          const { url, meta, excerpt, sub_results } = await result.data();
          const parts = sub_results.filter((part) => part.url.includes("#")).slice(0, 3);
          return { url, title: meta.title, excerpt, parts };
        }),
      );
      if (id !== this.#request) return;
      this.hits = hits;
      this.status = hits.length ? "" : "No results found.";
    } catch {
      if (id !== this.#request) return;
      this.hits = [];
      this.status = "Search is temporarily unavailable.";
    }
  }
}

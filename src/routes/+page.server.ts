import { byNewest, loadIndex } from "#lib/archive/catalog.ts";

/** How many of the archive's newest resources are built into the page. */
const first = 48;

// The archive's index is some megabytes. The page holds only the start of it, and fetches the rest when it is needed.
export async function load({ fetch }) {
  const resources = await loadIndex(fetch);
  return {
    newest: resources
      .sort(byNewest)
      .slice(0, first)
      .map(({ id, title, thumb }) => ({ id, title, thumb })),
  };
}

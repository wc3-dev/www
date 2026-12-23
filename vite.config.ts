import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import UnoCSS from "@unocss/vite";
import { defineConfig } from "vite";

// Every page is built ahead of time into build/, which the wc3-dev Worker serves as static files.
export default defineConfig({
  // The archive's previews are kept out of the site's files (see scripts/archive.mjs). The dev server may serve
  // them from where they are written, for a VITE_ARCHIVE_THUMBS that points there.
  // The list of lobbies comes from the Worker, which the dev server does not run, so it asks wc3stats itself.
  server: {
    fs: { allow: [".archive"] },
    proxy: {
      "/lobbies/list.json": {
        target: "https://api.wc3stats.com",
        changeOrigin: true,
        rewrite: () => "/gamelist/all",
      },
    },
  },
  plugins: [
    UnoCSS(),
    sveltekit({
      compilerOptions: {
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes("node_modules") ? undefined : true,
      },
      adapter: adapter({ fallback: "404.html" }),
      prerender: {
        // A link to /archive#<id> opens that resource by script, so the page has no element of that id.
        handleMissingId: ({ path, message }) => {
          if (path !== "/archive") throw new Error(message);
        },
      },
    }),
  ],
});

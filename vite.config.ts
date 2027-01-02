import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import UnoCSS from "@unocss/vite";
import { defineConfig } from "vite";

// Every page is built ahead of time into build/, which the wc3-dev Worker serves as static files.
export default defineConfig({
  // The list of lobbies comes from the Worker, which the dev server does not run, so it asks wc3stats itself.
  server: {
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
    }),
  ],
});

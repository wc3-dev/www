import type { ResolvedTheme } from "@sveltepress/vite";
import { bundledThemes, createHighlighter } from "shiki";

const { default: githubDark } = await bundledThemes["github-dark"]();
// Keep GitHub Dark's token assignments and tint them to match the site.
const syntaxColors: Record<string, string> = {
  "#e1e4e8": "#eee8df", // Plain text
  "#6a737d": "#a89b8b", // Comments
  "#f97583": "#e18b76", // Keywords
  "#b392f0": "#e4bd76", // Named symbols
  "#79b8ff": "#8fbaac", // Constants
  "#9ecbff": "#c0c581", // Strings
  "#85e89d": "#a8bf89", // Tags
  "#ffab70": "#db9d72", // Variables
};
const shikiTheme = {
  ...githubDark,
  name: "wc3-github-dark",
  colors: { ...githubDark.colors, "editor.foreground": syntaxColors["#e1e4e8"] },
  tokenColors: githubDark.tokenColors.map(({ settings, ...rule }) => ({
    ...rule,
    settings: {
      ...settings,
      foreground: settings.foreground
        ? (syntaxColors[settings.foreground.toLowerCase()] ?? settings.foreground)
        : undefined,
    },
  })),
};
const shiki = await createHighlighter({
  themes: [shikiTheme],
  langs: ["csharp", "powershell", "shellscript"],
});

// Shiki leaves braces as they are, and Svelte would read them as code. Its background goes too: prose.css sets one.
function highlight(code: string, lang: string) {
  const known = shiki.getLoadedLanguages().includes(lang);
  const html = shiki
    .codeToHtml(code, { lang: known ? lang : "text", theme: shikiTheme.name })
    .replace(/background-color:[^;"]*;?/, "")
    .replaceAll("{", "&#123;")
    .replaceAll("}", "&#125;");
  return `<div class="code">${html}<button class="copy" type="button" data-pagefind-ignore>Copy</button></div>`;
}

type Node = { type: string; depth?: number; value?: string; children?: Node[]; data?: object };

function text(node: Node): string {
  return node.value ?? node.children?.map(text).join("") ?? "";
}

// Gives each h2 and h3 an id and hands the list to the page as fm.anchors, for its table of contents. The ids follow
// GitHub's rules, as the old docs' did, so links into a page keep working.
function anchors() {
  return (tree: Node, file: { data: Record<string, unknown> }) => {
    const found: { id: string; title: string; depth: number }[] = [];
    const used = new Map<string, number>();
    for (const node of tree.children ?? []) {
      if (node.type !== "heading" || (node.depth !== 2 && node.depth !== 3)) continue;
      const title = text(node);
      const slug = title
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s_-]/gu, "")
        .replace(/\s/g, "-");
      const count = used.get(slug) ?? 0;
      used.set(slug, count + 1);
      const id = count ? `${slug}-${count}` : slug;
      node.data = { ...node.data, hProperties: { id } };
      found.push({ id, title, depth: node.depth });
    }
    file.data.anchors = found;
  };
}

export const theme: ResolvedTheme = {
  name: "wc3-dev",
  globalLayout: "",
  pageLayout: "#docs/PageLayout.svelte",
  vitePlugins: (corePlugin) => [corePlugin],
  highlighter: highlight,
  remarkPlugins: [anchors as never],
};

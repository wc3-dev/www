// Puts in what the mockups share: the figures, the action bar and the archive's index.
const $ = (s, from = document) => from.querySelector(s);
const el = (tag, className = "", text = "", props = {}) =>
  Object.assign(document.createElement(tag), { className, textContent: text }, props);
const button = (text, act) => {
  const b =
    typeof act === "string"
      ? el("a", "button", "", { href: act })
      : el("button", "button", "", { type: "button", onclick: act });
  b.append(el("span", "", text));
  return b;
};
const links = {
  moonwell: "https://docs.wc3.dev/moonwell/",
  start: "https://docs.wc3.dev/moonwell/getting-started/",
  editor: "https://github.com/wc3-dev/moonwell-editor",
  docs: "https://docs.wc3.dev",
  archive: "https://wc3.dev/archive",
  github: "https://github.com/wc3-dev",
};
for (const place of document.querySelectorAll("[data-figure]"))
  place.innerHTML = figures[place.dataset.figure];
for (const bar of document.querySelectorAll(".action-bar")) {
  if (!bar.children.length) bar.append(el("p", "", "Not affiliated with Blizzard Entertainment"));
  const peon = el("div", "peon");
  peon.innerHTML = figures.peon;
  bar.prepend(peon);
}
for (const a of document.querySelectorAll("a[data-to]")) a.href = links[a.dataset.to];
document.addEventListener("click", (event) => {
  const a = event.target.closest("a[href^=http]");
  if (a) a.target = "_blank";
});

// The archive's own index: beside the page where it is published, or in the repository when its root is served.
const kinds = ["Model", "Texture", "Icon", "Map", "Other"];
let archive;
const loadArchive = () => {
  const load = (url) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(url))));
  archive ??= load("index.json")
    .catch(() => load("/static/archive/index.json"))
    .then((rows) =>
      rows.map(([id, title, , kind, , size, , , , , , author, tags = []]) => ({
        title,
        author: author || "",
        kind: kinds[kind],
        href: `${links.archive}#${encodeURIComponent(id)}`,
        size: size > 1048576 ? `${(size / 1048576).toFixed(1)} MB` : `${Math.ceil(size / 1024)} KB`,
        key: [title, author || "", ...tags].join("\n").toLowerCase(),
      })),
    );
  return archive;
};
const findAssets = async (text) => {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const rank = (r) =>
    (words.every((w) => r.title.toLowerCase().includes(w)) ? 0 : 2) + (r.author ? 0 : 1);
  return (await loadArchive())
    .filter((r) => words.every((w) => r.key.includes(w)))
    .sort((a, b) => rank(a) - rank(b));
};
const copy = (b, text) =>
  navigator.clipboard.writeText(text).then(
    () => (b.firstChild.textContent = "Copied"),
    () => (b.firstChild.textContent = "Select it to copy"),
  );

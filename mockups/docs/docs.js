// What the ten documentation concepts share. The pages are the real ones, from sample.py.
const $ = (s, from = document) => from.querySelector(s);
const el = (tag, className = "", html = "", props = {}) => Object.assign(document.createElement(tag), { className, innerHTML: html }, props);
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const projects = [["Moonwell", "/moonwell/"], ["Moonwell Editor", "/moonwell-editor/"], ["MirrorImaged", "/mirror-imaged/"]];
let D, order;
const at = () => decodeURIComponent(location.hash.slice(1)).split("::");
const link = (href, inner, cls = "", extra = "") => `<a class="${cls}" href="#${href}" ${extra}>${inner}</a>`;
const short = (text) => text.replace(/,? with Moonwell\.\w+\.$/, ".").replace(/ with Moonwell\.\w+(?= )/, "");
const card = ({ title, href }) => link(href, `<strong>${esc(title)}</strong><span>${esc(short(D.pages[href].about))}</span>`, "card");
const install = '<div class="prose install"><pre><code>dotnet tool install --global Moonwell.Cli\nmoonwell new MyMap\ncd MyMap\nmoonwell run</code></pre></div>';
const red = (href, text) => link(href, `<span>${text}</span>`, "button");

/** Pages and headings that hold all the words. */
function search(text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const has = (s) => words.every((w) => s.toLowerCase().includes(w));
  const hits = [];
  for (const [href, p] of Object.entries(D.pages)) {
    if (has(p.title)) hits.push({ rank: 0, href, title: p.title, more: p.about });
    for (const a of p.anchors) if (has(a.title)) hits.push({ rank: 1, href: `${href}::${a.id}`, title: a.title, more: p.title });
    if (has(p.text)) {
      const i = p.text.toLowerCase().indexOf(words[0]);
      hits.push({ rank: 2, href, title: p.title, more: `…${p.text.slice(Math.max(0, i - 40), i + 90)}…` });
    }
  }
  const seen = new Set();
  return hits.sort((a, b) => a.rank - b.rank).filter((h) => !seen.has(h.href) && seen.add(h.href)).slice(0, 12);
}
const mark = (text, query) => {
  const w = query.trim().split(/\s+/)[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return esc(text).replace(new RegExp(esc(w), "i"), "<mark>$&</mark>");
};
const hitList = (query) => search(query).map((h) => link(h.href, `<b>${mark(h.title, query)}</b><small>${mark(h.more, query)}</small>`, "hit")).join("") || '<p style="margin:12px">Nothing found.</p>';
function finder(label = "Search documentation") {
  const box = el("div", "find", `<input type="search" placeholder="${label}" aria-label="${label}"><div class="hits glass" hidden></div>`);
  const input = $("input", box), hits = $(".hits", box);
  const close = () => { input.value = ""; hits.hidden = true; };
  input.oninput = () => { hits.hidden = !input.value.trim(); if (!hits.hidden) hits.innerHTML = hitList(input.value); };
  box.onkeydown = (e) => {
    if (e.key === "Escape") close();
    const all = [input, ...box.querySelectorAll(".hit")], i = all.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); all[(i + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length].focus(); }
    if (e.key === "Enter" && document.activeElement === input) $(".hit", box)?.click();
  };
  hits.onclick = (e) => e.target.closest("a") && close();
  return box;
}

function side(here) {
  const s = el("nav", "side", "", { ariaLabel: "Documentation contents" });
  const mine = here.startsWith("/moonwell/") ? D.groups : [];
  const cur = (href) => (href === here ? 'aria-current="page"' : "");
  s.innerHTML = `<button class="menu">Browse documentation</button>${link(projects.find(([, h]) => here.startsWith(h))?.[1] ?? "/projects/", "Overview", "", cur(projects.find(([, h]) => here === h)?.[1] ?? "/projects/"))}${mine.map((g) => `<h2>${g.title}</h2>${g.pages.map((p) => link(p.href, esc(p.title), "", cur(p.href))).join("")}`).join("")}<p></p>${link("/projects/", "All projects")}`;
  $(".menu", s).onclick = () => s.classList.toggle("open");
  requestAnimationFrame(() => $("[aria-current]", s)?.scrollIntoView({ block: "nearest" }));
  return s;
}
function outline(here) {
  const o = el("nav", "out", "", { ariaLabel: "On this page" });
  const list = D.pages[here].anchors;
  if (list.length) o.innerHTML = `<h2>On this page</h2>${list.map((a) => link(`${here}::${a.id}`, esc(a.title), a.deep ? "deep" : "", `data-id="${a.id}"`)).join("")}`;
  return o;
}
function ends(here) {
  const i = order.findIndex((p) => p.href === here);
  if (i < 0) return "";
  const go = (p, text) => (p ? link(p.href, `<small>${text}</small><strong>${esc(p.title)}</strong>`, "card") : "<span></span>");
  return `<div class="ends">${go(order[i - 1], "Previous")}${go(order[i + 1], "Next")}</div>`;
}
/** The page itself: its heading, what it is about, its text and the pages before and after it. */
function article(here, { about = true, pager = true } = {}) {
  const p = D.pages[here];
  const a = el("article", "prose", `<h1>${esc(p.title)}</h1>${about ? `<p class="about">${esc(short(p.about))}</p>` : ""}<div class="text">${p.html}</div>${pager ? ends(here) : ""}`);
  for (const pre of a.querySelectorAll("pre")) {
    const box = el("div", "code");
    pre.replaceWith(box);
    const copy = el("button", "copy", "Copy", { type: "button" });
    copy.onclick = async () => { await navigator.clipboard?.writeText(pre.innerText).catch(() => {}); copy.textContent = "Copied"; setTimeout(() => { copy.textContent = "Copy"; }, 1500); };
    box.append(pre, copy);
  }
  return a;
}
const three = (view, here) => {
  const s = el("div", "shell"), m = el("main", "main");
  m.append(article(here));
  s.append(side(here), m, outline(here));
  view.append(s);
};

function docs({ home, page = three, find = true }) {
  document.body.insertAdjacentHTML("afterbegin", '<header class="top"><a href="https://wc3.dev"><img src="../archive/fonts/wc3-dev-text.svg" alt="WC3.DEV"></a><nav aria-label="Projects"></nav></header><div id="view"></div>');
  if (find) $(".top").append(finder());
  let last;
  const show = () => {
    let [here, id] = at();
    if (!D.pages[here]) here = "/moonwell/";
    $(".top nav").innerHTML = projects.map(([t, h]) => link(h, t, "", here.startsWith(h) ? 'aria-current="true"' : "")).join("") + '<a href="https://wc3.dev/archive">Asset Archive</a><a href="https://wc3.dev/lobbies">Live Lobbies</a>';
    if (here !== last) {
      const view = $("#view");
      view.replaceChildren();
      (here === "/moonwell/" && home ? home : page)(view, here);
      last = here;
      if (!id) scrollTo(0, 0);
    }
    if (id) document.getElementById(id)?.scrollIntoView();
    spy();
  };
  const spy = () => {
    let now;
    for (const h of document.querySelectorAll(".prose h2[id], .prose h3[id]")) if (h.getBoundingClientRect().top < 140) now = h.id;
    for (const a of document.querySelectorAll("[data-id]")) a.classList.toggle("now", a.dataset.id === now);
  };
  // Links in the pages point at the site's own paths.
  document.addEventListener("click", (e) => {
    const href = e.target.closest?.(".text a, .chips a")?.getAttribute("href");
    if (!href || !/^[/#]/.test(href) || /^#\//.test(href)) return;
    e.preventDefault();
    location.hash = href[0] === "#" ? `${at()[0]}::${href.slice(1)}` : href.replace("#", "::");
  });
  addEventListener("scroll", spy, { passive: true, capture: true });
  addEventListener("hashchange", show);
  fetch("pages.json").then((r) => r.json()).then((data) => {
    D = data;
    order = D.groups.flatMap((g) => g.pages);
    for (const p of Object.values(D.pages)) {
      const d = el("div", "", p.html);
      p.anchors = [...d.querySelectorAll("h2[id],h3[id]")].map((h) => ({ id: h.id, title: h.textContent, deep: h.tagName === "H3" }));
      p.text = d.textContent.replace(/\s+/g, " ");
    }
    show();
    document.body.dataset.ready = "";
  });
}

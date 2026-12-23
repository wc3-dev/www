// What the ten archive concepts share. The index is the real one, and so are the magnet links.
const $ = (s, from = document) => from.querySelector(s);
const el = (tag, className = "", text = "", props = {}) =>
  Object.assign(document.createElement(tag), { className, textContent: text }, props);
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const n = (number) => number.toLocaleString("en");
const kinds = ["Model", "Texture", "Icon", "Map", "Other"];
const sized = (b) =>
  b < 1048576
    ? `${Math.max(1, Math.round(b / 1024))} KB`
    : b < 1073741824
      ? `${(b / 1048576).toFixed(1)} MB`
      : `${(b / 1073741824).toFixed(1)} GB`;
const day = (d, o = { year: "numeric", month: "short", day: "numeric" }) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en", { timeZone: "UTC", ...o });
const red = (text, props = "") =>
  `<button type="button" class="button" ${props}><span>${text}</span></button>`;

document.body.insertAdjacentHTML(
  "afterbegin",
  `<header class="bar"><a href="https://wc3.dev"><img src="fonts/wc3-dev-text.svg" alt="WC3.DEV"></a><nav aria-label="Site"><a href="https://wc3.dev/lobbies">Lobbies</a><a href="#" aria-current="page">Archive</a><a href="https://docs.wc3.dev">Docs</a></nav></header>`,
);

// The torrent, from src/lib/archive/summary.json. One link may pick many files (BEP 53's so).
const torrent =
  "magnet:?xt=urn:btih:2de7b64a8b5f7a163eb05d35abef21549d8a0549&dn=wc3-archive" +
  [
    "udp://tracker.opentrackr.org:1337/announce",
    "udp://open.stealth.si:80/announce",
    "udp://tracker.torrent.eu.org:451/announce",
    "udp://exodus.desync.com:6969/announce",
    "udp://open.demonii.com:1337/announce",
  ]
    .map((t) => `&tr=${encodeURIComponent(t)}`)
    .join("");
const magnet = (...picked) =>
  `${torrent}&so=${picked.map((r) => (r.count > 1 ? `${r.first}-${r.first + r.count - 1}` : r.first)).join(",")}`;

const get = (url) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(url))));
const load = get("index.json")
  .catch(() => get("/static/archive/index.json"))
  .then((rows) =>
    rows
      .map(([id, title, , kind, added, size, first, count, w, h, , author, tags = []]) => ({
        id,
        title,
        kind: kinds[kind],
        added,
        size,
        first,
        count,
        w,
        h,
        author: author || "",
        tags,
        key: [title, author || "", ...tags].join("\n").toLowerCase(),
      }))
      .sort((a, b) => (a.added < b.added ? 1 : a.added > b.added ? -1 : 0)),
  );
const find = (list, text = "", kind = "All") => {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter(
    (r) => (kind === "All" || r.kind === kind) && words.every((w) => r.key.includes(w)),
  );
};

// Previews are fetched shortly before they come into view, and given up if they are scrolled past first.
const thumb = window.thumb ?? (async (id) => `https://assets.wc3.dev/archive/thumbs/${id}.webp`);
const near = new IntersectionObserver(
  (seen) => {
    for (const { target: img, isIntersecting } of seen) {
      if (img.classList.contains("in")) near.unobserve(img);
      else if (isIntersecting) {
        img.wanted = true;
        thumb(img.id_).then(
          (src) => {
            if (img.wanted) img.src = src;
          },
          () => img.onerror(),
        );
      } else {
        img.wanted = false;
        img.removeAttribute("src");
      }
    }
  },
  { rootMargin: "350px" },
);
function picture(r) {
  const img = el("img", "", "", {
    alt: "",
    decoding: "async",
    width: r.w || 200,
    height: r.h || 200,
  });
  img.id_ = r.id;
  img.onload = () => img.classList.add("in");
  img.onerror = () => {
    const p = img.closest(".pic");
    if (p) p.classList.add("none");
    img.remove();
  };
  if (r.w) near.observe(img);
  else queueMicrotask(() => img.onerror());
  return img;
}
const pic = (r) => {
  const p = el("span", "pic");
  p.append(picture(r));
  return p;
};
/** A preview to press. With "over" the name shows on the picture, else it stands below with the author. */
function tile(r, act = open, over = false) {
  const b = el("button", over ? "tile over" : "tile", "", {
    type: "button",
    onclick: () => act(r, b),
  });
  b.append(pic(r), el("b", "", r.title));
  if (!over) b.append(el("small", "", r.author || `${r.kind}, ${sized(r.size)}`));
  return b;
}
/** Puts a list into an element a batch at a time, as its end comes near. */
function flow(into, list, make, batch = 60, root = null) {
  into.stop?.();
  into.replaceChildren();
  const end = into.nextElementSibling?.classList.contains("end")
    ? into.nextElementSibling
    : el("p", "end");
  into.after(end);
  let at = 0;
  const more = () => {
    into.append(...list.slice(at, at + batch).map(make));
    at += batch;
    end.textContent =
      at < list.length
        ? "Loading more"
        : list.length
          ? `That is all ${n(list.length)}.`
          : "Nothing matches. Try a shorter word.";
    watch.unobserve(end);
    if (at < list.length) watch.observe(end);
  };
  const watch = new IntersectionObserver((s) => s.some((e) => e.isIntersecting) && more(), {
    root,
    rootMargin: "700px",
  });
  into.stop = () => watch.disconnect();
  more();
}
/** What is known of an asset, with its download. */
function about(r, tag) {
  const box = el("div", "about");
  if (r.w) {
    const img = picture(r);
    img.className = "big";
    img.alt = `Preview of ${r.title}`;
    box.append(img);
  }
  box.insertAdjacentHTML(
    "beforeend",
    `<h2>${esc(r.title)}</h2><dl>${r.author ? `<dt>Author</dt><dd>${esc(r.author)}</dd>` : ""}<dt>Type</dt><dd>${r.kind}</dd><dt>Size</dt><dd>${sized(r.size)} in ${r.count} ${r.count === 1 ? "file" : "files"}</dd><dt>Added</dt><dd>${day(r.added)}</dd></dl><a class="button" href="${esc(magnet(r))}"><span>Download</span></a><p class="how">Opens in your torrent app, such as qBittorrent, with only this asset picked.</p><div class="chips"></div>`,
  );
  for (const t of r.tags.slice(0, 10))
    $(".chips", box).append(el("button", "chip", t, { type: "button", onclick: () => tag?.(t) }));
  return box;
}
let drawer;
function open(r) {
  if (!drawer) {
    drawer = el("dialog", "glass");
    drawer.setAttribute("aria-label", "Asset");
    drawer.onclick = (e) => e.target === drawer && e.offsetX < 0 && drawer.close();
    document.body.append(drawer);
  }
  const close = el("button", "chip close", "Close", {
    type: "button",
    onclick: () => drawer.close(),
  });
  drawer.replaceChildren(
    close,
    about(r, (t) => {
      drawer.close();
      const q = $("#q");
      if (q) {
        q.value = t;
        q.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }),
  );
  if (!drawer.open) drawer.showModal();
}
/** The search field and the types. Calls back with what is looked for. */
function tools(into, change, { types = true, placeholder = "Search by name, author or tag" } = {}) {
  const state = { text: "", kind: "All" };
  const q = el("input", "", "", {
    type: "search",
    id: "q",
    placeholder,
    ariaLabel: "Search the archive",
    autocomplete: "off",
  });
  q.oninput = () => {
    state.text = q.value;
    change(state);
  };
  into.append(q);
  if (types) {
    const g = el("div", "types", "", { role: "group", ariaLabel: "Type" });
    for (const [name, kind] of [
      ["All", "All"],
      ["Models", "Model"],
      ["Textures", "Texture"],
      ["Icons", "Icon"],
    ]) {
      const b = el("button", "", name, { type: "button", ariaPressed: String(kind === "All") });
      b.onclick = () => {
        for (const o of g.children) o.ariaPressed = String(o === b);
        state.kind = kind;
        change(state);
      };
      g.append(b);
    }
    into.append(g);
  }
  return state;
}
const count = (list) => `${n(list.length)} ${list.length === 1 ? "asset" : "assets"}`;

// What the ten lobbies concepts share: the list, its filters, and a lobby's details. The reading of the list is src/lib/lobbies/lobbies.ts's.
const $ = (s, from = document) => from.querySelector(s);
const el = (tag, className = "", text = "", props = {}) =>
  Object.assign(document.createElement(tag), { className, textContent: text }, props);
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const regions = { usw: "Americas", eu: "Europe", kr: "Asia" };
const plural = (n, one, many = `${one}s`) => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;
const lobbies = (n) => plural(n, "lobby", "lobbies");
const plain = (text) => text.replace(/\|c[0-9a-f]{8}|\|r/gi, "").trim();
function split(file) {
  const name = plain(file)
    .replace(/\.w3[xmn]$/i, "")
    .replace(/~\d+$/, "")
    .replace(/[ _](w3p|prot|protected)$/i, "")
    .replace(/^\(\d+\)\s*/, "")
    .replace(/(?<![a-z\d])(\d+)_(?=\d)/gi, "$1.")
    .replace(/[_\s]+/g, " ")
    .trim();
  const at = name.search(/(?:\b(?:beta|alpha|fix|ver|version) ?)?(?:v\.? ?\d|\d+\.\d)/i);
  return at <= 0
    ? { title: name, version: "" }
    : { title: name.slice(0, at).replace(/[\s\-([]+$/, ""), version: name.slice(at) };
}
const room = (l) => Math.max(0, l.numSlots - l.numPlayers);
const near = (l) =>
  room(l) > 0 && l.numPlayers > 1 && (room(l) <= 2 || l.numPlayers / l.numSlots >= 0.75);
let now = Date.now();
const age = (l) => {
  const m = Math.max(0, Math.floor((now - l.created) / 60000));
  return m < 1
    ? "now"
    : m < 60
      ? `${m} min`
      : m < 2880
        ? `${Math.floor(m / 60)} h`
        : `${Math.floor(m / 1440)} d`;
};

const mark = (title) => {
  const words = title
    .replace(/[^\p{L}\p{N} ]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  const m = el(
    "span",
    "mark",
    (words.length > 1 ? words[0][0] + words[1][0] : title.slice(0, 2)).toUpperCase(),
  );
  m.style.setProperty(
    "--hue",
    ([...title].reduce((a, c) => (a * 31 + c.codePointAt(0)) % 9973, 7) % 50) - 14,
  );
  m.ariaHidden = "true";
  return m;
};
const fill = (l) => {
  const f = el("span", `fill${room(l) ? (near(l) ? " near" : "") : " full"}`);
  f.style.setProperty("--p", (100 * l.numPlayers) / l.numSlots);
  f.append(el("i"), `${l.numPlayers}/${l.numSlots}`);
  return f;
};
const seats = (l) => {
  const s = el("span", `seats${near(l) ? " near" : ""}`, "", {
    ariaLabel: `${l.numPlayers} of ${l.numSlots} players`,
    role: "img",
  });
  for (let i = 0; i < l.numSlots; i++) s.append(el("i", i < l.numPlayers ? "on" : ""));
  return s;
};
/** A lobby on a line. "under" is what the second line says. */
function row(l, under = `${l.title}, ${regions[l.region] ?? l.region}`, act = open) {
  const b = el("button", "row", "", { type: "button", onclick: () => act(l) });
  const t = el("span");
  t.append(el("b", "", l.name), el("small", "", under));
  b.append(t, fill(l), el("time", "", age(l)));
  b.lobby = l;
  return b;
}
function group(list) {
  const maps = new Map();
  for (const l of list) {
    const g = maps.get(l.map_) ?? { key: l.map_, title: l.title, list: [], players: 0 };
    g.list.push(l);
    g.players += l.numPlayers;
    maps.set(l.map_, g);
  }
  return [...maps.values()].sort((a, b) => b.list.length - a.list.length || b.players - a.players);
}
function teams(slots) {
  const players = slots.filter((s) => !s.isObserver),
    watching = slots.filter((s) => s.isObserver);
  const numbers = [...new Set(players.map((s) => s.team))].sort((a, b) => a - b);
  const all =
    numbers.length === players.length
      ? [{ name: "Players", slots: players }]
      : numbers.map((n) => {
          const m = players.filter((s) => s.team === n);
          return { name: m[0].teamName ?? `Team ${n + 1}`, slots: m };
        });
  return watching.length ? [...all, { name: "Observers", slots: watching }] : all;
}
/** All that is known of a lobby. */
function about(l) {
  const box = el("div", "about");
  const top = el("div", "top");
  top.append(mark(l.title), el("h2", "", l.name));
  box.append(top);
  box.insertAdjacentHTML(
    "beforeend",
    `<dl><dt>Map</dt><dd>${esc(l.title)} <span class="soft">${esc(l.version)}</span></dd><dt>Host</dt><dd>${esc(l.host.name)}</dd><dt>Region</dt><dd>${regions[l.region] ?? l.region}</dd><dt>Open for</dt><dd>${age(l)}</dd><dt>Players</dt><dd>${l.numPlayers} of ${l.numSlots}${room(l) ? `, room for ${room(l)}` : ", full"}</dd></dl>`,
  );
  box.append(seats(l));
  const who = el("div");
  for (const t of l.slots.length ? teams(l.slots) : []) {
    const free = t.slots.filter((s) => s.status === "open").length;
    who.insertAdjacentHTML(
      "beforeend",
      `<h3>${esc(t.name)}</h3><ul>${t.slots
        .filter((s) => s.status === "occupied")
        .map(
          (s) =>
            `<li><i style="--c:${esc(s.colorHex)}"></i>${esc(s.player?.name ?? (s.isComputer ? "Computer" : "Taken"))}</li>`,
        )
        .join("")}${free ? `<li class="soft">${free} open</li>` : ""}</ul>`,
    );
  }
  if (!l.slots.length) who.append(el("p", "how", "Who is in this lobby is not known yet."));
  box.append(who);
  const copy = el("button", "button", "", { type: "button", style: "margin-top:18px" });
  copy.append(el("span", "", "Copy Game Name"));
  copy.onclick = async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(l.name);
    } catch {
      ok = false;
    }
    $("span", copy).textContent = ok ? "Copied" : "Copying Failed";
    setTimeout(() => {
      $("span", copy).textContent = "Copy Game Name";
    }, 1600);
  };
  box.append(copy, el("p", "how", "Search for it under Custom Games in Warcraft III to join."));
  const same = all.filter((o) => o.map_ === l.map_).length;
  if (same > 1 && state.map !== l.map_)
    box.append(
      el("button", "chip", `Show all ${same} lobbies of ${l.title}`, {
        type: "button",
        onclick: () => {
          drawer?.close();
          choose(l.map_);
        },
      }),
    );
  return box;
}
let drawer;
function open(l) {
  if (!drawer) {
    drawer = el("dialog", "glass");
    drawer.setAttribute("aria-label", "Lobby");
    drawer.onclick = (e) => e.target === drawer && e.offsetX < 0 && drawer.close();
    document.body.append(drawer);
  }
  drawer.replaceChildren(
    el("button", "chip close", "Close", { type: "button", onclick: () => drawer.close() }),
    about(l),
  );
  if (!drawer.open) drawer.showModal();
}

const state = { text: "", region: "All", room: false, map: undefined, sort: "newest" };
let all = [],
  draw = () => {},
  q;
const choose = (map) => {
  state.map = map;
  draw();
};
const reset = () => {
  Object.assign(state, { text: "", region: "All", room: false, map: undefined });
  q.value = "";
  draw();
};
/**
 * Puts up the page and calls "view" with what is found whenever that changes. "matching" leaves the chosen map out of
 * account, so that it holds the maps to choose from.
 */
function page(
  view,
  {
    title = "Live Lobbies",
    sub = 'The custom games waiting for players on Battle.net, from <a href="https://wc3stats.com/gamelist">wc3stats.com</a>.',
    placeholder = "Search by game, map or host",
  } = {},
) {
  document.body.insertAdjacentHTML(
    "afterbegin",
    `<header class="bar"><a href="https://wc3.dev"><img src="../archive/fonts/wc3-dev-text.svg" alt="WC3.DEV"></a><nav aria-label="Site"><a href="https://wc3.dev/archive">Archive</a><a href="#" aria-current="page">Lobbies</a><a href="https://docs.wc3.dev">Docs</a></nav></header><main class="page"><div class="head"><div><h1>${title}</h1><p>${sub}</p></div></div><div class="filters glass"><div class="types" role="group" aria-label="Region"></div><button type="button" class="chip toggle">Has room</button><div class="right"><button type="button" class="chip chosen" hidden></button><select aria-label="Sort"><option value="newest">Newest</option><option value="players">Most players</option><option value="needed">Fewest needed</option></select></div></div><div class="status"><p role="status"></p><p>Last seen on Battle.net less than a minute ago</p></div><div id="view"></div></main>`,
  );
  q = el("input", "", "", {
    type: "search",
    id: "q",
    placeholder,
    ariaLabel: "Search lobbies",
    autocomplete: "off",
  });
  $(".head").append(q);
  q.oninput = () => {
    state.text = q.value;
    draw();
  };
  $("select").onchange = (e) => {
    state.sort = e.target.value;
    draw();
  };
  $(".toggle").onclick = () => {
    state.room = !state.room;
    draw();
  };
  $(".chosen").onclick = () => choose(undefined);
  draw = () => {
    const words = state.text.toLowerCase().split(/\s+/).filter(Boolean);
    const matching = all.filter(
      (l) =>
        (state.region === "All" || l.region === state.region) &&
        (!state.room || room(l)) &&
        words.every((w) => l.key.includes(w)),
    );
    const by = {
      newest: () => 0,
      players: (a, b) => b.numPlayers - a.numPlayers,
      needed: (a, b) => (room(a) || 1e9) - (room(b) || 1e9),
    }[state.sort];
    const found = matching
      .filter((l) => !state.map || l.map_ === state.map)
      .sort((a, b) => by(a, b) || b.created - a.created);
    $(".types").replaceChildren(
      ...["All", ...Object.keys(regions)].map((r) => {
        const b = el("button", "", regions[r] ?? r, {
          type: "button",
          ariaPressed: String(state.region === r),
          onclick: () => {
            state.region = r;
            draw();
          },
        });
        b.append(el("small", "", all.filter((l) => r === "All" || l.region === r).length));
        return b;
      }),
    );
    $(".toggle").ariaPressed = String(state.room);
    $(".chosen").hidden = !state.map;
    if (state.map)
      $(".chosen").textContent = `${all.find((l) => l.map_ === state.map)?.title ?? state.map} ×`;
    $(".status p").textContent = lobbies(found.length);
    if (found.length) return view({ found, matching, all }, $("#view"));
    const none = el("p", "none", "No lobby matches. ");
    none.append(el("button", "chip", "Show all", { type: "button", onclick: reset }));
    $("#view").replaceChildren(none);
  };
  fetch("list.json")
    .then((r) => r.json())
    .then(
      ({ body }) => {
        now = Math.max(...body.map((l) => Date.parse(l.lastObservedAt)));
        all = body.map((l) => {
          const { title, version } = split(l.map.path.split(/[/\\]/).at(-1));
          const name = plain(l.name);
          return {
            ...l,
            name,
            title,
            version,
            map_: title.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""),
            created: Date.parse(l.createdAt),
            key: `${name} ${l.host.name} ${title} ${version} ${l.map.name}`.toLowerCase(),
          };
        });
        draw();
      },
      () => {
        $(".status p").textContent = "The list of lobbies did not load.";
      },
    );
}

// What the three concepts share: the homepage's menu, the sample lobbies, and the docs, archive and lobbies pages.
// Each concept's own HTML sets `concept` first, and its CSS does the rest.
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const red = (text, to, current) =>
  `<a class="button" ${/^http/.test(to) ? `href="${to}"` : `href="#${to}"`}${current ? ' aria-current="page"' : ""}><span>${text}</span></a>`;
const doc = (path) => `https://docs.wc3.dev/${path}/`;
const count = (n) => n.toLocaleString("en");

// Sample lobbies, in the shape of src/lib/lobbies/lobbies.ts. Players only where wc3stats has read the slots.
const lobbies = [
  [
    "Pros only -hgx3",
    "Legion TD",
    "11.5",
    "Europe",
    "Hollin",
    7,
    8,
    2,
    ["Hollin", "Marrow", "Tilde", "Oskar_K", "Bramble", "Quill", "Vantaa"],
  ],
  [
    "noobs welcome",
    "Uther Party",
    "2.1",
    "Europe",
    "Pella",
    5,
    12,
    4,
    ["Pella", "Juno", "Dregs", "Sable", "Wren"],
  ],
  ["x3 fast start", "Hero Line Wars", "4.0", "Americas", "Corvin", 9, 10, 5],
  ["LTD chill", "Legion TD", "11.5", "Americas", "Maple", 4, 8, 6],
  [
    "CF 5v5 -ap",
    "Castle Fight",
    "1.31",
    "Europe",
    "Rook",
    6,
    10,
    8,
    ["Rook", "Ansel", "Fennec", "Tarn", "Ilse", "Bo"],
  ],
  ["party games!!", "Uther Party", "2.1", "Americas", "Zinnia", 3, 12, 9],
  ["Legion mega", "Legion TD", "11.4", "Asia", "Haru", 8, 8, 11],
  ["footies go", "Footmen Frenzy", "5.4", "Europe", "Lund", 2, 12, 13],
  ["Island def. need 2", "Island Defense", "3.0", "Americas", "Ferro", 9, 11, 17],
].map(([name, map, version, region, host, players, slots, age, roster]) => ({
  name,
  map,
  version,
  region,
  host,
  players,
  slots,
  age,
  roster,
}));
const byMap = (list) => {
  const maps = new Map();
  for (const l of list) {
    const m = maps.get(l.map) ?? { map: l.map, lobbies: 0, players: 0, slots: 0 };
    m.lobbies++;
    m.players += l.players;
    m.slots += l.slots;
    maps.set(l.map, m);
  }
  return [...maps.values()].sort((a, b) => b.lobbies - a.lobbies || b.players - a.players);
};
const seats = (l) =>
  `<span class="seats" aria-hidden="true">${Array.from({ length: l.slots }, (_, i) => `<i${i < l.players ? ' class="in"' : ""}></i>`).join("")}</span>`;
const rosterOf = (l) =>
  l.roster
    ? `<ul class="roster">${l.roster.map((n) => `<li>${esc(n)}</li>`).join("")}${l.slots > l.players ? `<li class="free">${l.slots - l.players} open</li>` : ""}</ul>`
    : `<p class="soft">wc3stats has not read who is in this lobby.</p>`;

// The menu in the middle: direction 2, without the archive, which has its own dialog.
const menus = {
  "modding tools": [
    ["Moonwell", "moonwell"],
    ["Moonwell Editor", "moonwell editor"],
    0,
    ["Documentation", "documentation"],
    0,
    ["GitHub", links.github],
  ],
  moonwell: [
    ["Make Your First Map", "#docs"],
    ["Install", "install"],
    ["Guides", "guides"],
    ["Source Code", "https://github.com/wc3-dev/moonwell"],
  ],
  install: [
    ["Copy Install Command", "copy"],
    ["Requirements", "#docs"],
  ],
  guides: [
    ["Objects", doc("moonwell/objects")],
    ["Components", doc("moonwell/components-and-reactions")],
    ["Abilities & Buffs", doc("moonwell/abilities-buffs-and-timers")],
    ["Multiplayer", doc("moonwell/multiplayer")],
  ],
  "moonwell editor": [
    ["Source Code", links.editor],
    ["Documentation", doc("moonwell-editor")],
  ],
  documentation: [
    ["Moonwell", "#docs"],
    ["Moonwell Editor", doc("moonwell-editor")],
    ["MirrorImaged", doc("mirror-imaged")],
  ],
};
const trail = ["modding tools"];
function drawMenu(focus) {
  const name = trail.at(-1);
  const list = $("#menu .list");
  $("#menu .sub").textContent = name;
  list.replaceChildren(
    ...menus[name].map((item) => {
      if (!item) return el("div", "gap");
      const [text, to] = item;
      if (to === "copy") {
        const b = button(text, () => copy(b, "dotnet tool install --global Moonwell.Cli"));
        return b;
      }
      if (!menus[to]) return button(text, to);
      return button(text, () => {
        trail.push(to);
        drawMenu(true);
      });
    }),
  );
  if (trail.length > 1) {
    const back = button("Back", goBack);
    back.classList.add("back");
    list.append(back);
  }
  if (focus) $(".button", list).focus({ focusVisible: false });
}
function goBack() {
  if (trail.length < 2) return;
  trail.pop();
  drawMenu(true);
}
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#home").hidden) goBack();
});

const figure = (who) => `<div class="figure ${who}" aria-hidden="true">${figures[who]}</div>`;
const home = `
<main id="home">
  <section class="frame titled side" id="left"><h2 class="plate">Lobbies</h2>${concept.left()}</section>
  <div class="menu" id="menu">${figure("footman")}${figure("grunt")}<section class="frame titled subtitled"><h1 class="plate"><img src="../ten/ui/wc3-dev-text.svg" alt="WC3.DEV"></h1><p class="sub"></p><nav class="list" aria-label="Main menu"></nav></section></div>
  <section class="frame titled side" id="right"><h2 class="plate">Archive</h2>${concept.right()}</section>
</main>`;

// The docs' own navigation, as in docs/src/lib/nav.ts.
const sections = [
  [
    "Guides",
    [
      ["Getting Started", 1],
      ["Project & World Editor", "project-and-editor"],
      ["Objects", "objects"],
      ["Actors & Components", "components-and-reactions"],
      ["Abilities, Buffs & Timers", "abilities-buffs-and-timers"],
      ["Multiplayer", "multiplayer"],
    ],
  ],
  [
    "Core packages",
    [
      ["Damage & Healing", "damage"],
      ["Interactions & Finding", "interactions"],
      ["Areas", "areas"],
      ["Maths", "maths"],
    ],
  ],
  [
    "Packages in development",
    [
      ["Frames", "frames"],
      ["UI kit", "ui-kit"],
      ["Input", "input"],
      ["Camera", "camera"],
      ["Spell templates", "spell-templates"],
      ["Stats", "stats"],
      ["Missiles & Physics", "physics"],
      ["Terrain", "terrain"],
      ["Pathing", "pathing"],
      ["Procedural Maps", "procedural-maps"],
      ["AI", "ai"],
      ["Data Files & JSON", "data-files"],
      ["Melee Maps", "melee"],
      ["Simulated Tests", "simulation"],
      ["Code at Build Time", "build-time"],
    ],
  ],
  [
    "Reference",
    [
      ["C# in the Game", "csharp-in-the-game"],
      ["CLI & Build", "reference/cli-and-build"],
      ["Runtime API", "reference/runtime-api"],
      ["Objects & Natives API", "reference/objects-and-natives"],
      ["Diagnostics & Errors", "reference/diagnostics"],
    ],
  ],
];
const group = (title, pages) =>
  `<div><h2>${title}</h2>${pages.map(([name, to]) => `<a ${to === 1 ? 'href="#docs" aria-current="page"' : `href="${doc(`moonwell/${to}`)}"`}>${esc(name)}</a>`).join("")}</div>`;
const code = (text) =>
  `<div class="code"><pre><code>${esc(text)}</code></pre><button type="button" class="copy">Copy</button></div>`;
const pages = {
  docs: `
<aside class="nav">${sections.map(([title, pages]) => group(title, pages)).join("")}</aside>
<article>
  <h1>Getting Started</h1>
  <p class="lead">Install Moonwell, create a map with the command line, and try the Champion template.</p>
  <h2 id="need">Prerequisites</h2>
  <ul><li>Windows and the <a href="https://dotnet.microsoft.com/download/dotnet/10.0">.NET 10 SDK</a>.</li><li>Warcraft III: Reforged on the current 3.0 patch.</li><li>A C# editor and, for editing the terrain or placing objects, World Editor.</li></ul>
  <h2 id="install">Installation</h2>
  ${code("dotnet tool install --global Moonwell.Cli\nmoonwell --version")}
  <h2 id="create">Create and run the template</h2>
  ${code("moonwell new MyMap\ncd MyMap\nmoonwell run")}
  <p><code>moonwell run</code> builds the map and launches the game with it. The first build downloads the Moonwell packages, so it takes longer than later ones.</p>
  <h2 id="options">Options for a new map</h2>
  <div class="scroll"><table><thead><tr><th>Option</th><th>What it does</th></tr></thead><tbody><tr><td><code>--packages AI,Kit</code></td><td>Turns on the named packages.</td></tr><tr><td><code>--size 128 128</code></td><td>Sets the ground’s size in tiles.</td></tr><tr><td><code>--melee</code></td><td>Makes a melee map with four starts.</td></tr></tbody></table></div>
  <p class="next">${red("Next: Project & World Editor".replace("&", "&amp;"), doc("moonwell/project-and-editor"))}</p>
</article>
<nav class="toc" aria-label="On this page"><h2>On this page</h2><a data-jump="need">Prerequisites</a><a data-jump="install">Installation</a><a data-jump="create">Create and run the template</a><a data-jump="options">Options for a new map</a></nav>`,
  archive: `
<div class="head"><div><h1>Asset Archive</h1><p>21,089 models, textures and icons for your map. Each one downloads on its own.</p></div><input id="q" type="search" value="naga" placeholder="Name, author or tag" aria-label="Search the archive" autocomplete="off"></div>
<div class="filters" id="kinds" role="group" aria-label="Type"></div>
<div class="body"><div><p class="soft" id="found" role="status">Opening the archive…</p><div class="results" id="assets"></div></div>${concept.detail ? '<aside class="detail" id="asset"></aside>' : ""}</div>`,
  lobbies: `
<div class="head"><div><h1>Live Lobbies</h1><p>The custom games waiting for players on Battle.net, from <a href="https://wc3stats.com/gamelist">wc3stats.com</a>.</p></div><input id="lq" type="search" placeholder="Game, map or host" aria-label="Search lobbies" autocomplete="off"></div>
<div class="tools"><div class="filters" id="regions" role="group" aria-label="Region"></div><label><input type="checkbox" id="room"> Has room</label><label>Sort <select id="sort"><option value="newest">Newest</option><option value="players">Most players</option><option value="needed">Fewest needed</option></select></label></div>
<div class="maps" id="maps"></div>
<div class="body"><div><p class="soft" id="open" role="status"></p><div class="results" id="games"></div></div>${concept.cards ? "" : '<aside class="detail" id="game"></aside>'}</div>
<p class="soft note">Sample lobbies. The real ones are at <a href="https://wc3.dev/lobbies">wc3.dev/lobbies</a>.</p>`,
};
const tabs = [
  ["Docs", "docs"],
  ["Lobbies", "lobbies"],
  ["Archive", "archive"],
];
document.body.innerHTML = `${home}
<div id="site" hidden>
  <header class="top"><a class="brand" href="#home"><img src="../ten/ui/wc3-dev-text.svg" width="122" height="38" alt="WC3.DEV home"></a><nav aria-label="Site"></nav></header>
  ${Object.entries(pages)
    .map(([id, html]) => `<main class="page ${id}" id="page-${id}" hidden>${html}</main>`)
    .join("")}
  <footer>Not affiliated with Blizzard Entertainment</footer>
</div>`;
document.addEventListener("click", async (e) => {
  const a = e.target.closest("a[href^=http]");
  if (a) a.target = "_blank";
  const jump = e.target.closest("[data-jump]");
  if (jump) $(`#${jump.dataset.jump}`).scrollIntoView({ block: "start" });
  if (e.target.matches(".copy")) {
    const text = $("code", e.target.parentElement).textContent;
    e.target.textContent = await navigator.clipboard.writeText(text).then(
      () => "Copied",
      () => "Select to copy",
    );
  }
});
for (const a of document.querySelectorAll("[data-jump]")) {
  a.tabIndex = 0;
  a.role = "link";
  a.onkeydown = (e) => e.key === "Enter" && a.click();
}

// Filters: a row of toggles, of which one is on.
const pick = (box, names, on, act) => {
  $(box).replaceChildren(
    ...names.map(([name, label]) => {
      const b = el("button", "chip", label ?? name, { type: "button" });
      b.ariaPressed = String(name === on);
      b.onclick = () => act(name);
      return b;
    }),
  );
};

let kind = "All";
let chosen = 0;
async function drawAssets() {
  pick(
    "#kinds",
    [
      ["All", "All 21,089"],
      ["Model", "Models 20,401"],
      ["Texture", "Textures 330"],
      ["Icon", "Icons 253"],
      ["Other", "Other 105"],
    ],
    kind,
    (k) => {
      kind = k;
      chosen = 0;
      drawAssets();
    },
  );
  const text = $("#q").value;
  const all = await findAssets(text).catch(() => null);
  if (text !== $("#q").value) return;
  const hits = (all ?? []).filter((r) => kind === "All" || r.kind === kind);
  $("#found").textContent = !all
    ? "The archive did not load."
    : hits.length
      ? `${count(hits.length)} ${hits.length === 1 ? "resource" : "resources"}`
      : "Nothing matches. Try a shorter word.";
  const shown = hits.slice(0, 24);
  $("#assets").innerHTML = shown
    .map((r, i) => {
      const words = `<span class="thumb" data-kind="${r.kind}" aria-hidden="true">${r.kind[0]}</span><span class="words"><b>${esc(r.title)}</b><small>${esc(r.author || "Author not recorded")}</small></span><span class="meta">${r.kind}<br><i>, </i>${r.size}</span>`;
      return concept.detail
        ? `<button type="button" class="asset" data-i="${i}" aria-pressed="${i === chosen}">${words}</button>`
        : `<a class="asset" href="${esc(r.href)}">${words}</a>`;
    })
    .join("");
  if (!concept.detail) return;
  for (const b of $("#assets").children)
    b.onclick = () => {
      chosen = Number(b.dataset.i);
      drawAssets();
    };
  const r = shown[chosen];
  $("#asset").innerHTML = r
    ? `<span class="thumb big" data-kind="${r.kind}" aria-hidden="true">${r.kind[0]}</span><h2>${esc(r.title)}</h2><dl><dt>Author</dt><dd>${esc(r.author || "Not recorded")}</dd><dt>Type</dt><dd>${r.kind}</dd><dt>Size</dt><dd>${r.size}</dd></dl>${red("Download Page", esc(r.href))}`
    : "";
}
$("#q").oninput = () => {
  chosen = 0;
  drawAssets();
};

let region = "All";
let map = "";
let at = 0;
function drawLobbies() {
  const words = $("#lq").value.toLowerCase().split(/\s+/).filter(Boolean);
  const left = (l) => l.slots - l.players;
  const inRegion = lobbies.filter(
    (l) => (region === "All" || l.region === region) && (!$("#room").checked || left(l)),
  );
  const found = inRegion.filter(
    (l) =>
      (!map || l.map === map) &&
      words.every((w) => `${l.name} ${l.map} ${l.host}`.toLowerCase().includes(w)),
  );
  if ($("#sort").value === "players") found.sort((a, b) => b.players - a.players || a.age - b.age);
  // Those that are full need nobody, so they go last.
  if ($("#sort").value === "needed")
    found.sort((a, b) => (left(a) || 99) - (left(b) || 99) || a.age - b.age);
  const set = (change) => () => {
    change();
    at = 0;
    drawLobbies();
  };
  pick(
    "#regions",
    ["All", "Europe", "Americas", "Asia"].map((r) => [
      r,
      `${r} ${lobbies.filter((l) => r === "All" || l.region === r).length}`,
    ]),
    region,
    (r) => set(() => ([region, map] = [r, ""]))(),
  );
  $("#maps").replaceChildren(
    ...byMap(inRegion)
      .slice(0, 5)
      .map((m) => {
        const b = el("button", "map", "", { type: "button" });
        b.innerHTML = `<b>${esc(m.map)}</b><small>${m.lobbies} ${m.lobbies === 1 ? "lobby" : "lobbies"}, ${m.players} players</small>`;
        b.ariaPressed = String(m.map === map);
        b.onclick = set(() => (map = m.map === map ? "" : m.map));
        return b;
      }),
  );
  $("#open").textContent = found.length
    ? `${found.length} ${found.length === 1 ? "lobby" : "lobbies"} open`
    : "No lobby matches.";
  $("#games").innerHTML = found
    .map((l, i) => {
      const full = l.players === l.slots;
      const inner = `<span class="words"><b>${esc(l.name)}</b><small>${esc(l.map)} ${l.version}, hosted by ${esc(l.host)}</small></span>${seats(l)}<span class="meta">${full ? "Full" : `${l.players} of ${l.slots}`}<br><i>, </i>${l.region}, ${l.age} min</span>`;
      return concept.cards
        ? `<section class="game">${inner}${rosterOf(l)}</section>`
        : `<button type="button" class="game" data-i="${i}" aria-pressed="${i === at}">${inner}</button>`;
    })
    .join("");
  if (concept.cards) return;
  for (const b of $("#games").children)
    b.onclick = () => {
      at = Number(b.dataset.i);
      drawLobbies();
    };
  const l = found[at];
  $("#game").innerHTML = l
    ? `<h2>${esc(l.name)}</h2><p class="soft">${esc(l.map)} ${l.version}</p>${seats(l)}<dl><dt>Players</dt><dd>${l.players} of ${l.slots}</dd><dt>Host</dt><dd>${esc(l.host)}</dd><dt>Region</dt><dd>${l.region}</dd><dt>Open for</dt><dd>${l.age} min</dd></dl>${rosterOf(l)}${l.players < l.slots ? '<button type="button" class="button" id="name"><span>Copy Game Name</span></button>' : ""}`
    : "";
  if ($("#name")) $("#name").onclick = () => copy($("#name"), l.name);
}
for (const id of ["#lq", "#room", "#sort"])
  $(id).oninput = () => {
    at = 0;
    drawLobbies();
  };

function route() {
  const view = pages[location.hash.slice(1)] ? location.hash.slice(1) : "home";
  $("#home").hidden = view !== "home";
  $("#site").hidden = view === "home";
  document.documentElement.classList.toggle("modern", view !== "home");
  document.title = view === "home" ? "WC3.DEV" : tabs.find((t) => t[1] === view)[0];
  for (const id of Object.keys(pages)) $(`#page-${id}`).hidden = id !== view;
  $(".top nav").innerHTML = concept.nav(view);
  if (view === "archive") drawAssets();
  if (view === "lobbies") drawLobbies();
  scrollTo(0, 0);
}
addEventListener("hashchange", route);
drawMenu(false);
concept.ready?.();
route();

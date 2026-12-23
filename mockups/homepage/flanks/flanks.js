// The homepage with the game's menu in the middle and a plain web panel on each side. Each concept's HTML sets `concept`.
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const live = "https://wc3.dev/lobbies";
const red = (text, to) => `<a class="button" href="${to}"><span>${text}</span></a>`;
const doc = (path) => `https://docs.wc3.dev/${path}/`;

// Sample lobbies. The real ones are at /lobbies/list.json, which src/lib/lobbies/lobbies.ts reads.
const lobbies = [
  ["Pros only -hgx3", "Legion TD", "Europe", 7, 8, 2],
  ["noobs welcome", "Uther Party", "Europe", 5, 12, 4],
  ["x3 fast start", "Hero Line Wars", "Americas", 9, 10, 5],
  ["LTD chill", "Legion TD", "Americas", 4, 8, 6],
  ["CF 5v5 -ap", "Castle Fight", "Europe", 6, 10, 8],
  ["party games!!", "Uther Party", "Americas", 3, 12, 9],
  ["Legion mega", "Legion TD", "Asia", 8, 8, 11],
  ["footies go", "Footmen Frenzy", "Europe", 2, 12, 13],
  ["Island def. need 2", "Island Defense", "Americas", 9, 11, 17],
].map(([name, map, region, players, slots, age]) => ({ name, map, region, players, slots, age }));
const byMap = () => {
  const maps = new Map();
  for (const l of lobbies) {
    const m = maps.get(l.map) ?? { map: l.map, lobbies: 0, players: 0, slots: 0 };
    m.lobbies++;
    m.players += l.players;
    m.slots += l.slots;
    maps.set(l.map, m);
  }
  return [...maps.values()].sort((a, b) => b.lobbies - a.lobbies || b.players - a.players);
};
const row = (href, a, b, c, d, more = "") =>
  `<a class="row" href="${esc(href)}"><b>${esc(a)}</b><em>${esc(b)}</em><small>${esc(c)}</small><small>${esc(d)}</small>${more}</a>`;
const meter = (l) =>
  `<i class="meter" aria-hidden="true"><i style="width:${(l.players / l.slots) * 100}%"></i></i>`;
const seats = (l) =>
  `<i class="seats" aria-hidden="true">${Array.from({ length: l.slots }, (_, i) => `<i${i < l.players ? ' class="in"' : ""}></i>`).join("")}</i>`;
const plural = (n) => `${n} ${n === 1 ? "lobby" : "lobbies"}`;
const maps = (n, more = () => "") =>
  byMap()
    .slice(0, n)
    .map((m) => row(live, m.map, `${m.players}/${m.slots}`, plural(m.lobbies), "players", more(m)))
    .join("");
const games = (n, more = () => "", from = 0) =>
  lobbies
    .slice(from, from + n)
    .map((l) => row(live, l.name, `${l.players}/${l.slots}`, l.map, `${l.age} min`, more(l)))
    .join("");
const kindsOf = [
  ["Models", "20,401"],
  ["Textures", "330"],
  ["Icons", "253"],
];
const search = (word, n) =>
  `<input data-search="${n}" type="search" value="${word}" aria-label="Search the Asset Archive" placeholder="Name, author or tag" autocomplete="off"><div class="hits"></div>`;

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
    ["Make Your First Map", links.start],
    ["Install", "install"],
    ["Guides", "guides"],
    ["Source Code", "https://github.com/wc3-dev/moonwell"],
  ],
  install: [
    ["Copy Install Command", "copy"],
    ["Requirements", `${links.start}#prerequisites`],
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
    ["Moonwell", links.moonwell],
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
addEventListener("keydown", (e) => e.key === "Escape" && goBack());

const figure = (who) => `<div class="figure ${who}" aria-hidden="true">${figures[who]}</div>`;
document.body.insertAdjacentHTML(
  "afterbegin",
  `<main id="home">
  <section class="side" id="left" aria-label="Lobbies">${concept.left()}</section>
  <div class="menu" id="menu">${figure("footman")}${figure("grunt")}<section class="frame titled subtitled"><h1 class="plate"><img src="../ten/ui/wc3-dev-text.svg" alt="WC3.DEV"></h1><p class="sub"></p><nav class="list" aria-label="Main menu"></nav></section></div>
  <section class="side" id="right" aria-label="Asset Archive">${concept.right()}</section>
</main>`,
);
drawMenu(false);

// A side steps forward while it is pointed at or holds the focus. A touch keeps it there until the other is touched.
const sides = [$("#left"), $("#right")];
const forward = (side) => {
  for (const s of sides) s.classList.toggle("forward", s === side);
};
for (const side of sides) {
  side.onpointerenter = () => forward(side);
  side.onpointerleave = (e) =>
    e.pointerType !== "touch" && !side.contains(document.activeElement) && forward();
  side.addEventListener("focusin", () => forward(side));
  side.addEventListener("focusout", (e) => !side.contains(e.relatedTarget) && forward());
}
$("#menu").onpointerenter = () => forward();

for (const input of document.querySelectorAll("[data-search]")) {
  const draw = async () => {
    const text = input.value;
    const hits = await findAssets(text).catch(() => null);
    if (text !== input.value) return;
    input.nextElementSibling.innerHTML =
      (hits ?? [])
        .slice(0, input.dataset.search)
        .map((r) => row(r.href, r.title, r.size, r.author || "Author not recorded", r.kind))
        .join("") ||
      `<p class="soft">${hits ? "Nothing matches. Try a shorter word." : "The archive did not load."}</p>`;
  };
  input.oninput = draw;
  draw();
}

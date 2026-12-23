// The page around the battle: the class's values, the asset search, the sample lobbies and the commands.
// What the visitor sets in the code. scene.js reads it and starts the battle over when it changes.
const start = { name: "Guard", life: 100, heal: 0.1, count: 3 };
const guard = { ...start };
{
  const $ = (id) => document.getElementById(id);
  const el = (tag, text, props) =>
    Object.assign(document.createElement(tag), { textContent: text ?? "" }, props);

  const knobs = {
    life: { by: 50, min: 0, max: 600, label: "extra life", show: String },
    heal: {
      by: 0.05,
      min: 0,
      max: 0.5,
      label: "healing on a kill",
      show: (n) => `${n.toFixed(2)}f`,
    },
    count: { by: 1, min: 1, max: 6, label: "guards", show: String },
  };
  const draws = [];
  const changed = () => {
    for (const draw of draws) draw();
    dispatchEvent(new Event("guard"));
  };
  for (const box of document.querySelectorAll(".num")) {
    const k = box.dataset.k;
    const { by, min, max, label, show } = knobs[k];
    const out = el("output");
    const step = (sign) => {
      const button = el("button", sign < 0 ? "−" : "+", {
        type: "button",
        ariaLabel: `${sign < 0 ? "Less" : "More"} ${label}`,
      });
      button.onclick = () => {
        guard[k] = Math.min(max, Math.max(min, Math.round((guard[k] + sign * by) * 100) / 100));
        changed();
      };
      return button;
    };
    box.append(step(-1), out, step(1));
    draws.push(() => (out.textContent = show(guard[k])));
  }
  $("name").oninput = () => {
    guard.name = $("name").value.trim() || "Guard";
    dispatchEvent(new Event("rename"));
  };
  $("reset").onclick = () => {
    Object.assign(guard, start);
    $("name").value = start.name;
    changed();
  };
  for (const draw of draws) draw();

  // The archive's own index, as scripts/archive.mjs writes it: published beside the page, or read from the repository.
  const kinds = ["Model", "Texture", "Icon", "Map", "Other"];
  const tags = ["footman", "undead", "demon", "orc", "naga", "building", "skeleton", "sfx"];
  let rows = [];
  const size = (n) =>
    n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`;
  const search = () => {
    const words = $("q").value.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = rows.filter((r) => words.every((w) => r.key.includes(w)));
    // Names before tags, and credited work before the rest.
    const rank = (r) =>
      (words.every((w) => r.title.toLowerCase().includes(w)) ? 0 : 2) + (r.author ? 0 : 1);
    hits.sort((a, b) => rank(a) - rank(b));
    $("found").textContent = hits.length
      ? `${hits.length.toLocaleString("en")} ${hits.length === 1 ? "match" : "matches"}${hits.length > 12 ? ", showing 12" : ""}`
      : "Nothing matches. Try a shorter word.";
    $("hits").replaceChildren(
      ...hits.slice(0, 12).map((r) => {
        const a = el("a", "", { href: `https://wc3.dev/archive#${encodeURIComponent(r.id)}` });
        a.append(
          el("strong", r.title),
          el("span", size(r.size)),
          el("span", r.author || "Author not recorded"),
          el("span", r.kind),
        );
        const li = el("li");
        li.append(a);
        return li;
      }),
    );
    for (const b of $("tags").children)
      b.ariaPressed = String(b.textContent === $("q").value.toLowerCase());
  };
  $("q").value = "footman";
  $("q").oninput = search;
  $("tags").append(
    ...tags.map((tag) => {
      const button = el("button", tag, { type: "button" });
      button.onclick = () => {
        $("q").value = tag;
        search();
      };
      return button;
    }),
  );
  const load = async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    return response.json();
  };
  load("index.json")
    .catch(() => load("/static/archive/index.json"))
    .then((index) => {
      rows = index.map(([id, title, , kind, , bytes, , , , , , author, tagged = []]) => ({
        id,
        title,
        author,
        size: bytes,
        kind: kinds[kind],
        key: [title, author || "", ...tagged].join("\n").toLowerCase(),
      }));
      search();
    })
    .catch(
      () =>
        ($("found").textContent =
          "The archive did not load. Serve the repository's root to try the search."),
    );

  // Shaped like groupByMap() in src/lib/lobbies/lobbies.ts, which will fill this in.
  const lobbies = [
    ["Legion TD", 3, 19, 24, "Europe, Americas"],
    ["Uther Party", 2, 9, 24, "Europe"],
    ["Hero Line Wars", 1, 7, 10, "Americas"],
    ["Castle Fight", 1, 4, 10, "Asia"],
  ];
  $("lobbies").append(
    ...lobbies.map(([title, open, players, slots, regions]) => {
      const li = el("li");
      const name = el("div");
      name.append(el("strong", title), el("small", `${open} open, ${regions}`));
      const seats = el("div", "", { className: "seats", ariaHidden: "true" });
      for (let i = 0; i < slots; i++)
        seats.append(el("i", "", { className: i < players ? "in" : "" }));
      li.append(name, seats, el("span", `${players} of ${slots} in`));
      return li;
    }),
  );

  const steps = [
    ["Install Moonwell", "dotnet tool install --global Moonwell.Cli"],
    ["Create a map", "moonwell new MyMap"],
    ["Open its folder", "cd MyMap"],
    ["Build it and play", "moonwell run"],
  ];
  $("steps").append(
    ...steps.map(([title, command]) => {
      const li = el("li");
      const copy = el("button", "Copy", { type: "button", ariaLabel: `Copy: ${command}` });
      copy.onclick = async () => {
        copy.textContent = await navigator.clipboard.writeText(command).then(
          () => "Copied",
          () => "Select it to copy",
        );
        setTimeout(() => (copy.textContent = "Copy"), 1500);
      };
      li.append(el("b", title), el("code", command), copy);
      return li;
    }),
  );
}

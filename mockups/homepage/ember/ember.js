// The archive's wall: every resource as a thumbnail, newest first, a batch at a time as the end comes near.
// Its previews are those of the real archive page: src/lib/archive/catalog.ts.
{
  const thumbs =
    window.thumbs ??
    ((id, img) => {
      img.src = `https://assets.wc3.dev/archive/thumbs/${id}.webp`;
    });
  const batch = 48;
  const types = { All: -1, Models: 0, Textures: 1, Icons: 2 };
  const wall = $("#wall");
  const tiles = $("#tiles");
  const count = $("#count");
  const end = $("#end");
  let all;
  let found = [];
  let shown = 0;
  let type = "All";

  const get = (url) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(url))));

  function tile(r) {
    const a = el("a", "tile", "", { href: `${links.archive}#${encodeURIComponent(r.id)}` });
    a.append(el("span", "", r.title));
    if (!r.thumb) {
      a.classList.add("bare");
      return a;
    }
    const img = el("img", "", "", { alt: "", decoding: "async" });
    img.onload = () => img.classList.add("in");
    img.onerror = () => {
      img.remove();
      a.classList.add("bare");
    };
    a.prepend(img);
    img.dataset.id = r.id;
    near.observe(img);
    return a;
  }

  function more() {
    if (shown >= found.length) return;
    tiles.append(...found.slice(shown, shown + batch).map(tile));
    shown = Math.min(shown + batch, found.length);
    if (shown === found.length)
      end.textContent = `That is all ${found.length.toLocaleString("en")}.`;
    // The observer only speaks when the end comes into reach, so it is asked anew in case it still is.
    watch.unobserve(end);
    watch.observe(end);
  }
  // Fetches a preview shortly before it comes into view. One that is scrolled past before it has come is given up, so
  // that a fast scroll does not wait for all it went by.
  const near = new IntersectionObserver(
    (seen) => {
      for (const { target: img, isIntersecting } of seen) {
        if (img.classList.contains("in")) near.unobserve(img);
        else if (isIntersecting) thumbs(img.dataset.id, img);
        else img.removeAttribute("src");
      }
    },
    { root: wall, rootMargin: "350px 0px" },
  );
  const watch = new IntersectionObserver((seen) => seen.some((s) => s.isIntersecting) && more(), {
    root: wall,
    rootMargin: "0px 0px 600px",
  });

  function draw() {
    const words = $("#find").value.toLowerCase().split(/\s+/).filter(Boolean);
    found = all.filter(
      (r) => (type === "All" || r.kind === types[type]) && words.every((w) => r.key.includes(w)),
    );
    shown = 0;
    tiles.replaceChildren();
    wall.scrollTop = 0;
    end.textContent = found.length ? "" : "Nothing matches. Try a shorter word.";
    count.replaceChildren(
      found.length.toLocaleString("en"),
      el("span", "", found.length === 1 ? " asset" : " assets"),
    );
    more();
  }

  for (const name of Object.keys(types)) {
    const b = el("button", "", name, { type: "button", ariaPressed: String(name === type) });
    b.onclick = () => {
      type = name;
      for (const other of $("#types").children) other.ariaPressed = String(other === b);
      if (all) draw();
    };
    $("#types").append(b);
  }
  $("#find").oninput = () => all && draw();

  end.textContent = "Loading the archive";
  get("index.json")
    .catch(() => get("/static/archive/index.json"))
    .then(
      (rows) => {
        all = rows
          .map(([id, title, , kind, added, , , , width, , , author, tags = []]) => ({
            id,
            title,
            kind,
            added,
            thumb: width > 0,
            author: author || "",
            key: [title, author || "", ...tags].join("\n").toLowerCase(),
          }))
          .sort((a, b) => (a.added < b.added ? 1 : a.added > b.added ? -1 : 0));
        draw();
      },
      () => {
        end.textContent = "The archive did not load.";
      },
    );
}

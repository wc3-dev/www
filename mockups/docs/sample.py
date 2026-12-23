"""Writes pages.json, the documentation as docs/build has it, for the concepts. Run it after npm run build:docs."""
import glob, html, json, os, re
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../docs/build")
pages = {}
for f in glob.glob(root + "/moonwell*/**/index.html", recursive=True) + glob.glob(root + "/mirror-imaged/index.html") + glob.glob(root + "/projects/index.html"):
    s = open(f).read()
    m = re.search(r'<article class="prose".*?</header>(.*?)</article>', s, re.S)
    if not m: continue
    d = re.search(r'<meta name="description" content="([^"]*)"', s)
    t = re.search(r"<h1>(.*?)</h1>", s, re.S)
    body = re.sub(r"<!--.*?-->", "", m[1]).replace("<style>", "<i hidden>")
    pages["/" + os.path.relpath(os.path.dirname(f), root) + "/"] = {"title": html.unescape(t[1]), "about": html.unescape(d[1]) if d else "", "html": body.strip()}
nav = open(os.path.join(root, "../src/lib/nav.ts")).read()
groups = []
for part in re.split(r"pages: \[", nav)[1:]:
    before = nav[: nav.index(part)]
    groups.append({"title": re.findall(r'title: "([^"]+)"', before)[-1], "pages": [{"title": a, "href": b} for a, b in re.findall(r'title: "([^"]+)", href: "([^"]+)"', part)]})
json.dump({"groups": groups, "pages": pages}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "pages.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print(len(pages), [(g["title"], len(g["pages"])) for g in groups])

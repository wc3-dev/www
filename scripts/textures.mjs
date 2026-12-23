// Fetches the interface textures the site uses from github.com/Gethe/wow-ui-textures and writes them to static/ui/,
// cut and arranged so that CSS can draw them. Run with `npm run textures`; the results are committed, so a build never
// fetches anything.

import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const source = "https://raw.githubusercontent.com/Gethe/wow-ui-textures/live/";
const out = new URL("../static/ui/", import.meta.url);

async function fetchTexture(path) {
  const response = await fetch(source + path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

function write(image, name) {
  return image.toFile(fileURLToPath(new URL(name, out)));
}

// A texture cut to the part the game shows, given as left, top, right and bottom in pixels.
async function crop(path, [left, top, right, bottom], name) {
  const image = sharp(await fetchTexture(path)).extract({
    left,
    top,
    width: right - left,
    height: bottom - top,
  });
  await write(image.png(), name);
}

await mkdir(out, { recursive: true });
await Promise.all([
  crop("DialogFrame/UI-DialogBox-Divider.PNG", [0, 0, 193, 16], "divider.png"),
  crop("Buttons/UI-Panel-Button-Up.PNG", [0, 0, 80, 22], "button-up.png"),
  crop("Buttons/UI-Panel-Button-Down.PNG", [0, 0, 80, 22], "button-down.png"),
  crop("Buttons/UI-Panel-Button-Highlight.PNG", [0, 0, 80, 22], "button-highlight.png"),
  crop("COMMON/Common-Input-Border.PNG", [0, 0, 128, 20], "input.png"),
  crop("MainMenuBar/MainMenuBar.PNG", [223, 212, 520, 256], "action-bar.png"),
  crop("MainMenuBar/UI-MainMenuBar-EndCap-Dwarf.PNG", [0, 52, 128, 128], "gryphon.png"),
  write(
    sharp(await fetchTexture("FrameGeneral/UI-Background-Rock.PNG")).jpeg({ quality: 82 }),
    "rock.jpg",
  ),
]);

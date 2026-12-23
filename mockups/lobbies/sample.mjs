// Writes list.json, the sample the concepts show: the open lobbies as wc3.dev gives them, with made-up names for the people in them.
import { writeFile } from "node:fs/promises";

const heads =
  "Iron Storm Frost Shadow Ember Stone Wolf Raven Thorn Ash Grim Swift Moon Blood Oak Silver".split(
    " ",
  );
const tails =
  "hoof fang blade song axe ward mane claw shield fury watch horn root forge gaze step".split(" ");
const given = new Map();
const name = (real) => {
  if (!given.has(real)) {
    const n = given.size;
    given.set(real, heads[n % 16] + tails[(n * 7 + Math.floor(n / 16)) % 16]);
  }
  return given.get(real);
};
const { body } = await (await fetch("https://wc3.dev/lobbies/list.json")).json();
await writeFile(
  new URL("list.json", import.meta.url),
  JSON.stringify({
    body: body.map(
      ({
        id,
        name: title,
        region,
        host,
        map,
        numPlayers,
        numSlots,
        createdAt,
        lastObservedAt,
        slots,
      }) => ({
        id,
        name: title.replaceAll(host.name, name(host.name)),
        region,
        host: { name: name(host.name) },
        map: { name: map.name, path: map.path },
        numPlayers,
        numSlots,
        createdAt,
        lastObservedAt,
        slots: slots.map(
          ({ colorHex, computerType, isComputer, isObserver, player, status, team, teamName }) => ({
            colorHex,
            computerType,
            isComputer,
            isObserver,
            player: player && { name: name(player.name) },
            status,
            team,
            teamName,
          }),
        ),
      }),
    ),
  }),
);

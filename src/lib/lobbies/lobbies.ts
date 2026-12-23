// The custom games waiting for players on Battle.net. Battle.net has no public API for its game list, so this is the
// list wc3stats.com collects, which worker/index.ts passes on.

export interface Slot {
  color: string;
  colorHex: string;
  computerType: string | null;
  isComputer: boolean;
  isObserver: boolean;
  player: { name: string } | null;
  race: string;
  status: "open" | "occupied" | "closed";
  team: number;
  teamName: string | null;
}

/** A lobby as wc3stats gives it, less what the page has no use for. */
interface Listed {
  id: number;
  name: string;
  region: string;
  host: { name: string };
  map: {
    name: string;
    normalizedName: string;
    path: string;
    sha1: string;
    thumbnail: string | null;
  };
  numPlayers: number;
  numSlots: number;
  createdAt: string;
  lastObservedAt: string;
  /** Nothing until wc3stats has read the lobby's slots, which it does for few of them. */
  rosterObservedAt: string | null;
  slots: Slot[];
}

export interface Lobby extends Listed {
  title: string;
  version: string;
  /** The same for every version of a map. */
  mapKey: string;
  created: number;
  /** What a search looks in. */
  key: string;
}

export interface List {
  lobbies: Lobby[];
  /** When wc3stats last saw any of them on Battle.net. Nothing if there are none. */
  seen?: number;
}

export interface MapGroup {
  key: string;
  title: string;
  lobbies: number;
  players: number;
  regions: string[];
  newest: number;
}

export const regionNames: Record<string, string> = { usw: "Americas", eu: "Europe", kr: "Asia" };
export const regionName = (region: string) => regionNames[region] ?? region.toUpperCase();

/** Without the game's colour codes, which players may put in a name. */
const plain = (text: string) => text.replace(/\|c[0-9a-f]{8}|\|r/gi, "").trim();

/**
 * Splits a map's file name into its title and its version: "Legion_TD_11.5-beta5_Team_OZE~3" is Legion TD,
 * 11.5-beta5 Team OZE. Map files follow no rule, so the version is taken to start at the first thing like a number
 * with a point, or a number after a v.
 */
export function splitMapName(file: string): { title: string; version: string } {
  const name = plain(file)
    .replace(/\.w3[xmn]$/i, "")
    // The number the game adds to a second file of the same name, and the marks map protectors leave.
    .replace(/~\d+$/, "")
    .replace(/[ _](w3p|prot|protected)$/i, "")
    .replace(/^\(\d+\)\s*/, "")
    .replace(/(?<![a-z\d])(\d+)_(?=\d)/gi, "$1.")
    .replace(/[_\s]+/g, " ")
    .trim();
  const at = name.search(/(?:\b(?:beta|alpha|fix|ver|version) ?)?(?:v\.? ?\d|\d+\.\d)/i);
  if (at <= 0) return { title: name, version: "" };
  return { title: name.slice(0, at).replace(/[\s\-([]+$/, ""), version: name.slice(at) };
}

function read(listed: Listed): Lobby {
  const { title, version } = splitMapName(listed.map.path.split(/[/\\]/).at(-1) ?? listed.map.name);
  const name = plain(listed.name);
  return {
    ...listed,
    name,
    title,
    version,
    mapKey: title.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""),
    created: Date.parse(listed.createdAt),
    key: `${name} ${listed.host.name} ${title} ${version} ${listed.map.name}`.toLowerCase(),
  };
}

export async function loadLobbies(): Promise<List> {
  const response = await fetch("/lobbies/list.json", { cache: "no-cache" });
  if (!response.ok) throw new Error(`list.json: ${response.status}`);
  const { body }: { body: Listed[] } = await response.json();
  return {
    lobbies: body.map(read),
    seen: body.length
      ? Math.max(...body.map((lobby) => Date.parse(lobby.lastObservedAt)))
      : undefined,
  };
}

/** How often the list is asked for, in milliseconds. */
const every = 30000;

export interface Followed {
  /** The last list that came. It stays, with its age, when a later one does not come. */
  list?: List;
  failed: boolean;
  now: number;
}

/** Asks for the list again and again while the page is in view, until the function it returns is called. */
export function followLobbies(tell: (followed: Followed) => void): () => void {
  let list: List | undefined;
  let failed = false;
  let asked = 0;
  let busy = false;
  let stopped = false;
  const say = () => {
    if (!stopped) tell({ list, failed, now: Date.now() });
  };
  async function refresh() {
    if (busy) return;
    busy = true;
    asked = Date.now();
    try {
      list = await loadLobbies();
      failed = false;
    } catch {
      failed = true;
    }
    busy = false;
    say();
  }
  const tick = () => {
    if (document.hidden) return;
    say();
    if (Date.now() - asked >= every) refresh();
  };
  refresh();
  const timer = setInterval(tick, 5000);
  document.addEventListener("visibilitychange", tick);
  return () => {
    stopped = true;
    clearInterval(timer);
    document.removeEventListener("visibilitychange", tick);
  };
}

/** How many players a lobby has room for. */
export const room = (lobby: Lobby) => Math.max(0, lobby.numSlots - lobby.numPlayers);

/** Whether a lobby is about to start: one or two more would fill it, or it is three quarters full. */
export const nearlyFull = (lobby: Lobby) =>
  room(lobby) > 0 &&
  lobby.numPlayers > 1 &&
  (room(lobby) <= 2 || lobby.numPlayers / lobby.numSlots >= 0.75);

/** How long ago a time was, as "4 min", "2 h 5 min" or "3 d 1 h". */
export function age(time: number, now: number): string {
  const minutes = Math.max(0, Math.floor((now - time) / 60000));
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return hours < 24
    ? `${hours} h ${minutes % 60} min`
    : `${Math.floor(hours / 24)} d ${hours % 24} h`;
}

/** The maps being hosted, those with the most lobbies first. */
export function groupByMap(lobbies: Lobby[]): MapGroup[] {
  const groups = new Map<string, MapGroup>();
  for (const { mapKey, title, numPlayers, region, created } of lobbies) {
    const group = groups.get(mapKey);
    if (!group) {
      groups.set(mapKey, {
        key: mapKey,
        title,
        lobbies: 1,
        players: numPlayers,
        regions: [region],
        newest: created,
      });
      continue;
    }
    group.lobbies++;
    group.players += numPlayers;
    group.newest = Math.max(group.newest, created);
    if (!group.regions.includes(region)) group.regions.push(region);
  }
  return [...groups.values()].sort((a, b) => b.lobbies - a.lobbies || b.players - a.players);
}

/** A lobby's slots by team, or none if wc3stats has not read them. Where each player is a team of their own, all of them together. */
export function teams(slots: Slot[]): { name: string; slots: Slot[] }[] {
  if (!slots.length) return [];
  const players = slots.filter((slot) => !slot.isObserver);
  const observers = slots.filter((slot) => slot.isObserver);
  const numbers = [...new Set(players.map((slot) => slot.team))].sort((a, b) => a - b);
  const groups =
    numbers.length === players.length
      ? [{ name: "Players", slots: players }]
      : numbers.map((team) => {
          const members = players.filter((slot) => slot.team === team);
          return { name: members[0].teamName ?? `Team ${team + 1}`, slots: members };
        });
  if (observers.length) groups.push({ name: "Observers", slots: observers });
  return groups;
}

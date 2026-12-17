import metadata from "./patch-metadata.json";

export type PatchMetadata = {
  edition: string;
  released: string;
  releaseTime?: string;
  build?: string;
  ptr?: string;
  netEase?: string;
};

export const patchMetadata: Partial<Record<string, PatchMetadata>> = metadata;

const releaseDateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
export const formatPatchDate = (date: string) => releaseDateFormat.format(new Date(date));

const compareVersions = new Intl.Collator("en", { numeric: true }).compare;
const isBeta = (version: string) => version.startsWith("1.32.0.");

const versions = Object.keys(import.meta.glob("./[0-9]*/+page.md"))
  .map((path) => path.split("/")[1])
  .sort((a, b) => compareVersions(b, a));

export const patchSections = [
  {
    title: "Reforged",
    versions: [
      ...versions.filter((version) => compareVersions(version, "1.32.0") >= 0 && !isBeta(version)),
      ...versions.filter(isBeta),
    ],
  },
  {
    title: "The Frozen Throne",
    versions: versions.filter(
      (version) => compareVersions(version, "1.32.0") < 0 && compareVersions(version, "1.07") >= 0,
    ),
  },
  {
    title: "Reign of Chaos",
    versions: versions.filter((version) => compareVersions(version, "1.07") <= 0),
  },
].map(({ title, versions }) => ({
  title,
  pages: versions.map((version) => ({
    title: `Patch ${version}${isBeta(version) ? " (beta)" : ""}`,
    href: `/${version}/`,
    released: patchMetadata[version]?.released,
  })),
}));

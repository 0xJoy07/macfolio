import catalog from "./catalog.json";
import portfolio from "./profile.json";
export type Repo = (typeof catalog)[number];
export const repos = catalog;
export const { profile, projects: featured } = portfolio;
export const rice = repos.find((r) => r.name === "rice-lens")!;
export function summary(r: Repo) {
  const curated = featured.find(
    (f) => f.name.toLowerCase() === r.name.toLowerCase(),
  );
  const line = r.readme
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find(
      (l) =>
        /^[A-Za-z*]/.test(l) &&
        l.length > 45 &&
        !/[<>]/.test(l) &&
        !l.includes("http"),
    );
  return (
    curated?.desc ||
    r.description ||
    line?.replace(/[*_`]/g, "").slice(0, 250) ||
    "Public repository by Joy Sengupta."
  );
}
export const projectHref = (name: string) =>
  "/projects/" + encodeURIComponent(name.toLowerCase());

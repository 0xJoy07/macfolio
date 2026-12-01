import fs from "node:fs/promises";
const path = new URL("../lib/catalog.json", import.meta.url);
async function github(url, optional = false) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "JoyOS-project-catalog",
  };
  if (process.env.GITHUB_TOKEN)
    headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(30000),
  });
  if (optional && response.status === 404) return null;
  if (!response.ok)
    throw Error("GitHub returned " + response.status + " for " + url);
  return response.json();
}
const repos = [];
for (let page = 1; ; page++) {
  const batch = await github(
    "https://api.github.com/users/0xJoy07/repos?per_page=100&page=" + page,
  );
  repos.push(...batch);
  if (batch.length < 100) break;
}
const catalog = [];
for (const repo of repos) {
  const [doc, languages] = await Promise.all([
    github(repo.url + "/readme", true),
    github(repo.languages_url),
  ]);
  catalog.push({
    name: repo.name,
    url: repo.html_url,
    description: repo.description || "",
    language: repo.language || "",
    topics: repo.topics,
    languages: Object.keys(languages),
    updated: repo.pushed_at,
    homepage: repo.homepage || "",
    stars: repo.stargazers_count,
    archived: repo.archived,
    readme: doc ? Buffer.from(doc.content, "base64").toString("utf8") : "",
  });
}
await fs.writeFile(
  new URL("catalog.tmp", path),
  JSON.stringify(
    catalog.sort((a, b) => a.name.localeCompare(b.name)),
    null,
    2,
  ),
);
await fs.rename(new URL("catalog.tmp", path), path);
console.log("Updated " + repos.length + " public repositories.");

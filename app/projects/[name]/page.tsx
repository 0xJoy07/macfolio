import { notFound } from "next/navigation";
import { repos, featured, summary } from "@/lib/projects";
import { riceStatus } from "@/lib/research";
export function generateStaticParams() {
  return repos.map((r) => ({ name: r.name.toLowerCase() }));
}
export default async function Project({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const repo = repos.find((r) => r.name.toLowerCase() === name.toLowerCase());
  if (!repo) notFound();
  const pick = featured.find((p) => p.id === name);
  return (
    <main className="document">
      <a href="/">← JoyOS desktop</a>
      <h1>{repo.name}</h1>
      <p>{summary(repo)}</p>
      {pick && (
        <>
          <h2>Architecture</h2>
          <p>{pick.architecture}</p>
          <h2>Engineering decisions</h2>
          <p>{pick.decision}</p>
          {pick.id === "veyrix" && (
            <img src="/projects/veyrix.png" alt="Veyrix confirmation screen" />
          )}
          <a href={pick.link}>{pick.cta}</a>
        </>
      )}
      {name === "rice-lens" && (
        <>
          <h2>Research status</h2>
          <p>{riceStatus}</p>
        </>
      )}
      <p>
        <a href={repo.url}>View repository on GitHub ↗</a>
      </p>
      <details>
        <summary>Read the full project README</summary>
        <pre>{repo.readme || "No public README."}</pre>
      </details>
    </main>
  );
}

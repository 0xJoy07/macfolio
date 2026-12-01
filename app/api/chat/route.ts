import { answer } from "@/lib/answer";
import { api } from "@/server.mjs";
import { repos, profile, featured } from "@/lib/projects";
export async function POST(req: Request) {
  const body = await req
    .clone()
    .json()
    .catch(() => null);
  if (
    !body ||
    typeof body.question !== "string" ||
    !body.question.trim() ||
    body.question.length > 800
  )
    return Response.json(
      { error: "Enter a question of up to 800 characters." },
      { status: 400 },
    );
  const local = answer(
    body.question,
    typeof body.context === "string" ? body.context : "",
  );
  if (process.env.GROQ_API_KEY) {
    const relevant = local.links
      .slice(0, 3)
      .map((l) => repos.find((r) => r.url === l.url))
      .filter(Boolean);
    try {
      const result = await api(
        req,
        process.env,
        "/api/chat",
        JSON.stringify({
          profile,
          featured,
          previousTopic: typeof body.context === "string" ? body.context.slice(0,100) : "",
          answer: local.text,
          repositories: relevant.map((r) => ({
            name: r!.name,
            notes: r!.readme.slice(0, 5000),
          })),
        }),
      );
      if (result.ok) {
        const data = await result.json();
        return Response.json({ ...local, text: data.answer });
      }
    } catch {}
  }
  return Response.json(local);
}

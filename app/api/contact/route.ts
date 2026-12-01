import { api } from "@/server.mjs";
export async function POST(req: Request) {
  return api(req, process.env, "/api/contact", "");
}

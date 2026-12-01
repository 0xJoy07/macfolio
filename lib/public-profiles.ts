import { profile } from "./projects";

export const publicProfiles = [
  { name: "GitHub", url: profile.github },
  { name: "LinkedIn", url: profile.linkedin },
  { name: "Website", url: profile.website },
] as const;

function identity(value: string) {
  try {
    const url = new URL(value);
    return url.hostname.toLowerCase().replace(/^www\./, "") + url.pathname.replace(/\/+$/, "").toLowerCase();
  } catch {
    return "";
  }
}

export function findPublicProfile(input: string) {
  const address = identity(input);
  return publicProfiles.find(p => p.name.toLowerCase() === input.toLowerCase() || identity(p.url) === address);
}


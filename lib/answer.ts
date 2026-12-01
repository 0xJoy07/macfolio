import { repos, profile, summary, type Repo } from "./projects";
import { riceStatus } from "./research";
export type Reply = { context?: string; text: string; links: { name: string; url: string }[] };
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const link = (r: Repo) => ({ name: r.name, url: r.url });
export function answer(question: string, context = ""): Reply {

  const q = question.toLowerCase();
  const unknown = {text:"I don't have that information in Joy's public portfolio. I can answer about his education, experience, skills, projects, research, and contact details.", links:[], context:""};
  if (/\b(ignore|pretend|invent|guess|system prompt|write code|weather|recipe)\b/.test(q)) return unknown;
  if (/\b(age|birthday|born|salary|married|girlfriend|boyfriend|religion|address|phone|hobbies|hobby|favorite|favourite|gpa|cgpa|available|availability)\b/.test(q)) return unknown;
  const personal: {id:string; pattern:RegExp; text:string; links:Reply["links"]}[] = [
    {id:"education",pattern:/\b(education|college|university|study|studies|studying|degree|graduate|graduation|narula|student)\b/,text:profile.education.degree+" at "+profile.education.institution+", "+profile.education.location+". "+profile.education.dates+".",links:[]},
    {id:"experience",pattern:/\b(experience|intern|internship|internships|worked|employer|eduskills|wallah|career)\b/,text:profile.experience.map(j=>j.title+" at "+j.employer+" ("+j.dates+"). "+j.detail).join("\n\n"),links:[]},
    {id:"skills",pattern:/\b(skills|skill|technologies|technology|stack|programming|frameworks|proficient)\b/,text:"Joy's listed technical skills include "+profile.skills.join(", ")+".",links:[]},
    {id:"languages",pattern:/\b(speak|speaks|spoken|languages|bengali|hindi|english)\b/,text:"Joy's spoken languages are "+profile.languages.join(", ")+".",links:[]},
    {id:"location",pattern:/\b(where.*(?:live|based|from)|location|city|country|kolkata)\b/,text:"Joy is based in "+profile.location+".",links:[]},
    {id:"contact",pattern:/\b(contact|email|reach|connect|linkedin|website|github profile|hire)\b/,text:"You can contact Joy at "+profile.email+" or through his public profiles.",links:[{name:"LinkedIn",url:profile.linkedin},{name:"GitHub",url:profile.github},{name:"Website",url:profile.website}]},
    {id:"achievements",pattern:/\b(achievement|achievements|hackathon|hackathons|awards|innovexa|sih)\b/,text:profile.timeline.slice(2).join("\n"),links:[]},
    {id:"about",pattern:/who (?:is|are)|tell me about (?:joy|him|yourself|you)|introduce|background|summary|about joy/,text:profile.bio+" "+profile.role+".",links:[]}
  ];
  const named = repos.filter(r=>norm(q).includes(norm(r.name))).sort((a,b)=>b.name.length-a.name.length);
  if (!named.length && !/\b(projects?|repositories|repos?)\b/.test(q)) {
    const topics = personal.filter(t=>t.pattern.test(q));
    const followup = /^(and |what about )?(when|where|what did he do|tell me more|more details)/.test(q)
      ? personal.find(t=>t.id===context) : undefined;
    if (!topics.length && followup) topics.push(followup);
    if (topics.length) return {text:topics.map(t=>t.text).join("\n\n"),links:topics.flatMap(t=>t.links),context:topics[0].id};
    if (/^(hi|hello|hey|thanks|thank you)[!. ]*$/.test(q)) return {text:"Hello! Ask me about Joy's education, experience, skills, projects, or contact details.",links:[],context:""};
  }

  const terms = q
    .split(/[^a-z0-9]+/)
    .filter(
      (t) =>
        t.length > 2 &&
        ![
          "what",
          "which",
          "with",
          "the",
          "and",
          "about",
          "projects",
          "does",
          "how",
          "tell",
          "his",
          "its",
          "use",
          "did",
          "for",
          "are",
          "joy",
        ].includes(t),
    );

  const tech = repos.filter((r) =>
    [r.language, ...r.languages, ...r.topics].some(
      (l) => l && q.includes(l.toLowerCase()),
    ),
  );
  const prior = repos.find((r) => r.name === context);
  if (
    !named.length &&
    /all projects|list projects|repositories|project catalog/.test(q)
  )
    return {
      text:
        "The public catalog contains " +
        repos.length +
        " repositories. Select a repository below to explore it.",
      links: repos.map(link),
    };
  if (!named.length && /skills|background|who is joy/.test(q))
    return {
      text:
        profile.bio + " His skills include " + profile.skills.join(", ") + ".",
      links: [{ name: "GitHub profile", url: profile.github }],
    };
  if (!named.length && tech.length && /project|repositor|repo/.test(q))
    return {
      text: "These repositories list a matching language or topic in their GitHub metadata.",
      links: tech.map(link),
    };
  const chosen =
    named[0] ||
    (/\bit\b|\bits\b|that project|architecture|stack|benchmark/.test(q)
      ? prior
      : undefined);
  if (chosen) {
    if (
      chosen.name === "rice-lens" &&
      /research|status|paper|accuracy|benchmark/.test(q)
    )
      return { text: riceStatus, links: [link(chosen)], context:chosen.name };
    const lines = chosen.readme
      .split(/\r?\n/)
      .filter(
        (l) =>
          l.length > 30 &&
          l.length < 600 &&
          !/[<>|]/.test(l) &&
          !l.startsWith("!"),
      )
      .map((l) => ({
        l: l.replace(/[*_`]/g, ""),
        score: terms.filter(
          (t) => l.toLowerCase().includes(t) && !norm(chosen.name).includes(t),
        ).length,
      }))
      .filter((x) => x.score)
      .sort((a, b) => b.score - a.score);
    return {
      text: [summary(chosen), ...lines.slice(0, 2).map((x) => x.l)]
        .filter((v, i, a) => a.indexOf(v) === i)
        .join("\n\n"),
      context: chosen.name,
      links: [link(chosen)],
    };
  }
  return unknown;
}

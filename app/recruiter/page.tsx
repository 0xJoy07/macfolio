import { profile, featured, projectHref } from "@/lib/projects";

export default function Recruiter() {
  return (
    <main className="document">
      <a href="/" target="_top">← JoyOS desktop</a>
      <h1>{profile.name}</h1>
      <p>{profile.role} · {profile.location}</p>
      <p><a href="/resume.pdf" download="Joy-Sengupta-Resume.pdf">Download résumé (PDF)</a></p>
      <p>{profile.bio}</p>
      <h2>Education</h2>
      <p><strong>{profile.education.institution}</strong><br />{profile.education.degree}<br />{profile.education.dates}</p>
      <h2>Experience</h2>
      {profile.experience.map((job) => (
        <section key={job.employer}>
          <h3>{job.title} · {job.employer}</h3>
          <p>{job.dates}</p>
          <p>{job.detail}</p>
        </section>
      ))}
      <h2>Selected projects</h2>
      {featured.map((project) => (
        <p key={project.id}><a href={projectHref(project.id)} target="_top">{project.name}</a> · {project.desc}</p>
      ))}
      <h2>Technical skills</h2>
      <p>{profile.skills.join(", ")}</p>
      <h2>Languages</h2>
      <p>{profile.languages.join(", ")}</p>
      <h2>Contact</h2>
      <p><a href={"mailto:" + profile.email}>{profile.email}</a><br />
        <a href="/?profile=GitHub" target="_top">GitHub</a> ·{" "}
        <a href="/?profile=LinkedIn" target="_top">LinkedIn</a>
      </p>
    </main>
  );
}

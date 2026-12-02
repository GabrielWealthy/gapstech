import { getPublishedProjects } from "@/lib/projects";
import ProjectShowcase from "@/components/sections/ProjectShowcase";
import WorkIndex from "@/components/sections/WorkIndex";

export default async function Work() {
  const projects = await getPublishedProjects();
  // Give the lead projects equal, contained presentations; any beyond the
  // first two fall to the editorial index below.
  const showcased = projects.slice(0, 2);
  const rest = projects.slice(2);

  return (
    <section id="projects" className="relative border-t border-line py-28 md:py-40">
      <div className="shell">
        <p className="font-mono text-meta uppercase text-faint">Our work</p>

        {showcased.length === 0 ? (
          <p className="mt-16 text-muted">No published projects yet.</p>
        ) : (
          <div className="mt-16 space-y-28 md:space-y-36">
            {showcased.map((project, i) => (
              <ProjectShowcase key={project.id} project={project} reverse={i % 2 === 1} />
            ))}
          </div>
        )}

        {rest.length > 0 && <WorkIndex projects={rest} />}
      </div>
    </section>
  );
}

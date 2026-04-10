import { Link } from "react-router-dom";
import type { Project } from "../types";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      <div className="project-card__header">
        <div>
          <p className="eyebrow">Project</p>
          <h3>{project.name}</h3>
        </div>
        <span className="chip">{new Date(project.created_at).toLocaleDateString()}</span>
      </div>
      <p className="project-card__description">
        {project.description || "No description yet. Use this project to coordinate deliverables and tasks."}
      </p>
      <Link className="text-link" to={`/projects/${project.id}`}>
        Open project
      </Link>
    </article>
  );
}


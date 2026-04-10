import { useEffect, useState } from "react";
import { ProjectCard } from "../components/ProjectCard";
import { ProjectFormModal } from "../components/ProjectFormModal";
import { useAuth } from "../context/AuthContext";
import { api, ApiError } from "../lib/api";
import type { Project } from "../types";

export function ProjectsPage() {
  const { token } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;

    const loadProjects = async () => {
      if (!token) return;
      try {
        setIsLoading(true);
        setError("");
        const response = await api.getProjects(token);
        if (active) setProjects(response.projects);
      } catch (err) {
        if (active) setError((err as ApiError).message);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadProjects();
    return () => {
      active = false;
    };
  }, [token]);

  const createProject = async (values: { name: string; description: string }) => {
    if (!token) return;

    try {
      setIsSaving(true);
      const project = await api.createProject(token, values);
      setProjects((current) => [project, ...current]);
      setIsModalOpen(false);
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="page-header">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Your projects</h1>
          <p className="page-copy">
            Create a new project, revisit active work, and jump into task management from one place.
          </p>
        </div>
        <button className="primary-button" onClick={() => setIsModalOpen(true)} type="button">
          New project
        </button>
      </section>

      {error ? (
        <div className="alert alert--error">
          <p>{error}</p>
        </div>
      ) : null}

      {isLoading ? (
        <div className="panel">
          <p>Loading projects...</p>
        </div>
      ) : projects.length ? (
        <section className="project-grid">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </section>
      ) : (
        <section className="empty-state">
          <h2>No projects yet</h2>
          <p>Create your first project to start organizing tasks and assignments.</p>
          <button className="primary-button" onClick={() => setIsModalOpen(true)} type="button">
            Create project
          </button>
        </section>
      )}

      <ProjectFormModal
        isOpen={isModalOpen}
        isSaving={isSaving}
        onClose={() => setIsModalOpen(false)}
        onSubmit={createProject}
        title="Create new project"
      />
    </div>
  );
}


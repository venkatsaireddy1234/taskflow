import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ProjectFormModal } from "../components/ProjectFormModal";
import { TaskBoard } from "../components/TaskBoard";
import { TaskModal } from "../components/TaskModal";
import { useAuth } from "../context/AuthContext";
import { api, ApiError } from "../lib/api";
import type { Project, Task, TaskStatus, User } from "../types";

export function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ status: "", assignee: "" });
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isTaskSaving, setIsTaskSaving] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isProjectSaving, setIsProjectSaving] = useState(false);

  useEffect(() => {
    let active = true;

    const loadPage = async () => {
      if (!token || !projectId) return;
      try {
        setIsLoading(true);
        setError("");
        const [projectResponse, usersResponse] = await Promise.all([
          api.getProject(token, projectId),
          api.getUsers(token),
        ]);

        if (!active) return;
        const { tasks: projectTasks, ...projectData } = projectResponse;
        setProject(projectData);
        setTasks(projectTasks);
        setUsers(usersResponse.users);
      } catch (err) {
        if (active) setError((err as ApiError).message);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadPage();
    return () => {
      active = false;
    };
  }, [projectId, token]);

  useEffect(() => {
    let active = true;

    const loadFilteredTasks = async () => {
      if (!token || !projectId || !project) return;
      try {
        const response = await api.getProjectTasks(token, projectId, filters);
        if (active) setTasks(response.tasks);
      } catch (err) {
        if (active) setError((err as ApiError).message);
      }
    };

    void loadFilteredTasks();
    return () => {
      active = false;
    };
  }, [filters, projectId, project, token]);

  const projectOwner = useMemo(() => project?.owner_id === user?.id, [project, user]);

  const refreshTasks = async () => {
    if (!token || !projectId) return;
    const response = await api.getProjectTasks(token, projectId, filters);
    setTasks(response.tasks);
  };

  const openCreateTask = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const upsertTask = async (values: {
    title: string;
    description: string;
    status: TaskStatus;
    priority: "low" | "medium" | "high";
    assignee_id: string | null;
    due_date: string | null;
  }) => {
    if (!token || !projectId) return;

    try {
      setIsTaskSaving(true);
      if (editingTask) {
        const updated = await api.updateTask(token, editingTask.id, values);
        setTasks((current) => current.map((task) => (task.id === updated.id ? updated : task)));
      } else {
        const created = await api.createTask(token, projectId, values);
        const nextTask = values.status === "todo" ? created : await api.updateTask(token, created.id, { status: values.status });
        setTasks((current) => [nextTask, ...current]);
      }
      await refreshTasks();
      setEditingTask(null);
      setIsTaskModalOpen(false);
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setIsTaskSaving(false);
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!token) return;
    const previous = tasks;
    setTasks((current) => current.filter((task) => task.id !== taskId));

    try {
      await api.deleteTask(token, taskId);
    } catch (err) {
      setTasks(previous);
      setError((err as ApiError).message);
    }
  };

  const changeTaskStatus = async (taskId: string, status: TaskStatus) => {
    if (!token) return;
    const previous = tasks;
    setTasks((current) => current.map((task) => (task.id === taskId ? { ...task, status } : task)));

    try {
      const updated = await api.updateTask(token, taskId, { status });
      setTasks((current) => current.map((task) => (task.id === updated.id ? updated : task)));
      await refreshTasks();
    } catch (err) {
      setTasks(previous);
      setError((err as ApiError).message);
    }
  };

  const saveProject = async (values: { name: string; description: string }) => {
    if (!token || !projectId) return;

    try {
      setIsProjectSaving(true);
      const updated = await api.updateProject(token, projectId, values);
      setProject(updated);
      setIsProjectModalOpen(false);
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setIsProjectSaving(false);
    }
  };

  const removeProject = async () => {
    if (!token || !projectId) return;
    try {
      await api.deleteProject(token, projectId);
      navigate("/projects");
    } catch (err) {
      setError((err as ApiError).message);
    }
  };

  if (isLoading) {
    return (
      <div className="panel">
        <p>Loading project details...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <section className="empty-state">
        <h2>Project not found</h2>
        <p>The project may have been removed or you may not have access to it.</p>
        <Link className="primary-button" to="/projects">
          Back to projects
        </Link>
      </section>
    );
  }

  return (
    <div className="page-stack">
      <Link className="back-link" to="/projects">
        Back to projects
      </Link>

      <section className="project-hero">
        <div>
          <p className="eyebrow">Project detail</p>
          <h1>{project.name}</h1>
          <p className="page-copy">
            {project.description || "No description added yet. Use this area to keep the team aligned."}
          </p>
        </div>

        <div className="hero-actions">
          <button className="primary-button" onClick={openCreateTask} type="button">
            New task
          </button>
          {projectOwner ? (
            <>
              <button className="secondary-button" onClick={() => setIsProjectModalOpen(true)} type="button">
                Edit project
              </button>
              <button className="danger-button" onClick={() => void removeProject()} type="button">
                Delete project
              </button>
            </>
          ) : null}
        </div>
      </section>

      {error ? (
        <div className="alert alert--error">
          <p>{error}</p>
        </div>
      ) : null}

      <section className="filter-bar">
        <label className="field">
          <span>Status</span>
          <select
            value={filters.status}
            onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}
          >
            <option value="">All statuses</option>
            <option value="todo">Todo</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </label>

        <label className="field">
          <span>Assignee</span>
          <select
            value={filters.assignee}
            onChange={(event) => setFilters((current) => ({ ...current, assignee: event.target.value }))}
          >
            <option value="">Everyone</option>
            {users.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        </label>
      </section>

      {tasks.length ? (
        <TaskBoard
          tasks={tasks}
          users={users}
          onDelete={deleteTask}
          onEdit={(task) => {
            setEditingTask(task);
            setIsTaskModalOpen(true);
          }}
          onStatusChange={changeTaskStatus}
        />
      ) : (
        <section className="empty-state">
          <h2>No matching tasks</h2>
          <p>Try changing the filters or create a new task to get started.</p>
          <button className="primary-button" onClick={openCreateTask} type="button">
            Create task
          </button>
        </section>
      )}

      <TaskModal
        isOpen={isTaskModalOpen}
        isSaving={isTaskSaving}
        onClose={() => {
          setEditingTask(null);
          setIsTaskModalOpen(false);
        }}
        onSubmit={upsertTask}
        task={editingTask}
        users={users}
      />

      <ProjectFormModal
        initialValues={{ name: project.name, description: project.description }}
        isOpen={isProjectModalOpen}
        isSaving={isProjectSaving}
        onClose={() => setIsProjectModalOpen(false)}
        onSubmit={saveProject}
        title="Edit project"
      />
    </div>
  );
}

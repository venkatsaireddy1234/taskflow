import type { AuthResponse, Project, Task, User, ValidationError } from "../types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

class ApiError extends Error {
  status: number;
  fields?: Record<string, string>;

  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const extraHeaders = (options.headers ?? {}) as Record<string, string>;
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...extraHeaders,
      },
    });
  } catch {
    throw new ApiError(
      `Could not reach the TaskFlow API at ${API_URL}. Start the mock API or Docker services and try again.`,
      0
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data = (await response.json()) as T | ValidationError;

  if (!response.ok) {
    const error = data as ValidationError;
    throw new ApiError(error.error ?? "Request failed", response.status, error.fields);
  }

  return data as T;
}

export const api = {
  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  register: (payload: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getProjects: (token: string) => request<{ projects: Project[] }>("/projects", {}, token),

  createProject: (token: string, payload: { name: string; description: string }) =>
    request<Project>(
      "/projects",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token
    ),

  getProject: (token: string, projectId: string) =>
    request<Project & { tasks: Task[] }>(`/projects/${projectId}`, {}, token),

  updateProject: (token: string, projectId: string, payload: { name?: string; description?: string }) =>
    request<Project>(
      `/projects/${projectId}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
      token
    ),

  deleteProject: (token: string, projectId: string) =>
    request<void>(
      `/projects/${projectId}`,
      {
        method: "DELETE",
      },
      token
    ),

  getProjectTasks: (token: string, projectId: string, filters: { status?: string; assignee?: string }) => {
    const params = new URLSearchParams();
    if (filters.status) params.set("status", filters.status);
    if (filters.assignee) params.set("assignee", filters.assignee);
    return request<{ tasks: Task[] }>(
      `/projects/${projectId}/tasks${params.toString() ? `?${params.toString()}` : ""}`,
      {},
      token
    );
  },

  createTask: (
    token: string,
    projectId: string,
    payload: { title: string; description: string; priority: string; assignee_id: string | null; due_date: string | null }
  ) =>
    request<Task>(
      `/projects/${projectId}/tasks`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token
    ),

  updateTask: (token: string, taskId: string, payload: Partial<Task>) =>
    request<Task>(
      `/tasks/${taskId}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
      token
    ),

  deleteTask: (token: string, taskId: string) =>
    request<void>(
      `/tasks/${taskId}`,
      {
        method: "DELETE",
      },
      token
    ),

  getUsers: (token: string) => request<{ users: User[] }>("/users", {}, token),
};

export { ApiError };

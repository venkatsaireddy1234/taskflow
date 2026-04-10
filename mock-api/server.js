const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
app.use(cors());
app.use(express.json());

const now = () => new Date().toISOString();
const clone = (value) => JSON.parse(JSON.stringify(value));
const uuid = () => crypto.randomUUID();

const users = [
  {
    id: "2f4203bb-e6f1-4e3f-bff4-a29c5ca5ea11",
    name: "K Venkat Sai",
    email: "test@example.com",
    password: "password123",
    created_at: "2026-04-01T08:00:00Z",
  },
  {
    id: "b52e92c7-3f7c-46ad-b6d2-4ff830eb4859",
    name: "Priya Sharma",
    email: "priya@example.com",
    password: "password123",
    created_at: "2026-04-01T09:00:00Z",
  },
];

const projects = [
  {
    id: "0fdb2d5e-63ac-44a1-b14d-cf13482f8438",
    name: "Greening India Dashboard",
    description: "Internal launch tracker for sustainability workstreams.",
    owner_id: users[0].id,
    created_at: "2026-04-01T10:00:00Z",
  },
];

const tasks = [
  {
    id: "7100b697-c8e2-4f70-9bd5-a835a617700c",
    title: "Finalize hero copy",
    description: "Align the homepage message with the latest campaign theme.",
    status: "todo",
    priority: "high",
    project_id: projects[0].id,
    assignee_id: users[0].id,
    creator_id: users[0].id,
    due_date: "2026-04-15",
    created_at: "2026-04-02T10:00:00Z",
    updated_at: "2026-04-02T10:00:00Z",
  },
  {
    id: "f393c901-1e4a-41c2-8c44-0c763d30e250",
    title: "Review analytics cards",
    description: "Check content hierarchy and responsiveness at tablet widths.",
    status: "in_progress",
    priority: "medium",
    project_id: projects[0].id,
    assignee_id: users[1].id,
    creator_id: users[0].id,
    due_date: "2026-04-18",
    created_at: "2026-04-03T12:00:00Z",
    updated_at: "2026-04-05T11:00:00Z",
  },
  {
    id: "f62fb4f8-a536-4388-96eb-48ae3c0f5f78",
    title: "QA task creation flow",
    description: "Verify validation copy and error recovery in the modal.",
    status: "done",
    priority: "low",
    project_id: projects[0].id,
    assignee_id: users[0].id,
    creator_id: users[1].id,
    due_date: "2026-04-10",
    created_at: "2026-04-04T09:00:00Z",
    updated_at: "2026-04-06T15:30:00Z",
  },
];

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });
const tokenFor = (user) =>
  Buffer.from(JSON.stringify({ user_id: user.id, email: user.email })).toString("base64url");

const readAuthUser = (req) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(header.slice(7), "base64url").toString("utf8"));
    return users.find((user) => user.id === payload.user_id && user.email === payload.email) || null;
  } catch {
    return null;
  }
};

const requireAuth = (req, res, next) => {
  const user = readAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: "unauthorized" });
  }

  req.user = user;
  next();
};

const projectById = (id) => projects.find((project) => project.id === id);
const taskById = (id) => tasks.find((task) => task.id === id);
const userCanAccessProject = (userId, projectId) =>
  Boolean(
    projects.find((project) => project.id === projectId && project.owner_id === userId) ||
      tasks.find((task) => task.project_id === projectId && task.assignee_id === userId)
  );

const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);
const sendValidation = (res, fields) => res.status(400).json({ error: "validation failed", fields });

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/auth/register", (req, res) => {
  const { name, email, password } = req.body || {};
  const fields = {};

  if (!name?.trim()) fields.name = "is required";
  if (!email?.trim()) fields.email = "is required";
  else if (!validateEmail(email)) fields.email = "must be a valid email";
  else if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) fields.email = "already exists";
  if (!password?.trim()) fields.password = "is required";
  else if (password.length < 6) fields.password = "must be at least 6 characters";

  if (Object.keys(fields).length) {
    return sendValidation(res, fields);
  }

  const user = { id: uuid(), name: name.trim(), email: email.toLowerCase(), password, created_at: now() };
  users.push(user);
  res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
});

app.post("/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  const fields = {};

  if (!email?.trim()) fields.email = "is required";
  if (!password?.trim()) fields.password = "is required";
  if (Object.keys(fields).length) {
    return sendValidation(res, fields);
  }

  const user = users.find((item) => item.email.toLowerCase() === email.toLowerCase());
  if (!user || user.password !== password) {
    return res.status(401).json({ error: "unauthorized" });
  }

  res.json({ token: tokenFor(user), user: publicUser(user) });
});

app.get("/projects", requireAuth, (req, res) => {
  const accessible = projects.filter((project) => userCanAccessProject(req.user.id, project.id));
  res.json({ projects: clone(accessible) });
});

app.post("/projects", requireAuth, (req, res) => {
  const { name, description = "" } = req.body || {};
  if (!name?.trim()) {
    return sendValidation(res, { name: "is required" });
  }

  const project = {
    id: uuid(),
    name: name.trim(),
    description: description.trim(),
    owner_id: req.user.id,
    created_at: now(),
  };
  projects.push(project);
  res.status(201).json(clone(project));
});

app.get("/projects/:id", requireAuth, (req, res) => {
  const project = projectById(req.params.id);
  if (!project || !userCanAccessProject(req.user.id, project.id)) {
    return res.status(404).json({ error: "not found" });
  }

  const projectTasks = tasks.filter((task) => task.project_id === project.id);
  res.json({ ...clone(project), tasks: clone(projectTasks) });
});

app.patch("/projects/:id", requireAuth, (req, res) => {
  const project = projectById(req.params.id);
  if (!project) {
    return res.status(404).json({ error: "not found" });
  }
  if (project.owner_id !== req.user.id) {
    return res.status(403).json({ error: "forbidden" });
  }

  const { name, description } = req.body || {};
  if (name !== undefined && !String(name).trim()) {
    return sendValidation(res, { name: "is required" });
  }

  if (name !== undefined) project.name = String(name).trim();
  if (description !== undefined) project.description = String(description).trim();
  res.json(clone(project));
});

app.delete("/projects/:id", requireAuth, (req, res) => {
  const projectIndex = projects.findIndex((project) => project.id === req.params.id);
  if (projectIndex === -1) {
    return res.status(404).json({ error: "not found" });
  }
  if (projects[projectIndex].owner_id !== req.user.id) {
    return res.status(403).json({ error: "forbidden" });
  }

  const projectId = projects[projectIndex].id;
  projects.splice(projectIndex, 1);
  for (let index = tasks.length - 1; index >= 0; index -= 1) {
    if (tasks[index].project_id === projectId) {
      tasks.splice(index, 1);
    }
  }

  res.status(204).send();
});

app.get("/projects/:id/tasks", requireAuth, (req, res) => {
  const project = projectById(req.params.id);
  if (!project || !userCanAccessProject(req.user.id, project.id)) {
    return res.status(404).json({ error: "not found" });
  }

  const filtered = tasks.filter((task) => {
    if (task.project_id !== project.id) return false;
    if (req.query.status && task.status !== req.query.status) return false;
    if (req.query.assignee && task.assignee_id !== req.query.assignee) return false;
    return true;
  });

  res.json({ tasks: clone(filtered) });
});

app.post("/projects/:id/tasks", requireAuth, (req, res) => {
  const project = projectById(req.params.id);
  if (!project || !userCanAccessProject(req.user.id, project.id)) {
    return res.status(404).json({ error: "not found" });
  }

  const { title, description = "", priority = "medium", assignee_id = null, due_date = null } = req.body || {};
  const fields = {};
  if (!title?.trim()) fields.title = "is required";
  if (!["low", "medium", "high"].includes(priority)) fields.priority = "must be low, medium, or high";
  if (assignee_id && !users.find((user) => user.id === assignee_id)) fields.assignee_id = "must reference a valid user";
  if (Object.keys(fields).length) {
    return sendValidation(res, fields);
  }

  const task = {
    id: uuid(),
    title: title.trim(),
    description: description.trim(),
    status: "todo",
    priority,
    project_id: project.id,
    assignee_id,
    creator_id: req.user.id,
    due_date,
    created_at: now(),
    updated_at: now(),
  };
  tasks.push(task);
  res.status(201).json(clone(task));
});

app.patch("/tasks/:id", requireAuth, (req, res) => {
  const task = taskById(req.params.id);
  if (!task || !userCanAccessProject(req.user.id, task.project_id)) {
    return res.status(404).json({ error: "not found" });
  }

  const payload = req.body || {};
  const fields = {};
  if (payload.title !== undefined && !String(payload.title).trim()) fields.title = "is required";
  if (payload.status !== undefined && !["todo", "in_progress", "done"].includes(payload.status)) fields.status = "must be todo, in_progress, or done";
  if (payload.priority !== undefined && !["low", "medium", "high"].includes(payload.priority)) fields.priority = "must be low, medium, or high";
  if (payload.assignee_id !== undefined && payload.assignee_id !== null && !users.find((user) => user.id === payload.assignee_id)) {
    fields.assignee_id = "must reference a valid user";
  }
  if (Object.keys(fields).length) {
    return sendValidation(res, fields);
  }

  ["title", "description", "status", "priority", "assignee_id", "due_date"].forEach((key) => {
    if (payload[key] !== undefined) {
      task[key] = typeof payload[key] === "string" ? payload[key].trim() : payload[key];
    }
  });
  task.updated_at = now();

  res.json(clone(task));
});

app.delete("/tasks/:id", requireAuth, (req, res) => {
  const taskIndex = tasks.findIndex((task) => task.id === req.params.id);
  if (taskIndex === -1) {
    return res.status(404).json({ error: "not found" });
  }

  const task = tasks[taskIndex];
  const project = projectById(task.project_id);
  if (!project) {
    return res.status(404).json({ error: "not found" });
  }
  if (project.owner_id !== req.user.id && task.creator_id !== req.user.id) {
    return res.status(403).json({ error: "forbidden" });
  }

  tasks.splice(taskIndex, 1);
  res.status(204).send();
});

app.get("/users", requireAuth, (_req, res) => {
  res.json({ users: users.map(publicUser) });
});

app.listen(4000, () => {
  console.log("Mock API listening on port 4000");
});

import { useEffect, useState } from "react";
import type { Task, TaskPriority, TaskStatus, User } from "../types";

type TaskModalProps = {
  isOpen: boolean;
  isSaving: boolean;
  users: User[];
  task?: Task | null;
  onClose: () => void;
  onSubmit: (values: {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    assignee_id: string | null;
    due_date: string | null;
  }) => Promise<void>;
};

type FormState = {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee_id: string;
  due_date: string;
};

const defaultState: FormState = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  assignee_id: "",
  due_date: "",
};

export function TaskModal({ isOpen, isSaving, users, task, onClose, onSubmit }: TaskModalProps) {
  const [values, setValues] = useState<FormState>(defaultState);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!task) {
      setValues(defaultState);
      setError("");
      return;
    }

    setValues({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      assignee_id: task.assignee_id ?? "",
      due_date: task.due_date ?? "",
    });
    setError("");
  }, [task, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div className="modal modal--wide" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal__header">
          <div>
            <p className="eyebrow">Task</p>
            <h3>{task ? "Edit task" : "Create task"}</h3>
          </div>
          <button className="ghost-button" onClick={onClose} type="button">
            Close
          </button>
        </div>

        <form
          className="form-grid"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!values.title.trim()) {
              setError("Task title is required.");
              return;
            }
            setError("");
            await onSubmit({
              title: values.title.trim(),
              description: values.description.trim(),
              status: values.status,
              priority: values.priority,
              assignee_id: values.assignee_id || null,
              due_date: values.due_date || null,
            });
          }}
        >
          <label className="field">
            <span>Title</span>
            <input
              value={values.title}
              onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
              placeholder="Design homepage"
            />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea
              rows={4}
              value={values.description}
              onChange={(event) =>
                setValues((current) => ({ ...current, description: event.target.value }))
              }
              placeholder="Add details, acceptance criteria, or notes"
            />
          </label>

          <div className="form-grid form-grid--compact">
            <label className="field">
              <span>Status</span>
              <select
                value={values.status}
                onChange={(event) =>
                  setValues((current) => ({ ...current, status: event.target.value as TaskStatus }))
                }
              >
                <option value="todo">Todo</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </label>

            <label className="field">
              <span>Priority</span>
              <select
                value={values.priority}
                onChange={(event) =>
                  setValues((current) => ({ ...current, priority: event.target.value as TaskPriority }))
                }
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="field">
              <span>Assignee</span>
              <select
                value={values.assignee_id}
                onChange={(event) =>
                  setValues((current) => ({ ...current, assignee_id: event.target.value }))
                }
              >
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Due date</span>
              <input
                type="date"
                value={values.due_date}
                onChange={(event) => setValues((current) => ({ ...current, due_date: event.target.value }))}
              />
            </label>
          </div>

          {error ? <p className="form-error">{error}</p> : null}
          <button className="primary-button" disabled={isSaving} type="submit">
            {isSaving ? "Saving..." : task ? "Update task" : "Create task"}
          </button>
        </form>
      </div>
    </div>
  );
}


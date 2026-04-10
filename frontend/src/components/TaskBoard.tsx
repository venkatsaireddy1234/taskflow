import type { Task, TaskStatus, User } from "../types";

const statusLabels: Record<TaskStatus, string> = {
  todo: "Todo",
  in_progress: "In progress",
  done: "Done",
};

export function TaskBoard({
  tasks,
  users,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  tasks: Task[];
  users: User[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => Promise<void>;
  onStatusChange: (taskId: string, status: TaskStatus) => Promise<void>;
}) {
  const userMap = new Map(users.map((user) => [user.id, user.name]));

  return (
    <div className="task-board">
      {(["todo", "in_progress", "done"] as TaskStatus[]).map((status) => {
        const columnTasks = tasks.filter((task) => task.status === status);

        return (
          <section className="task-column" key={status}>
            <div className="task-column__header">
              <div>
                <p className="eyebrow">Status</p>
                <h3>{statusLabels[status]}</h3>
              </div>
              <span className="chip">{columnTasks.length}</span>
            </div>

            {columnTasks.length ? (
              <div className="task-list">
                {columnTasks.map((task) => (
                  <article className="task-card" key={task.id}>
                    <div className="task-card__header">
                      <div>
                        <h4>{task.title}</h4>
                        <p>{task.description || "No description added yet."}</p>
                      </div>
                      <span className={`priority-badge priority-badge--${task.priority}`}>{task.priority}</span>
                    </div>

                    <div className="task-meta">
                      <span>Assignee: {task.assignee_id ? userMap.get(task.assignee_id) ?? "Unknown" : "Unassigned"}</span>
                      <span>Due: {task.due_date ? new Date(task.due_date).toLocaleDateString() : "No deadline"}</span>
                    </div>

                    <div className="task-actions">
                      <select
                        aria-label={`Change status for ${task.title}`}
                        className="inline-select"
                        value={task.status}
                        onChange={(event) => onStatusChange(task.id, event.target.value as TaskStatus)}
                      >
                        <option value="todo">Todo</option>
                        <option value="in_progress">In progress</option>
                        <option value="done">Done</option>
                      </select>
                      <button className="ghost-button" onClick={() => onEdit(task)} type="button">
                        Edit
                      </button>
                      <button className="danger-button" onClick={() => void onDelete(task.id)} type="button">
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state empty-state--small">
                <p>No tasks in this column yet.</p>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}


import { memo } from "react";

function TaskCard({
  task,
  assigneeName,
  isDraggable,
  onDragStart,
  onDragEnd,
  onEdit,
  canEdit,
  onRestrictedAction
}) {
  return (
    <article
      className={`task-card priority-${task.priority.toLowerCase()}${isDraggable ? "" : " task-card-disabled"}`}
      draggable
      onDragStart={(event) => onDragStart(event, task)}
      onDragEnd={onDragEnd}
    >
      <div className="task-card__header">
        <h4>{task.title}</h4>
        <span className="badge">{task.priority}</span>
      </div>

      <dl className="task-card__meta">
        <div>
          <dt>Assignee</dt>
          <dd>{assigneeName || "Не назначен"}</dd>
        </div>
        <div>
          <dt>Created</dt>
          <dd>{new Date(task.createdAt).toLocaleDateString()}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{task.status}</dd>
        </div>
      </dl>

      {!isDraggable ? (
        <button
          className="button button-ghost task-card__hint"
          type="button"
          onClick={onRestrictedAction}
        >
          Нет прав на перенос
        </button>
      ) : null}

      <button
        className="button button-secondary task-card__button"
        type="button"
        onClick={onEdit}
        disabled={!canEdit}
      >
          Edit
      </button>
    </article>
  );
}

export default memo(TaskCard);

import { useState } from "react";
import TaskCard from "./TaskCard";

export default function Column({
  status,
  tasks,
  usersMap,
  onDropTask,
  onDragStart,
  onDragEnd,
  canMoveTask,
  onEditTask,
  canEditTask,
  isDragActive,
  onRestrictedTaskMove
}) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (event) => {
    // Без preventDefault браузер не разрешает drop на колонку
    event.preventDefault();
    if (isDragActive) {
      setIsDragOver(true);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/plain");
    setIsDragOver(false);
    onDropTask(taskId, status);
  };

  const handleDragEnter = (event) => {
    event.preventDefault();

    if (isDragActive) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (event) => {
    if (event.currentTarget.contains(event.relatedTarget)) {
      return;
    }

    setIsDragOver(false);
  };

  return (
    <section
      className={`column ${isDragOver ? "column-dragover" : ""}`}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <header className="column__header">
        <h3>{status}</h3>
        <span className="column__count">{tasks.length}</span>
      </header>

      <div className="column__body">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            assigneeName={usersMap[task.assignedTo]?.name}
            isDraggable={canMoveTask(task)}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onEdit={() => onEditTask(task)}
            canEdit={canEditTask(task)}
            onRestrictedAction={() => onRestrictedTaskMove?.(task)}
          />
        ))}

        {tasks.length === 0 ? <p className="column__empty">Нет задач в этой колонке.</p> : null}
      </div>
    </section>
  );
}

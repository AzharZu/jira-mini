import { useCallback, useMemo, useState } from "react";
import Column from "./Column";

const STATUSES = ["Todo", "In Progress", "Done"];

export default function KanbanBoard({
  tasks,
  users,
  onMoveTask,
  onEditTask,
  canMoveTask,
  canEditTask,
  onRestrictedTaskMove
}) {
  const [draggedTaskId, setDraggedTaskId] = useState(null);

  const usersMap = useMemo(
    () =>
      users.reduce((accumulator, user) => {
        accumulator[user.id] = user;
        return accumulator;
      }, {}),
    [users]
  );

  const columns = useMemo(
    () =>
      STATUSES.map((status) => ({
        status,
        tasks: tasks.filter((task) => task.status === status)
      })),
    [tasks]
  );

  const handleDragStart = useCallback(
    (event, task) => {
      if (!canMoveTask(task)) {
        event.preventDefault();
        onRestrictedTaskMove?.(task);
        return;
      }

      event.dataTransfer.setData("text/plain", task.id);
      event.dataTransfer.effectAllowed = "move";
      setDraggedTaskId(task.id);
    },
    [canMoveTask, onRestrictedTaskMove]
  );

  const handleDragEnd = useCallback(() => {
    setDraggedTaskId(null);
  }, []);

  const handleDropTask = useCallback(
    (droppedTaskId, nextStatus) => {
      const taskId = droppedTaskId || draggedTaskId;

      if (!taskId) {
        return;
      }

      const draggedTask = tasks.find((task) => task.id === taskId);

      if (!draggedTask || draggedTask.status === nextStatus) {
        setDraggedTaskId(null);
        return;
      }

      onMoveTask(draggedTask, nextStatus);
      setDraggedTaskId(null);
    },
    [draggedTaskId, onMoveTask, tasks]
  );

  return (
    <div className="kanban-board">
      {columns.map((column) => (
        <Column
          key={column.status}
          status={column.status}
          tasks={column.tasks}
          usersMap={usersMap}
          onDropTask={handleDropTask}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          canMoveTask={canMoveTask}
          onEditTask={onEditTask}
          canEditTask={canEditTask}
          isDragActive={Boolean(draggedTaskId)}
          onRestrictedTaskMove={onRestrictedTaskMove}
        />
      ))}
    </div>
  );
}

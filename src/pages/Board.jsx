import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useToast } from "../app/providers";
import KanbanBoard from "../components/KanbanBoard";
import PageHeader from "../components/PageHeader";
import ProjectTabs from "../components/ProjectTabs";
import SearchBar from "../components/SearchBar";
import Skeleton from "../components/Skeleton";
import TaskModal from "../components/TaskModal";
import { useAuth } from "../hooks/useAuth";
import { useDebounce } from "../hooks/useDebounce";
import { useProjects } from "../hooks/useProjects";
import {
  canAccessProject,
  canCreateTask,
  canEditTask,
  canMoveTask
} from "../utils/access";

export default function Board() {
  const { projectId } = useParams();
  const toast = useToast();
  const { user, role, users } = useAuth();
  const { projects, createTask, updateTask, moveTask, assignUser } = useProjects();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    setLoading(true);
    setSearch("");
    setPriorityFilter("All");
    setEditingTask(null);
    setIsTaskModalOpen(false);

    const timeoutId = window.setTimeout(() => {
      setLoading(false);
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      setSearch("");
      setPriorityFilter("All");
      setEditingTask(null);
      setIsTaskModalOpen(false);
    };
  }, [projectId]);

  const project = useMemo(
    () => projects.find((item) => item.id === projectId) ?? null,
    [projectId, projects]
  );

  const hasAccess = canAccessProject(project, user?.id, role);
  const tasks = project?.tasks ?? [];

  const projectUsers = useMemo(
    () => users.filter((member) => project?.members.includes(member.id)),
    [project?.members, users]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchesPriority = priorityFilter === "All" || task.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    });
  }, [debouncedSearch, priorityFilter, tasks]);

  const boardStats = useMemo(
    () => ({
      total: tasks.length,
      todo: tasks.filter((task) => task.status === "Todo").length,
      progress: tasks.filter((task) => task.status === "In Progress").length,
      done: tasks.filter((task) => task.status === "Done").length,
      shown: filteredTasks.length
    }),
    [filteredTasks.length, tasks]
  );

  const hasTaskCreationRights = canCreateTask(role);

  const hasMoveRights = useCallback(
    (task) => canMoveTask(task, user?.id, role),
    [role, user?.id]
  );

  const hasEditRights = useCallback(
    (task) => canEditTask(role) && Boolean(task),
    [role]
  );

  const openCreateTaskModal = useCallback(() => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  }, []);

  const closeTaskModal = useCallback(() => {
    setEditingTask(null);
    setIsTaskModalOpen(false);
  }, []);

  const handleEditTask = useCallback((task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  }, []);

  const handleMoveTask = useCallback(
    (task, nextStatus) => {
      const result = moveTask(projectId, task.id, nextStatus);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(`Статус "${task.title}" обновлён`);
    },
    [moveTask, projectId, toast]
  );

  const handleRestrictedMove = useCallback(() => {
    toast.error("Developer может перемещать только свои задачи");
  }, [toast]);

  const handleSubmitTask = useCallback(
    (form) => {
      if (editingTask) {
        if (editingTask.assignedTo !== form.assignedTo) {
          const assignmentResult = assignUser(projectId, editingTask.id, form.assignedTo);

          if (!assignmentResult.success) {
            toast.error(assignmentResult.message);
            return;
          }
        }

        const result = updateTask(projectId, editingTask.id, {
          title: form.title,
          description: form.description,
          priority: form.priority,
          status: form.status
        });

        if (!result.success) {
          toast.error(result.message);
          return;
        }

        toast.success("Задача обновлена");
        closeTaskModal();
        return;
      }

      const result = createTask(projectId, form);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success("Задача создана");
      closeTaskModal();
    },
    [assignUser, closeTaskModal, createTask, editingTask, projectId, toast, updateTask]
  );

  if (loading) {
    return <Skeleton type="page" rows={7} />;
  }

  if (project && !hasAccess) {
    return <Navigate to="/forbidden" replace state={{ from: `/projects/${projectId}/board` }} />;
  }

  if (!project) {
    return (
      <section className="page-stack">
        <h1>Проект не найден</h1>
      </section>
    );
  }

  return (
    <section className="page-stack board-page">
      <PageHeader
        eyebrow="Board"
        title={project.name}
        description="Поиск, фильтры и канбан-доска с ограничениями по ролям."
        actions={
          <div className="board-header-actions">
            <SearchBar
              searchValue={search}
              onSearchChange={setSearch}
              priorityFilter={priorityFilter}
              onPriorityChange={setPriorityFilter}
            />
            <button
              className="button button-primary"
              type="button"
              onClick={openCreateTaskModal}
              disabled={!hasTaskCreationRights}
              title={
                hasTaskCreationRights
                  ? "Создать задачу"
                  : "Только Admin и Manager могут создавать задачи"
              }
            >
              New Task
            </button>
          </div>
        }
      />

      <ProjectTabs projectId={projectId} />

      <div className="overview-grid overview-grid-compact">
        <article className="stat-card">
          <span>Всего задач</span>
          <strong>{boardStats.total}</strong>
        </article>
        <article className="stat-card">
          <span>Todo</span>
          <strong>{boardStats.todo}</strong>
        </article>
        <article className="stat-card">
          <span>In Progress</span>
          <strong>{boardStats.progress}</strong>
        </article>
        <article className="stat-card">
          <span>Done</span>
          <strong>{boardStats.done}</strong>
        </article>
        <article className="stat-card">
          <span>Показано</span>
          <strong>{boardStats.shown}</strong>
        </article>
      </div>

      <div className="inline-alert inline-alert-muted">
        <strong>Drag and drop:</strong> Developer может перемещать только свои задачи. Admin и
        Manager управляют всей доской.
      </div>

      <KanbanBoard
        tasks={filteredTasks}
        users={projectUsers}
        onMoveTask={handleMoveTask}
        onEditTask={handleEditTask}
        canMoveTask={hasMoveRights}
        canEditTask={hasEditRights}
        onRestrictedTaskMove={handleRestrictedMove}
      />

      <TaskModal
        isOpen={isTaskModalOpen}
        initialTask={editingTask}
        users={projectUsers}
        onClose={closeTaskModal}
        onSubmit={handleSubmitTask}
        canAssignUsers={hasTaskCreationRights}
      />
    </section>
  );
}

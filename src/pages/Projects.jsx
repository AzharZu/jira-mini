import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../app/providers";
import PageHeader from "../components/PageHeader";
import ProjectModal from "../components/ProjectModal";
import Skeleton from "../components/Skeleton";
import { useAuth } from "../hooks/useAuth";
import { useProjects } from "../hooks/useProjects";
import { canAccessProject, canManageProjects } from "../utils/access";

export default function Projects() {
  const navigate = useNavigate();
  const toast = useToast();
  const { role, user, users } = useAuth();
  const { projects, createProject, deleteProject, updateProject } = useProjects();
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const canManage = canManageProjects(role);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setLoading(false);
    }, 280);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, []);

  const projectCards = useMemo(
    () =>
      projects
        .filter((project) => canAccessProject(project, user?.id, role))
        .map((project) => ({
          ...project,
          membersCount: project.members.length,
          tasksCount: project.tasks.length,
          todoCount: project.tasks.filter((task) => task.status === "Todo").length,
          progressCount: project.tasks.filter((task) => task.status === "In Progress").length,
          doneCount: project.tasks.filter((task) => task.status === "Done").length
        })),
    [projects, role, user?.id]
  );

  const openCreateModal = useCallback(() => {
    setEditingProject(null);
    setIsModalOpen(true);
  }, []);

  const openEditModal = useCallback((project) => {
    setEditingProject(project);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setEditingProject(null);
    setIsModalOpen(false);
  }, []);

  const handleSubmitProject = useCallback(
    (form) => {
      const result = editingProject
        ? updateProject(editingProject.id, form)
        : createProject(form);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(editingProject ? "Проект обновлён" : "Проект создан");
      closeModal();
    },
    [closeModal, createProject, editingProject, toast, updateProject]
  );

  const handleDeleteProject = useCallback(
    (projectId) => {
      if (!window.confirm("Удалить проект вместе со всеми задачами?")) {
        return;
      }

      const result = deleteProject(projectId);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success("Проект удалён");
    },
    [deleteProject, toast]
  );

  if (loading) {
    return <Skeleton type="page" rows={6} />;
  }

  return (
    <section className="page-stack projects-page">
      <PageHeader
        eyebrow="Projects"
        title="Проекты"
        description="Единый каталог рабочих пространств. Admin управляет проектами, остальные работают в доступных."
        actions={
          <button
            className="button button-primary"
            type="button"
            onClick={openCreateModal}
            disabled={!canManage}
            title={canManage ? "Создать новый проект" : "Только Admin может создавать проекты"}
          >
            Create Project
          </button>
        }
      />

      <div className="overview-grid overview-grid-compact">
        <article className="stat-card">
          <span>Доступные проекты</span>
          <strong>{projectCards.length}</strong>
        </article>
        <article className="stat-card">
          <span>Все задачи</span>
          <strong>{projectCards.reduce((sum, project) => sum + project.tasksCount, 0)}</strong>
        </article>
        <article className="stat-card">
          <span>Участники</span>
          <strong>{projectCards.reduce((sum, project) => sum + project.membersCount, 0)}</strong>
        </article>
      </div>

      <div className="project-grid">
        {projectCards.map((project) => (
          <article
            key={project.id}
            className="project-card project-card-clickable"
            role="button"
            tabIndex={0}
            onClick={() => navigate(`/projects/${project.id}`)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                navigate(`/projects/${project.id}`);
              }
            }}
          >
            <div className="project-card__top">
              <div>
                <h2>{project.name}</h2>
                <p>{project.description}</p>
              </div>
              <span className="project-date">{new Date(project.createdAt).toLocaleDateString()}</span>
            </div>

            <div className="project-card__meta">
              <span className="badge">{project.membersCount} members</span>
              <span className="badge badge-muted">{project.tasksCount} tasks</span>
            </div>

            <div className="project-stats">
              <div className="project-stat">
                <span>Todo</span>
                <strong>{project.todoCount}</strong>
              </div>
              <div className="project-stat">
                <span>In Progress</span>
                <strong>{project.progressCount}</strong>
              </div>
              <div className="project-stat">
                <span>Done</span>
                <strong>{project.doneCount}</strong>
              </div>
            </div>

            <div className="project-card__footer">
              <div className="card-actions">
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    navigate(`/projects/${project.id}`);
                  }}
                >
                  Details
                </button>
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    navigate(`/projects/${project.id}/board`);
                  }}
                >
                  Board
                </button>
                <button
                  className="button button-ghost"
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    navigate(`/projects/${project.id}/settings`);
                  }}
                >
                  Settings
                </button>
              </div>

              <div className="card-actions">
                <button
                  className="button button-ghost"
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    openEditModal(project);
                  }}
                  disabled={!canManage}
                >
                  Edit
                </button>
                <button
                  className="button button-danger"
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    handleDeleteProject(project.id);
                  }}
                  disabled={!canManage}
                >
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}

        {projectCards.length === 0 ? (
          <article className="empty-state">
            <h2>Пока нет доступных проектов</h2>
            <p>
              {canManage
                ? "Создайте первый проект и добавьте в него участников."
                : "Попросите Admin добавить вас в проект."}
            </p>
            <button
              className="button button-primary"
              type="button"
              onClick={openCreateModal}
              disabled={!canManage}
            >
              Create Project
            </button>
          </article>
        ) : null}
      </div>

      <ProjectModal
        isOpen={isModalOpen}
        initialProject={editingProject}
        users={users}
        onClose={closeModal}
        onSubmit={handleSubmitProject}
      />
    </section>
  );
}

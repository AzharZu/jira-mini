import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import ProjectTabs from "../components/ProjectTabs";
import Skeleton from "../components/Skeleton";
import { useAuth } from "../hooks/useAuth";
import { useProjects } from "../hooks/useProjects";
import { canAccessProject } from "../utils/access";

export default function ProjectDetails() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const { user, users, role } = useAuth();
  const { projects } = useProjects();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setLoading(false);
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [projectId]);

  const project = useMemo(
    () => projects.find((item) => item.id === projectId) ?? null,
    [projectId, projects]
  );

  const hasAccess = canAccessProject(project, user?.id, role);

  const members = useMemo(
    () => users.filter((member) => project?.members.includes(member.id)),
    [project?.members, users]
  );

  const taskStats = useMemo(() => {
    const tasks = project?.tasks ?? [];

    return {
      total: tasks.length,
      members: members.length,
      todo: tasks.filter((task) => task.status === "Todo").length,
      progress: tasks.filter((task) => task.status === "In Progress").length,
      done: tasks.filter((task) => task.status === "Done").length
    };
  }, [members.length, project?.tasks]);

  if (loading) {
    return <Skeleton type="page" rows={6} />;
  }

  if (project && !hasAccess) {
    return <Navigate to="/forbidden" replace state={{ from: `/projects/${projectId}` }} />;
  }

  if (!project) {
    return (
      <section className="page-stack">
        <h1>Проект не найден</h1>
        <button className="button button-primary" type="button" onClick={() => navigate("/projects")}>
          Вернуться к проектам
        </button>
      </section>
    );
  }

  return (
    <section className="page-stack">
      <PageHeader
        eyebrow="Project"
        title={project.name}
        description={project.description}
        actions={
          <div className="card-actions">
            <button
              className="button button-secondary"
              type="button"
              onClick={() => navigate(`/projects/${projectId}/board`)}
            >
              Open board
            </button>
            <button
              className="button button-primary"
              type="button"
              onClick={() => navigate(`/projects/${projectId}/settings`)}
            >
              Open settings
            </button>
          </div>
        }
      />

      <ProjectTabs projectId={projectId} />

      <div className="overview-grid">
        <article className="stat-card">
          <span>Members</span>
          <strong>{taskStats.members}</strong>
        </article>
        <article className="stat-card">
          <span>Tasks</span>
          <strong>{taskStats.total}</strong>
        </article>
        <article className="stat-card">
          <span>Todo</span>
          <strong>{taskStats.todo}</strong>
        </article>
        <article className="stat-card">
          <span>Done</span>
          <strong>{taskStats.done}</strong>
        </article>
      </div>

      <div className="details-grid">
        <article className="panel">
          <div className="panel-header-inline">
            <div>
              <h2>Members</h2>
              <p className="section-copy">Кто работает в текущем проекте.</p>
            </div>
          </div>

          <div className="stack-list">
            {members.map((member) => (
              <div key={member.id} className="member-row">
                <strong>{member.name}</strong>
                <span>{member.role}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel-header-inline">
            <div>
              <h2>Tasks by status</h2>
              <p className="section-copy">Краткий прогресс по доске и последние задачи.</p>
            </div>
          </div>

          <div className="project-status-summary">
            <div className="project-status-summary__item">
              <span>Todo</span>
              <strong>{taskStats.todo}</strong>
            </div>
            <div className="project-status-summary__item">
              <span>In Progress</span>
              <strong>{taskStats.progress}</strong>
            </div>
            <div className="project-status-summary__item">
              <span>Done</span>
              <strong>{taskStats.done}</strong>
            </div>
          </div>

          <div className="stack-list">
            {project.tasks.slice(0, 4).map((task) => (
              <div key={task.id} className="member-row">
                <strong>{task.title}</strong>
                <span>
                  {task.priority} · {task.status}
                </span>
              </div>
            ))}

            {project.tasks.length === 0 ? (
              <div className="list-link static-row">
                <strong>Задач пока нет</strong>
                <span>Перейдите на доску, чтобы создать первую задачу.</span>
              </div>
            ) : null}
          </div>
        </article>
      </div>
    </section>
  );
}

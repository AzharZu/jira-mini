import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import Skeleton from "../components/Skeleton";
import { useAuth } from "../hooks/useAuth";
import { useProjects } from "../hooks/useProjects";
import { canAccessProject, canCreateTask, canManageProjects } from "../utils/access";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const { projects } = useProjects();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setLoading(false);
    }, 320);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, []);

  const visibleProjects = useMemo(
    () => projects.filter((project) => canAccessProject(project, user?.id, role)),
    [projects, role, user?.id]
  );

  const metrics = useMemo(() => {
    const allTasks = visibleProjects.flatMap((project) => project.tasks);

    return {
      projects: visibleProjects.length,
      tasks: allTasks.length,
      inProgress: allTasks.filter((task) => task.status === "In Progress").length,
      done: allTasks.filter((task) => task.status === "Done").length,
      assignedToMe: allTasks.filter((task) => task.assignedTo === user?.id).length
    };
  }, [user?.id, visibleProjects]);

  const recentProjects = useMemo(() => visibleProjects.slice(0, 4), [visibleProjects]);

  if (loading) {
    return <Skeleton type="page" rows={6} />;
  }

  return (
    <section className="page-stack dashboard-page">
      <PageHeader
        eyebrow="Dashboard"
        title={`Здравствуйте, ${user?.name}`}
        description={`Роль: ${role}. Здесь быстрый срез по проектам, задачам и доступным действиям.`}
        actions={
          <button className="button button-primary" type="button" onClick={() => navigate("/projects")}>
            Открыть проекты
          </button>
        }
      />

      <div className="overview-grid">
        <article className="stat-card">
          <span>Проекты</span>
          <strong>{metrics.projects}</strong>
        </article>
        <article className="stat-card">
          <span>Задачи</span>
          <strong>{metrics.tasks}</strong>
        </article>
        <article className="stat-card">
          <span>В работе</span>
          <strong>{metrics.inProgress}</strong>
        </article>
        <article className="stat-card">
          <span>Назначено мне</span>
          <strong>{metrics.assignedToMe}</strong>
        </article>
      </div>

      <div className="dashboard-grid">
        <article className="panel panel-tight">
          <div className="panel-header-inline">
            <div>
              <h2>Ваши права</h2>
              <p className="section-copy">RBAC влияет на действия, а не на дубли страниц.</p>
            </div>
          </div>

          <div className="stack-list">
            <div className="list-link static-row">
              <strong>Projects</strong>
              <span>
                {canManageProjects(role)
                  ? "   Создавайте, редактируйте и удаляйте проекты."
                  : "   Можно открывать только доступные проекты."}
              </span>
            </div>
            <div className="list-link static-row">
              <strong>Board</strong>
              <span>
                {canCreateTask(role)
                  ? "   Можно создавать задачи, менять статусы и назначать исполнителей."
                  : "   Можно двигать только собственные задачи между колонками."}
              </span>
            </div>
            <div className="list-link static-row">
              <strong>Settings</strong>
              <span>
                {canManageProjects(role)
                  ? "   Открыт доступ к участникам, ролям и проектным настройкам."
                  : "   Административные секции защищены"}
              </span>
            </div>
          </div>
        </article>

        <article className="panel panel-tight">
          <div className="panel-header-inline">
            <div>
              <h2>Последние проекты</h2>
              <p className="section-copy">Только пространства, в которых вы участвуете.</p>
            </div>
            <button className="button button-secondary" type="button" onClick={() => navigate("/projects")}>
              Все проекты
            </button>
          </div>

          <div className="stack-list">
            {recentProjects.map((project) => (
              <Link key={project.id} className="list-link" to={`/projects/${project.id}`}>
                <strong>{project.name}</strong>
                <span>
                  {project.tasks.length} задач · {project.members.length} участников
                </span>
              </Link>
            ))}

            {recentProjects.length === 0 ? (
              <div className="list-link static-row">
                <strong>Пока пусто</strong>
                <span>Откройте Projects и начните с первого рабочего пространства.</span>
              </div>
            ) : null}
          </div>
        </article>
      </div>
    </section>
  );
}

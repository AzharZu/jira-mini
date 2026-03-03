import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useToast } from "../app/providers";
import Forbidden from "../components/Forbidden";
import PageHeader from "../components/PageHeader";
import ProjectModal from "../components/ProjectModal";
import ProjectTabs from "../components/ProjectTabs";
import Skeleton from "../components/Skeleton";
import { useAuth } from "../hooks/useAuth";
import { useProjects } from "../hooks/useProjects";
import { canAccessProject, canManageSettings } from "../utils/access";

export default function Settings() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const toast = useToast();
  const { role, user, users, updateUserRole, deleteUser } = useAuth();
  const {
    projects,
    updateProject,
    deleteProject,
    addProjectMemberByEmail,
    removeProjectMember,
    cleanupDeletedUserReferences
  } = useProjects();
  const [loading, setLoading] = useState(true);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [memberEmail, setMemberEmail] = useState("");

  useEffect(() => {
    setLoading(true);
    setIsProjectModalOpen(false);
    setMemberEmail("");

    const timeoutId = window.setTimeout(() => {
      setLoading(false);
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      setIsProjectModalOpen(false);
      setMemberEmail("");
    };
  }, [projectId]);

  const project = useMemo(
    () => projects.find((item) => item.id === projectId) ?? null,
    [projectId, projects]
  );

  const hasAccess = canAccessProject(project, user?.id, role);
  const isAdmin = canManageSettings(role);

  const projectMembers = useMemo(
    () => users.filter((member) => project?.members.includes(member.id)),
    [project?.members, users]
  );

  const projectOwner = useMemo(
    () => users.find((managedUser) => managedUser.id === project?.ownerId) ?? null,
    [project?.ownerId, users]
  );

  const handleSaveProject = useCallback(
    (form) => {
      const result = updateProject(projectId, form);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success("Настройки проекта обновлены");
      setIsProjectModalOpen(false);
    },
    [projectId, toast, updateProject]
  );

  const handleRoleChange = useCallback(
    (userId, nextRole) => {
      const result = updateUserRole(userId, nextRole);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success("Роль пользователя обновлена");
    },
    [toast, updateUserRole]
  );

  const handleAddMember = useCallback(() => {
    const result = addProjectMemberByEmail(projectId, memberEmail);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success("Участник добавлен в проект");
    setMemberEmail("");
  }, [addProjectMemberByEmail, memberEmail, projectId, toast]);

  const handleRemoveMember = useCallback(
    (memberId) => {
      const result = removeProjectMember(projectId, memberId);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success("Участник удалён из проекта");
    },
    [projectId, removeProjectMember, toast]
  );

  const handleDeleteUser = useCallback(
    (userId) => {
      if (!window.confirm("Удалить пользователя из системы?")) {
        return;
      }

      const deleteResult = deleteUser(userId);

      if (!deleteResult.success) {
        toast.error(deleteResult.message);
        return;
      }

      const cleanupResult = cleanupDeletedUserReferences(userId);

      if (!cleanupResult.success) {
        toast.error(cleanupResult.message);
        return;
      }

      toast.success("Пользователь удалён и ссылки в проектах очищены");
    },
    [cleanupDeletedUserReferences, deleteUser, toast]
  );

  const handleDeleteCurrentProject = useCallback(() => {
    if (!window.confirm("Удалить проект без возможности восстановления?")) {
      return;
    }

    const result = deleteProject(projectId);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success("Проект удалён");
    navigate("/projects", { replace: true });
  }, [deleteProject, navigate, projectId, toast]);

  if (loading) {
    return <Skeleton type="page" rows={6} />;
  }

  if (project && !hasAccess) {
    return <Navigate to="/forbidden" replace state={{ from: `/projects/${projectId}/settings` }} />;
  }

  if (!project) {
    return (
      <section className="page-stack">
        <h1>Проект не найден</h1>
      </section>
    );
  }

  return (
    <section className="page-stack settings-page">
      <PageHeader
        eyebrow="Settings"
        title={`${project.name} settings`}
        description="Управление участниками, пользователями и параметрами проекта с учётом RBAC."
        actions={
          <button
            className="button button-primary"
            type="button"
            onClick={() => setIsProjectModalOpen(true)}
            disabled={!isAdmin}
            title={isAdmin ? "Редактировать проект" : "Только Admin может менять проект"}
          >
            Edit Project
          </button>
        }
      />

      <ProjectTabs projectId={projectId} />

      <div className="settings-grid">
        <article className="panel panel-tight">
          <div className="panel-header-inline">
            <div>
              <h2>Members</h2>
              <p className="section-copy">Добавление и удаление участников проекта.</p>
            </div>
          </div>

          {isAdmin ? (
            <>
              <div className="inline-form inline-form-compact">
                <input
                  type="email"
                  value={memberEmail}
                  onChange={(event) => setMemberEmail(event.target.value)}
                  placeholder="user@email.com"
                />
                <button className="button button-primary" type="button" onClick={handleAddMember}>
                  Add member
                </button>
              </div>

              <div className="stack-list">
                {projectMembers.map((member) => (
                  <div key={member.id} className="member-row member-row-compact">
                    <span>
                      <strong>{member.name}</strong>
                      <small>{member.email}</small>
                    </span>
                    <div className="settings-row-actions">
                      <span>{member.role}</span>
                      <button
                        className="button button-ghost"
                        type="button"
                        onClick={() => handleRemoveMember(member.id)}
                        disabled={member.id === project.ownerId}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <Forbidden
              compact
              actionTo={null}
              heading="Управление участниками недоступно"
              description="Эта секция открыта только для Admin."
            />
          )}
        </article>

        <article className="panel panel-tight">
          <div className="panel-header-inline">
            <div>
              <h2>User Management</h2>
              <p className="section-copy">Смена ролей и удаление пользователей системы.</p>
            </div>
          </div>

          {isAdmin ? (
            <div className="stack-list">
              {users.map((managedUser) => (
                <div key={managedUser.id} className="user-management-row user-management-row-compact">
                  <span>
                    <strong>{managedUser.name}</strong>
                    <small>{managedUser.email}</small>
                  </span>

                  <div className="settings-row-actions">
                    <select
                      value={managedUser.role}
                      onChange={(event) => handleRoleChange(managedUser.id, event.target.value)}
                    >
                      <option value="Admin">Admin</option>
                      <option value="Manager">Manager</option>
                      <option value="Developer">Developer</option>
                    </select>

                    <button
                      className="button button-danger"
                      type="button"
                      onClick={() => handleDeleteUser(managedUser.id)}
                      disabled={managedUser.id === user?.id}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Forbidden
              compact
              actionTo={null}
              heading="Управление пользователями недоступно"
              description="Изменять роли и удалять пользователей может только Admin."
            />
          )}
        </article>

        <article className="panel panel-tight">
          <div className="panel-header-inline">
            <div>
              <h2>Project</h2>
              <p className="section-copy">Редактирование ключевых данных и удаление проекта.</p>
            </div>
          </div>

          <div className="project-settings-summary">
            <div className="project-settings-summary__item">
              <span>Owner</span>
              <strong>{projectOwner?.name || "Не найден"}</strong>
            </div>
            <div className="project-settings-summary__item">
              <span>Members</span>
              <strong>{project.members.length}</strong>
            </div>
            <div className="project-settings-summary__item">
              <span>Tasks</span>
              <strong>{project.tasks.length}</strong>
            </div>
          </div>

          {isAdmin ? (
            <div className="card-actions">
              <button
                className="button button-secondary"
                type="button"
                onClick={() => setIsProjectModalOpen(true)}
              >
                Edit project
              </button>
              <button className="button button-danger" type="button" onClick={handleDeleteCurrentProject}>
                Delete project
              </button>
            </div>
          ) : (
            <Forbidden
              compact
              actionTo={null}
              heading="Изменение проекта недоступно"
              description="Параметры проекта и его удаление доступны только Admin."
            />
          )}
        </article>
      </div>

      <ProjectModal
        isOpen={isProjectModalOpen}
        initialProject={project}
        users={users}
        onClose={() => setIsProjectModalOpen(false)}
        onSubmit={handleSaveProject}
      />
    </section>
  );
}

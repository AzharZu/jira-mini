import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext";
import { useLocalStorage } from "../hooks/useLocalStorage";

export const ProjectContext = createContext(null);

const initialProjects = [
  {
    id: "project-1",
    name: "Website Redesign",
    description: "Пересобрать маркетинговый сайт и упростить onboarding для новых клиентов.",
    ownerId: "admin-1",
    createdAt: "2026-03-01T09:00:00.000Z",
    members: ["admin-1", "manager-1", "developer-1"],
    tasks: [
      {
        id: "task-1",
        title: "Собрать карту экранов",
        description: "Подготовить список всех страниц и точек входа в продукт.",
        priority: "High",
        assignedTo: "manager-1",
        status: "Todo",
        createdAt: "2026-03-01T09:10:00.000Z"
      },
      {
        id: "task-2",
        title: "Сверстать новый hero block",
        description: "Сделать адаптивный hero с понятным ценностным предложением.",
        priority: "Medium",
        assignedTo: "developer-1",
        status: "In Progress",
        createdAt: "2026-03-01T10:00:00.000Z"
      },
      {
        id: "task-3",
        title: "Проверить тексты CTA",
        description: "Согласовать формулировки кнопок и триггеров конверсии.",
        priority: "Low",
        assignedTo: "developer-1",
        status: "Done",
        createdAt: "2026-03-01T11:20:00.000Z"
      }
    ]
  }
];

function fail(message) {
  return {
    success: false,
    message
  };
}

function sanitizeMemberIds(memberIds, users, ownerId) {
  const validUserIds = new Set(users.map((item) => item.id));

  return [...new Set([ownerId, ...memberIds.filter((memberId) => validUserIds.has(memberId))])];
}

function unassignRemovedMembers(tasks, nextMembers) {
  const allowedMembers = new Set(nextMembers);

  return tasks.map((task) => {
    if (!task.assignedTo || allowedMembers.has(task.assignedTo)) {
      return task;
    }

    return {
      ...task,
      assignedTo: null
    };
  });
}

function hasProjectAccess(project, role, userId) {
  if (!project || !userId) {
    return false;
  }

  return role === "Admin" || project.members.includes(userId);
}

export function ProjectProvider({ children }) {
  const { user, users } = useContext(AuthContext);
  const [projects, setProjects] = useLocalStorage("mini-jira-projects", initialProjects);
  const [currentProjectId, setCurrentProjectId] = useState(null);

  const role = user?.role ?? null;

  const currentProject = useMemo(
    () => projects.find((project) => project.id === currentProjectId) ?? null,
    [currentProjectId, projects]
  );

  const tasks = useMemo(() => currentProject?.tasks ?? [], [currentProject]);

  useEffect(() => {
    if (currentProjectId && !projects.some((project) => project.id === currentProjectId)) {
      setCurrentProjectId(null);
    }
  }, [currentProjectId, projects]);

  const selectProject = useCallback((projectId) => {
    setCurrentProjectId(projectId);
  }, []);

  const clearCurrentProject = useCallback(() => {
    setCurrentProjectId(null);
  }, []);

  const createProject = useCallback(
    ({ name, description, memberIds = [] }) => {
      if (role !== "Admin") {
        return fail("Только Admin может создавать проекты");
      }

      const nextMembers = sanitizeMemberIds(memberIds, users, user.id);

      const nextProject = {
        id: crypto.randomUUID(),
        name: name.trim(),
        description: description.trim(),
        ownerId: user.id,
        createdAt: new Date().toISOString(),
        members: nextMembers,
        tasks: []
      };

      setProjects((previousProjects) => [nextProject, ...previousProjects]);

      return {
        success: true,
        project: nextProject
      };
    },
    [role, setProjects, user, users]
  );

  const deleteProject = useCallback(
    (projectId) => {
      if (role !== "Admin") {
        return fail("Только Admin может удалять проекты");
      }

      const projectExists = projects.some((project) => project.id === projectId);

      if (!projectExists) {
        return fail("Проект не найден");
      }

      setProjects((previousProjects) =>
        previousProjects.filter((project) => project.id !== projectId)
      );

      if (currentProjectId === projectId) {
        setCurrentProjectId(null);
      }

      return {
        success: true
      };
    },
    [currentProjectId, projects, role, setProjects]
  );

  const updateProject = useCallback(
    (projectId, updates) => {
      if (role !== "Admin") {
        return fail("Только Admin может менять настройки проекта");
      }

      let updatedProject = null;

      setProjects((previousProjects) =>
        previousProjects.map((project) => {
          if (project.id !== projectId) {
            return project;
          }

          const nextMembers = sanitizeMemberIds(
            updates.memberIds ?? project.members,
            users,
            project.ownerId
          );

          updatedProject = {
            ...project,
            ...updates,
            members: nextMembers,
            tasks: unassignRemovedMembers(project.tasks, nextMembers)
          };

          delete updatedProject.memberIds;
          return updatedProject;
        })
      );

      return {
        success: Boolean(updatedProject),
        project: updatedProject,
        message: updatedProject ? "" : "Проект не найден"
      };
    },
    [role, setProjects, users]
  );

  const addProjectMemberByEmail = useCallback(
    (projectId, email) => {
      if (role !== "Admin") {
        return fail("Только Admin может добавлять участников проекта");
      }

      const normalizedEmail = email.trim().toLowerCase();
      const targetUser = users.find((item) => item.email.toLowerCase() === normalizedEmail);

      if (!targetUser) {
        return fail("Пользователь с таким email не найден");
      }

      let updatedProject = null;
      let operationMessage = "";

      setProjects((previousProjects) =>
        previousProjects.map((project) => {
          if (project.id !== projectId) {
            return project;
          }

          if (project.members.includes(targetUser.id)) {
            operationMessage = "Этот пользователь уже состоит в проекте";
            return project;
          }

          updatedProject = {
            ...project,
            members: [...project.members, targetUser.id]
          };

          return updatedProject;
        })
      );

      if (!updatedProject) {
        return fail(operationMessage || "Проект не найден");
      }

      return {
        success: true,
        project: updatedProject
      };
    },
    [role, setProjects, users]
  );

  const removeProjectMember = useCallback(
    (projectId, memberId) => {
      if (role !== "Admin") {
        return fail("Только Admin может удалять участников проекта");
      }

      let updatedProject = null;
      let operationMessage = "";

      setProjects((previousProjects) =>
        previousProjects.map((project) => {
          if (project.id !== projectId) {
            return project;
          }

          if (!project.members.includes(memberId)) {
            operationMessage = "Участник не найден в проекте";
            return project;
          }

          if (project.ownerId === memberId) {
            operationMessage = "Нельзя удалить владельца проекта из участников";
            return project;
          }

          const nextMembers = project.members.filter((id) => id !== memberId);

          updatedProject = {
            ...project,
            members: nextMembers,
            tasks: unassignRemovedMembers(project.tasks, nextMembers)
          };

          return updatedProject;
        })
      );

      if (updatedProject) {
        return {
          success: true,
          project: updatedProject
        };
      }

      return fail(operationMessage || "Проект не найден");
    },
    [role, setProjects, user?.id]
  );

  const createTask = useCallback(
    (projectId, taskData) => {
      if (!["Admin", "Manager"].includes(role)) {
        return fail("Только Admin и Manager могут создавать задачи");
      }

      let nextTask = null;
      let operationMessage = "";

      setProjects((previousProjects) =>
        previousProjects.map((project) => {
          if (project.id !== projectId) {
            return project;
          }

          if (!hasProjectAccess(project, role, user?.id)) {
            operationMessage = "Нет доступа к этому проекту";
            return project;
          }

          if (taskData.assignedTo && !project.members.includes(taskData.assignedTo)) {
            operationMessage = "Исполнитель должен быть участником проекта";
            return project;
          }

          nextTask = {
            id: crypto.randomUUID(),
            title: taskData.title.trim(),
            description: taskData.description.trim(),
            priority: taskData.priority,
            assignedTo: taskData.assignedTo || null,
            status: taskData.status || "Todo",
            createdAt: new Date().toISOString()
          };

          return {
            ...project,
            tasks: [nextTask, ...project.tasks]
          };
        })
      );

      if (operationMessage) {
        return fail(operationMessage);
      }

      return {
        success: Boolean(nextTask),
        task: nextTask,
        message: nextTask ? "" : "Проект не найден"
      };
    },
    [role, setProjects, user?.id]
  );

  const updateTask = useCallback(
    (projectId, taskId, updates) => {
      if (!["Admin", "Manager"].includes(role)) {
        return fail("Только Admin и Manager могут редактировать задачи");
      }

      let updatedTask = null;
      let operationMessage = "";

      setProjects((previousProjects) =>
        previousProjects.map((project) => {
          if (project.id !== projectId) {
            return project;
          }

          if (!hasProjectAccess(project, role, user?.id)) {
            operationMessage = "Нет доступа к этому проекту";
            return project;
          }

          if (
            Object.prototype.hasOwnProperty.call(updates, "assignedTo") &&
            updates.assignedTo &&
            !project.members.includes(updates.assignedTo)
          ) {
            operationMessage = "Исполнитель должен быть участником проекта";
            return project;
          }

          return {
            ...project,
            tasks: project.tasks.map((task) => {
              if (task.id !== taskId) {
                return task;
              }

              updatedTask = {
                ...task,
                ...updates
              };

              return updatedTask;
            })
          };
        })
      );

      if (operationMessage) {
        return fail(operationMessage);
      }

      return {
        success: Boolean(updatedTask),
        task: updatedTask,
        message: updatedTask ? "" : "Задача не найдена"
      };
    },
    [role, setProjects]
  );

  const moveTask = useCallback(
    (projectId, taskId, nextStatus) => {
      let moveResult = {
        success: false,
        message: "Задача не найдена"
      };

      setProjects((previousProjects) =>
        previousProjects.map((project) => {
          if (project.id !== projectId) {
            return project;
          }

          if (!hasProjectAccess(project, role, user?.id)) {
            moveResult = {
              success: false,
              message: "Нет доступа к этому проекту"
            };
            return project;
          }

          return {
            ...project,
            tasks: project.tasks.map((task) => {
              if (task.id !== taskId) {
                return task;
              }

              const isAdmin = role === "Admin";
              const isManager = role === "Manager";
              const isOwnDeveloperTask =
                role === "Developer" && task.assignedTo === user?.id;

              if (!isAdmin && !isManager && !isOwnDeveloperTask) {
                moveResult = {
                  success: false,
                  message: "Недостаточно прав для смены статуса"
                };
                return task;
              }

              moveResult = {
                success: true
              };

              return {
                ...task,
                status: nextStatus
              };
            })
          };
        })
      );

      return moveResult;
    },
    [role, setProjects, user?.id]
  );

  const assignUser = useCallback(
    (projectId, taskId, userId) => {
      if (!["Admin", "Manager"].includes(role)) {
        return fail("Только Admin и Manager могут назначать исполнителей");
      }

      let assignmentResult = {
        success: false,
        message: "Задача не найдена"
      };

      setProjects((previousProjects) =>
        previousProjects.map((project) => {
          if (project.id !== projectId) {
            return project;
          }

          if (!hasProjectAccess(project, role, user?.id)) {
            assignmentResult = fail("Нет доступа к этому проекту");
            return project;
          }

          if (userId && !project.members.includes(userId)) {
            assignmentResult = fail("Исполнитель должен быть участником проекта");
            return project;
          }

          return {
            ...project,
            tasks: project.tasks.map((task) => {
              if (task.id !== taskId) {
                return task;
              }

              assignmentResult = {
                success: true
              };

              return {
                ...task,
                assignedTo: userId || null
              };
            })
          };
        })
      );

      return assignmentResult;
    },
    [role, setProjects, user?.id]
  );

  const cleanupDeletedUserReferences = useCallback(
    (deletedUserId) => {
      if (role !== "Admin") {
        return fail("Только Admin может синхронизировать удаление пользователя");
      }

      let changedProjects = 0;

      setProjects((previousProjects) =>
        previousProjects.map((project) => {
          const nextMembers = project.members.filter((memberId) => memberId !== deletedUserId);
          const nextTasks = project.tasks.map((task) =>
            task.assignedTo === deletedUserId
              ? {
                  ...task,
                  assignedTo: null
                }
              : task
          );

          const ownerChanged = project.ownerId === deletedUserId && user?.id
            ? user.id
            : project.ownerId;

          const hasProjectChanged =
            nextMembers.length !== project.members.length ||
            nextTasks.some((task, index) => task !== project.tasks[index]) ||
            ownerChanged !== project.ownerId;

          if (!hasProjectChanged) {
            return project;
          }

          changedProjects += 1;

          return {
            ...project,
            ownerId: ownerChanged,
            members: sanitizeMemberIds(nextMembers, users.filter((item) => item.id !== deletedUserId), ownerChanged),
            tasks: nextTasks
          };
        })
      );

      return {
        success: true,
        affectedProjects: changedProjects
      };
    },
    [role, setProjects, user?.id, users]
  );

  const value = useMemo(
    () => ({
      projects,
      currentProject,
      tasks,
      selectProject,
      clearCurrentProject,
      createProject,
      deleteProject,
      updateProject,
      addProjectMemberByEmail,
      removeProjectMember,
      createTask,
      updateTask,
      moveTask,
      assignUser,
      cleanupDeletedUserReferences
    }),
    [
      addProjectMemberByEmail,
      assignUser,
      cleanupDeletedUserReferences,
      clearCurrentProject,
      createProject,
      createTask,
      currentProject,
      deleteProject,
      moveTask,
      projects,
      removeProjectMember,
      selectProject,
      tasks,
      updateProject,
      updateTask
    ]
  );

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function isAdmin(role) {
  return role === "Admin";
}

export function isManager(role) {
  return role === "Manager";
}

export function isDeveloper(role) {
  return role === "Developer";
}

export function canManageProjects(role) {
  return isAdmin(role);
}

export function canCreateTask(role) {
  return isAdmin(role) || isManager(role);
}

export function canEditTask(role) {
  return isAdmin(role) || isManager(role);
}

export function canManageSettings(role) {
  return isAdmin(role);
}

export function canAccessProject(project, userId, role) {
  if (!project || !userId) {
    return false;
  }

  return isAdmin(role) || project.members.includes(userId);
}

export function canMoveTask(task, userId, role) {
  if (!task) {
    return false;
  }

  return isAdmin(role) || isManager(role) || (isDeveloper(role) && task.assignedTo === userId);
}

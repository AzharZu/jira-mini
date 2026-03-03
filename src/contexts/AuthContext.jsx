import { createContext, useCallback, useMemo, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

export const AuthContext = createContext(null);

const initialUsers = [
  {
    id: "admin-1",
    name: "Aruzhan Admin",
    email: "admin@minijira.dev",
    password: "admin123",
    role: "Admin"
  },
  {
    id: "manager-1",
    name: "Maksat Manager",
    email: "manager@minijira.dev",
    password: "manager123",
    role: "Manager"
  },
  {
    id: "developer-1",
    name: "Dana Developer",
    email: "developer@minijira.dev",
    password: "developer123",
    role: "Developer"
  }
];

function fail(message) {
  return {
    success: false,
    message
  };
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage("mini-jira-users", initialUsers);
  const [session, setSession] = useLocalStorage("mini-jira-session", null);
  const [loading, setLoading] = useState(false);

  const user = useMemo(
    () => users.find((item) => item.id === session?.userId) ?? null,
    [session?.userId, users]
  );

  const role = user?.role ?? null;

  const login = useCallback(
    async ({ email, password }) => {
      setLoading(true);

      try {
        const normalizedEmail = email.trim().toLowerCase();
        const foundUser = users.find((item) => item.email.toLowerCase() === normalizedEmail);

        if (!foundUser || foundUser.password !== password) {
          return fail("Неверный email или пароль");
        }

        setSession({ userId: foundUser.id });

        return {
          success: true,
          user: foundUser
        };
      } finally {
        setLoading(false);
      }
    },
    [setSession, users]
  );

  const register = useCallback(
    async ({ name, email, password, role: selectedRole }) => {
      setLoading(true);

      try {
        const normalizedEmail = email.trim().toLowerCase();
        const emailExists = users.some((item) => item.email.toLowerCase() === normalizedEmail);

        if (emailExists) {
          return fail("Пользователь с таким email уже существует");
        }

        const nextUser = {
          id: crypto.randomUUID(),
          name: name.trim(),
          email: normalizedEmail,
          password,
          role: selectedRole
        };

        setUsers((previousUsers) => [...previousUsers, nextUser]);
        setSession({ userId: nextUser.id });

        return {
          success: true,
          user: nextUser
        };
      } finally {
        setLoading(false);
      }
    },
    [setSession, setUsers, users]
  );

  const logout = useCallback(() => {
    setSession(null);
  }, [setSession]);

  const updateUserRole = useCallback(
    (userId, nextRole) => {
      if (role !== "Admin") {
        return fail("Только Admin может менять роли");
      }

      const targetUser = users.find((item) => item.id === userId);

      if (!targetUser) {
        return fail("Пользователь не найден");
      }

      setUsers((previousUsers) => {
        return previousUsers.map((item) =>
          item.id === userId
            ? {
                ...item,
                role: nextRole
              }
            : item
        );
      });

      return {
        success: true
      };
    },
    [role, setUsers, users]
  );

  const deleteUser = useCallback(
    (userId) => {
      if (role !== "Admin") {
        return fail("Только Admin может удалять пользователей");
      }

      if (userId === user?.id) {
        return fail("Нельзя удалить самого себя");
      }

      const targetUser = users.find((item) => item.id === userId);

      if (!targetUser) {
        return fail("Пользователь не найден");
      }

      setUsers((previousUsers) => previousUsers.filter((item) => item.id !== userId));

      return {
        success: true,
        deletedUser: targetUser
      };
    },
    [role, setUsers, user?.id, users]
  );

  const value = useMemo(
    () => ({
      user,
      users,
      role,
      loading,
      login,
      register,
      logout,
      updateUserRole,
      deleteUser
    }),
    [deleteUser, loading, login, logout, register, role, updateUserRole, user, users]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

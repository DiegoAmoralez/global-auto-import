import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  createRemoteUser,
  deleteRemoteUser,
  fetchRemoteContent,
  fetchRemoteSessionUser,
  fetchRemoteUsers,
  isPhpApiConfigured,
  loginRemoteUser,
  logoutRemoteUser,
  saveRemoteContent,
} from "./api";
import { CmsContext, type CmsContextValue } from "./context";
import {
  authenticateCmsUser,
  createCmsUser,
  createLocalCmsSession,
  isLocalCmsSession,
  loadCmsContent,
  loadCmsSession,
  loadCmsUsers,
  normalizeCmsContent,
  parseImportedContent,
  resetCmsContent,
  saveCmsContent,
  saveCmsSession,
  saveCmsUsers,
} from "./storage";
import { type CmsContent, type CmsSaveStatus, type CmsUser, type CreateCmsUserInput } from "./types";

export const CmsProvider = ({ children }: { children: ReactNode }) => {
  const [content, setContent] = useState<CmsContent>(() => loadCmsContent());
  const [users, setUsers] = useState<CmsUser[]>(() => loadCmsUsers());
  const [session, setSession] = useState(() => loadCmsSession());
  const [remoteReady, setRemoteReady] = useState(false);
  const [status, setStatus] = useState<CmsSaveStatus>("idle");
  const currentUser = users.find((user) => user.id === session?.userId) ?? null;
  const role = currentUser?.role ?? "viewer";

  useEffect(() => {
    let mounted = true;
    const hydrate = async () => {
      let remoteOk = false;
      try {
        const remoteContent = await fetchRemoteContent();
        remoteOk = true;
        if (!mounted) return;

        const localContent = loadCmsContent();
        if (remoteContent) {
          const remoteUpdated = Date.parse(remoteContent.updatedAt ?? "");
          const localUpdated = Date.parse(localContent.updatedAt ?? "");
          const useRemote = !Number.isFinite(localUpdated) || !Number.isFinite(remoteUpdated) || remoteUpdated >= localUpdated;

          if (useRemote) {
            const normalizedRemote = normalizeCmsContent(remoteContent);
            setContent(normalizedRemote);
            saveCmsContent(normalizedRemote);
          } else {
            setContent(localContent);
            if (session && !isLocalCmsSession(session)) {
              try {
                await saveRemoteContent(session, localContent);
              } catch {
                /* keep newer local in UI */
              }
            }
          }
        }
      } catch {
        if (mounted) remoteOk = false;
      }

      if (!mounted) return;

      if (session && isLocalCmsSession(session)) {
        const localUsers = loadCmsUsers();
        const stillValid = localUsers.some((user) => user.id === session.userId);
        if (stillValid) {
          setUsers(localUsers);
        } else {
          saveCmsSession(null);
          setSession(null);
        }
        if (mounted) setRemoteReady(remoteOk);
        return;
      }

      if (session) {
        try {
          const sessionUser = await fetchRemoteSessionUser(session);
          if (!mounted) return;
          if (!sessionUser) {
            // Token rejected by session.php — real logout.
            saveCmsSession(null);
            setSession(null);
          } else if (sessionUser.role === "admin") {
            // Keep a valid server session even if users.php is briefly broken/empty
            // (zero-byte deploy artifact previously bounced admins back to login).
            try {
              const nextUsers = await fetchRemoteUsers(session);
              if (!mounted) return;
              setUsers(nextUsers.length > 0 ? nextUsers : [sessionUser]);
              saveCmsUsers(nextUsers.length > 0 ? nextUsers : [sessionUser]);
            } catch {
              if (!mounted) return;
              setUsers([sessionUser]);
              saveCmsUsers([sessionUser]);
            }
          } else {
            setUsers([sessionUser]);
            saveCmsUsers([sessionUser]);
          }
        } catch {
          // Network/parse errors must not wipe a stored server session; next hydrate retries.
          if (mounted) {
            /* keep session */
          }
        }
      }

      if (mounted) setRemoteReady(remoteOk);
    };
    void hydrate();
    return () => {
      mounted = false;
    };
  }, [session]);

  const persist = useCallback(async (nextContent: CmsContent): Promise<{ ok: boolean; error?: string; warning?: string }> => {
    setStatus("saving");
    try {
      const normalized = normalizeCmsContent(nextContent);
      saveCmsContent(normalized);
      setContent(normalized);

      if (remoteReady && session && !isLocalCmsSession(session)) {
        await saveRemoteContent(session, normalized);
      } else if (remoteReady && session && isLocalCmsSession(session)) {
        setStatus("saved");
        return {
          ok: true,
          warning: "Сохранено только в браузере. Войдите через серверную CMS (не local:), чтобы изменения попали на сайт.",
        };
      }

      setStatus("saved");
      return { ok: true };
    } catch (error) {
      setStatus("error");
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Не удалось сохранить контент.",
      };
    }
  }, [remoteReady, session]);

  const updateContent = useCallback(async (updater: (content: CmsContent) => CmsContent) => {
    return persist({ ...updater(content), updatedAt: new Date().toISOString() });
  }, [content, persist]);

  const login = useCallback(async (username: string, password: string): Promise<"remote" | "local" | false> => {
    const phpMode = isPhpApiConfigured();
    try {
      const remote = await loginRemoteUser(username, password);
      if (remote) {
        setSession(remote.session);
        saveCmsSession(remote.session);
        setUsers((current) => [remote.user, ...current.filter((user) => user.id !== remote.user.id)]);
        return "remote";
      }
      if (phpMode) {
        saveCmsSession(null);
        setSession(null);
        return false;
      }
    } catch (error) {
      console.warn("[CMS] Remote login failed:", error);
      if (phpMode) {
        // Do not fall back to local: on HB.BY / PHP — that hides the real API error
        // and blocks photo uploads while looking like a successful login.
        saveCmsSession(null);
        setSession(null);
        throw error instanceof Error ? error : new Error("Серверный вход не выполнен.");
      }
    }

    const localUsers = loadCmsUsers();
    const localUser = authenticateCmsUser(localUsers, username, password);
    if (!localUser) return false;

    const nextSession = createLocalCmsSession(localUser);
    saveCmsSession(nextSession);
    setSession(nextSession);
    setUsers(localUsers);
    return "local";
  }, []);

  const logout = useCallback(async () => {
    if (session && !isLocalCmsSession(session)) {
      await logoutRemoteUser(session);
    }
    setSession(null);
    saveCmsSession(null);
  }, [session]);

  const addUser = useCallback(async (input: CreateCmsUserInput) => {
    if (remoteReady) {
      await createRemoteUser(session, input);
      const remoteUsers = await fetchRemoteUsers(session);
      setUsers(remoteUsers);
      saveCmsUsers(remoteUsers);
      return;
    }
    const localUsers = createCmsUser(users, input);
    setUsers(localUsers);
    saveCmsUsers(localUsers);
  }, [remoteReady, session, users]);

  const deleteUser = useCallback(async (userId: string) => {
    const target = users.find((user) => user.id === userId);
    if (!target) throw new Error("Пользователь не найден.");
    if (session?.userId && target.id === session.userId) {
      throw new Error("Нельзя удалить текущую учетку.");
    }
    if (target.role === "admin") {
      const adminCount = users.filter((user) => user.role === "admin").length;
      if (adminCount <= 1) {
        throw new Error("Нельзя удалить последнего администратора.");
      }
    }
    if (remoteReady) await deleteRemoteUser(session, userId);
    const nextUsers = users.filter((user) => user.id !== userId);
    setUsers(nextUsers);
    saveCmsUsers(nextUsers);
  }, [remoteReady, session, users]);

  const importContent = useCallback(async (json: string) => {
    return persist({ ...parseImportedContent(json), updatedAt: new Date().toISOString() });
  }, [persist]);

  const exportContent = useCallback(() => JSON.stringify(content, null, 2), [content]);
  const resetContent = useCallback(async () => persist(resetCmsContent()), [persist]);

  const value = useMemo<CmsContextValue>(() => ({
    content,
    users,
    currentUser,
    role,
    canEdit: role === "admin" || role === "editor",
    canAdmin: role === "admin",
    isAuthenticated: Boolean(currentUser),
    isRemoteReady: remoteReady,
    status,
    login,
    logout,
    createUser: addUser,
    deleteUser,
    updateContent,
    importContent,
    exportContent,
    resetContent,
  }), [addUser, content, currentUser, deleteUser, exportContent, importContent, login, logout, remoteReady, resetContent, role, status, updateContent, users]);

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
};

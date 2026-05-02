import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { CmsContext, type CmsContextValue } from "./context";
import {
  authenticateCmsUser,
  createCmsUser,
  createLocalCmsSession,
  isLocalCmsSession,
  loadCmsContent,
  loadCmsSession,
  loadCmsUsers,
  parseImportedContent,
  resetCmsContent,
  saveCmsContent,
  saveCmsSession,
  saveCmsUsers,
} from "./storage";
import { createSupabaseUser, deleteSupabaseUser, fetchSupabaseContent, fetchSupabaseSessionUser, fetchSupabaseUsers, loginSupabaseUser, logoutSupabaseUser, saveSupabaseContent } from "./supabase";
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
        const remoteContent = await fetchSupabaseContent();
        remoteOk = true;
        if (!mounted) return;
        if (remoteContent) {
          setContent(remoteContent);
          saveCmsContent(remoteContent);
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
          const sessionUser = await fetchSupabaseSessionUser(session);
          if (!mounted) return;
          if (sessionUser) {
            const nextUsers = sessionUser.role === "admin" ? await fetchSupabaseUsers(session) : [sessionUser];
            if (!mounted) return;
            setUsers(nextUsers);
            saveCmsUsers(nextUsers);
          } else {
            saveCmsSession(null);
            setSession(null);
          }
        } catch {
          if (mounted) {
            saveCmsSession(null);
            setSession(null);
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

  const persist = useCallback(async (nextContent: CmsContent) => {
    setStatus("saving");
    try {
      saveCmsContent(nextContent);
      setContent(nextContent);
      if (remoteReady && session && !isLocalCmsSession(session)) {
        await saveSupabaseContent(session, nextContent);
      }
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }, [remoteReady, session]);

  const login = useCallback(async (username: string, password: string) => {
    try {
      const remote = await loginSupabaseUser(username, password);
      if (remote) {
        setSession(remote.session);
        saveCmsSession(remote.session);
        setUsers((current) => [remote.user, ...current.filter((user) => user.id !== remote.user.id)]);
        return true;
      }
    } catch {
      /* Supabase недоступен или ошибка RPC — пробуем локальных пользователей */
    }

    const localUsers = loadCmsUsers();
    const localUser = authenticateCmsUser(localUsers, username, password);
    if (!localUser) return false;

    const nextSession = createLocalCmsSession(localUser);
    saveCmsSession(nextSession);
    setSession(nextSession);
    setUsers(localUsers);
    return true;
  }, []);

  const logout = useCallback(async () => {
    if (session && !isLocalCmsSession(session)) {
      await logoutSupabaseUser(session);
    }
    setSession(null);
    saveCmsSession(null);
  }, [session]);

  const addUser = useCallback(async (input: CreateCmsUserInput) => {
    if (remoteReady) {
      await createSupabaseUser(session, input);
      const remoteUsers = await fetchSupabaseUsers(session);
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
    if (!target || target.role === "admin") return;
    if (remoteReady) await deleteSupabaseUser(session, userId);
    const nextUsers = users.filter((user) => user.id !== userId);
    setUsers(nextUsers);
    saveCmsUsers(nextUsers);
  }, [remoteReady, session, users]);

  const updateContent = useCallback((updater: (content: CmsContent) => CmsContent) => {
    void persist({ ...updater(content), updatedAt: new Date().toISOString() });
  }, [content, persist]);

  const importContent = useCallback((json: string) => {
    void persist({ ...parseImportedContent(json), updatedAt: new Date().toISOString() });
  }, [persist]);

  const exportContent = useCallback(() => JSON.stringify(content, null, 2), [content]);
  const resetContent = useCallback(() => void persist(resetCmsContent()), [persist]);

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

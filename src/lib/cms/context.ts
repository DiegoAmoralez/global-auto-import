import { createContext } from "react";
import { type CmsContent, type CmsRole, type CmsSaveStatus, type CmsUser, type CreateCmsUserInput } from "./types";

export type CmsContextValue = {
  content: CmsContent;
  users: CmsUser[];
  currentUser: CmsUser | null;
  role: CmsRole;
  canEdit: boolean;
  canAdmin: boolean;
  isAuthenticated: boolean;
  isRemoteReady: boolean;
  status: CmsSaveStatus;
  login: (username: string, password: string) => Promise<"remote" | "local" | false>;
  logout: () => Promise<void>;
  createUser: (input: CreateCmsUserInput) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  updateContent: (updater: (content: CmsContent) => CmsContent) => Promise<{ ok: boolean; error?: string; warning?: string }>;
  importContent: (json: string) => Promise<{ ok: boolean; error?: string; warning?: string }>;
  exportContent: () => string;
  resetContent: () => Promise<{ ok: boolean; error?: string; warning?: string }>;
};

export const CmsContext = createContext<CmsContextValue | null>(null);

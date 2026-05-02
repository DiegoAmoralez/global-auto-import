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
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  createUser: (input: CreateCmsUserInput) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  updateContent: (updater: (content: CmsContent) => CmsContent) => void;
  importContent: (json: string) => void;
  exportContent: () => string;
  resetContent: () => void;
};

export const CmsContext = createContext<CmsContextValue | null>(null);

import type { AdminRole } from "./types";

/** Server-enforced capability map. UI may hide actions but APIs must check these. */
export const PERMISSIONS = {
  "overview.read": ["owner", "admin", "support", "viewer"],
  "subscriptions.read": ["owner", "admin", "support", "viewer"],
  "subscriptions.manage": ["owner", "admin"],
  "usage.read": ["owner", "admin", "support", "viewer"],
  "ai.read": ["owner", "admin"],
  "ai.fairness": ["owner", "admin"],
  "members.read": ["owner", "admin", "support"],
  "members.write": ["owner", "admin", "support"],
  "members.financial": ["owner", "admin"],
  "members.delete": ["owner", "admin"],
  "members.recordings": ["owner", "admin", "support"],
  "dsr.read": ["owner", "admin", "support"],
  "dsr.write": ["owner", "admin", "support"],
  "content.read": ["owner", "admin"],
  "content.write": ["owner", "admin"],
  "content.owner_only": ["owner"],
  "support.read": ["owner", "admin", "support"],
  "support.write": ["owner", "admin", "support"],
  "team.read": ["owner", "admin"],
  "team.write": ["owner"],
  "team.promote_owner": ["owner"],
  "settings.read": ["owner", "admin"],
  "settings.write": ["owner", "admin"],
  "settings.sensitive": ["owner"],
  "activity.read": ["owner", "admin"],
} as const;

export type Permission = keyof typeof PERMISSIONS;

export function roleHasPermission(role: AdminRole, permission: Permission) {
  return (PERMISSIONS[permission] as readonly AdminRole[]).includes(role);
}

export function assertPermission(role: AdminRole, permission: Permission) {
  if (!roleHasPermission(role, permission)) {
    throw new PermissionError(permission);
  }
}

export class PermissionError extends Error {
  code = "FORBIDDEN" as const;
  constructor(permission: Permission) {
    super(`Missing permission: ${permission}`);
    this.name = "PermissionError";
  }
}

export const USER_ROLES = ["ADMIN", "USER"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type UserProfile = {
  createdAt: string;
  displayName: string | null;
  role: UserRole;
  userId: string;
};

export const userRoleLabel: Record<UserRole, string> = {
  ADMIN: "Administrador",
  USER: "Usuário",
};

/**
 * Global role-based and resource-ownership authorization helpers.
 *
 * @remarks
 * Pure, framework-agnostic functions safe to import in both Server Actions/Components
 * and Client Components (e.g., conditionally rendering edit/delete controls).
 * Role hierarchy: `SUPER_ADMIN` > `ADMIN` > `USER`.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 10:41
 * - **Updated at:** 29/12/2026 10:41
 * - **Version:** 1.0.0
 *
 * @module
 */

export type UserRole = "USER" | "ADMIN" | "SUPER_ADMIN";

export type PermissionUser = {
  id: string;
  role?: UserRole | string | null;
} | null | undefined;

export type OwnedResource = {
  userId: string;
};

const ROLE_WEIGHT: Record<UserRole, number> = {
  USER: 1,
  ADMIN: 2,
  SUPER_ADMIN: 3,
};

function getRoleWeight(role: UserRole | string | null | undefined): number {
  if (!role || !(role in ROLE_WEIGHT)) return 0;
  return ROLE_WEIGHT[role as UserRole];
}

/**
 * Checks whether a user holds at least the required minimum role in the
 * `USER` < `ADMIN` < `SUPER_ADMIN` hierarchy.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 10:41
 * - **Updated at:** 29/12/2026 10:41
 * - **Version:** 1.0.0
 *
 * @param user - Authenticated user object (or null/undefined if signed out).
 * @param minimumRole - Minimum role required to pass the check.
 * @returns `true` if the user meets or exceeds `minimumRole`.
 */
export function hasMinRole(user: PermissionUser, minimumRole: UserRole): boolean {
  if (!user) return false;
  return getRoleWeight(user.role) >= ROLE_WEIGHT[minimumRole];
}

export function isAdmin(user: PermissionUser): boolean {
  return hasMinRole(user, "ADMIN");
}

export function isSuperAdmin(user: PermissionUser): boolean {
  return hasMinRole(user, "SUPER_ADMIN");
}

export function isOwner(user: PermissionUser, resource: OwnedResource): boolean {
  if (!user) return false;
  return user.id === resource.userId;
}

/**
 * Determines whether a user can update or delete an owned resource (such as
 * a ticket or comment)—permitted for the resource owner, `ADMIN`, or `SUPER_ADMIN`.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 10:41
 * - **Updated at:** 29/12/2026 10:41
 * - **Version:** 1.0.0
 *
 * @param user - Authenticated user attempting the mutation.
 * @param resource - Target record exposing `userId`.
 * @returns `true` if the user owns the resource or holds an admin role.
 */
export function canManageResource(
  user: PermissionUser,
  resource: OwnedResource
): boolean {
  return isOwner(user, resource) || isAdmin(user);
}

/**
 * Determines whether a user can modify another user's role or manage admin
 * accounts—restricted exclusively to `SUPER_ADMIN` and blocked on the
 * `'deleted-user'` sentinel account.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 10:41
 * - **Updated at:** 29/12/2026 10:41
 * - **Version:** 1.0.0
 *
 * @param actor - Authenticated user attempting the role change.
 * @param targetUserId - ID of the target user account.
 * @returns `true` if `actor` is `SUPER_ADMIN` and target is not `'deleted-user'`.
 */
export function canManageUserRole(
  actor: PermissionUser,
  targetUserId: string
): boolean {
  if (targetUserId === "deleted-user") return false;
  return isSuperAdmin(actor);
}

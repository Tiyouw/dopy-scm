export type Role = 'owner' | 'produksi' | 'kasir';
export const ROLES: Role[] = ['owner', 'produksi', 'kasir'];
/** Anything other than a known role (e.g. "admin" typed into storage) means not logged in. */
export const parseRole = (v: unknown): Role | null => (ROLES.includes(v as Role) ? (v as Role) : null);

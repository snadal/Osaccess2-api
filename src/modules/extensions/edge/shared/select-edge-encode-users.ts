import { isBcryptHash } from 'src/modules/core/iam/users/shared/is-bcrypt-hash.util';

/** Same rule Edge uses: Operator and above, or a role that still stores `*`. */
export const EDGE_ENCODE_RIGHT = 'hotel.checkin.create';

export function roleCanEncodeCards(
  rights: readonly string[] | null | undefined,
): boolean {
  if (!rights?.length) return false;
  return rights.includes('*') || rights.includes(EDGE_ENCODE_RIGHT);
}

export type EdgeEncodeUserSource = {
  id: number;
  email: string | null;
  name: string | null;
  password: string | null;
  isActive: boolean;
  deletedAt: Date | null;
  hasOSAccessAccount: boolean;
  role: {
    isActive?: boolean;
    deletedAt?: Date | null;
    rights?: string[] | null;
  } | null;
};

export type EdgeEncodeUserRecord = {
  id: number;
  login: string;
  name: string | null;
  passwordHash: string;
};

/** Staff who can record a check-in and whose password is already a bcrypt hash. */
export function selectEdgeEncodeUsers(
  users: readonly EdgeEncodeUserSource[],
): EdgeEncodeUserRecord[] {
  const selected: EdgeEncodeUserRecord[] = [];
  for (const user of users) {
    if (!user.isActive || user.deletedAt) continue;
    if (!user.hasOSAccessAccount) continue;
    if (!user.role || user.role.isActive === false || user.role.deletedAt) {
      continue;
    }
    if (!roleCanEncodeCards(user.role.rights)) continue;
    const login = user.email?.trim() ?? '';
    const passwordHash = user.password?.trim() ?? '';
    if (!login || !isBcryptHash(passwordHash)) continue;
    selected.push({
      id: user.id,
      login,
      name: user.name?.trim() || null,
      passwordHash,
    });
  }
  return selected;
}

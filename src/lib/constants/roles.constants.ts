import {
  expandRights,
  FULL_CATALOG_RIGHTS,
  OPERATOR_PRESET_RIGHTS,
  type RightKey,
} from 'src/modules/core/iam/rights/rights-catalog';

const BASE_VIEWER: RightKey[] = [
  'dashboard.view',
  'staff.users.list',
  'staff.accessProfiles.list',
  'hotel.checkin.list',
  'hotel.reservations.list',
  'audit.openings.list',
];

/** Root: full catalog (also bypassed in app by role name). */
export const ROOT_RIGHTS: RightKey[] = expandRights(['*']);

/** Admin: same rights as root (full catalog). */
export const ADMIN_RIGHTS: RightKey[] = [...FULL_CATALOG_RIGHTS];

/** Operator: list + create only (no update/delete/sync/remoteOpen/export/manage). */
export const OPERATOR_RIGHTS: RightKey[] = [...OPERATOR_PRESET_RIGHTS];

/** Guest / viewer: minimal read. */
export const GUEST_RIGHTS: RightKey[] = [...BASE_VIEWER];

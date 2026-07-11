/**
 * Closed catalog of IAM rights (`dominio.recurso.acción`).
 * Single source of truth for API validation and role presets.
 */

export const RIGHT_ACTIONS = [
  'list',
  'read',
  'create',
  'update',
  'delete',
  'write',
  'export',
  'import',
  'sync',
  'remoteOpen',
] as const;

export type RightAction = (typeof RIGHT_ACTIONS)[number];

export const RIGHT_KEYS = [
  'dashboard.view',

  'organization.tenant.read',
  'organization.tenant.update',

  'staff.users.list',
  'staff.users.create',
  'staff.users.update',
  'staff.users.delete',

  'staff.roles.list',
  'staff.roles.create',
  'staff.roles.update',
  'staff.roles.delete',

  'staff.accessProfiles.list',
  'staff.accessProfiles.create',
  'staff.accessProfiles.update',
  'staff.accessProfiles.delete',

  'staff.accessSchedulers.list',
  'staff.accessSchedulers.create',
  'staff.accessSchedulers.update',
  'staff.accessSchedulers.delete',

  'hotel.checkin.list',
  'hotel.checkin.create',
  'hotel.checkin.update',

  'hotel.reservations.list',

  'facilities.infrastructure.list',
  'facilities.infrastructure.create',
  'facilities.infrastructure.update',
  'facilities.infrastructure.delete',

  'facilities.devices.list',
  'facilities.devices.create',
  'facilities.devices.update',
  'facilities.devices.delete',
  'facilities.devices.remoteOpen',
  'facilities.devices.sync',

  'facilities.lockSlots.list',
  'facilities.lockSlots.create',
  'facilities.lockSlots.update',
  'facilities.lockSlots.delete',

  'observability.httpLogs.list',
  'observability.httpLogs.export',

  'debugTools.omnilock.list',

  'marketplace.extensions.list',
  'marketplace.extensions.manage',

  'audit.openings.list',

  'notifications.emailTemplates.list',
  'notifications.emailTemplates.sync',
] as const;

export type RightKey = (typeof RIGHT_KEYS)[number];

export const RIGHT_KEYS_SET = new Set<string>(RIGHT_KEYS);

export type RightsCatalogModule =
  | 'dashboard'
  | 'organization'
  | 'staff'
  | 'hotel'
  | 'facilities'
  | 'observability'
  | 'debugTools'
  | 'marketplace'
  | 'audit'
  | 'notifications';

export interface RightsCatalogGroup {
  module: RightsCatalogModule;
  label: string;
  rights: ReadonlyArray<{ key: RightKey; label: string }>;
}

export const RIGHTS_CATALOG_GROUPS: readonly RightsCatalogGroup[] = [
  {
    module: 'dashboard',
    label: 'Dashboard',
    rights: [{ key: 'dashboard.view', label: 'View' }],
  },
  {
    module: 'organization',
    label: 'Organization — Tenant',
    rights: [
      { key: 'organization.tenant.read', label: 'Read' },
      { key: 'organization.tenant.update', label: 'Update' },
    ],
  },
  {
    module: 'staff',
    label: 'Staff — Users',
    rights: [
      { key: 'staff.users.list', label: 'List' },
      { key: 'staff.users.create', label: 'Create' },
      { key: 'staff.users.update', label: 'Update' },
      { key: 'staff.users.delete', label: 'Delete' },
    ],
  },
  {
    module: 'staff',
    label: 'Staff — Roles',
    rights: [
      { key: 'staff.roles.list', label: 'List' },
      { key: 'staff.roles.create', label: 'Create' },
      { key: 'staff.roles.update', label: 'Update' },
      { key: 'staff.roles.delete', label: 'Delete' },
    ],
  },
  {
    module: 'staff',
    label: 'Staff — Access profiles',
    rights: [
      { key: 'staff.accessProfiles.list', label: 'List' },
      { key: 'staff.accessProfiles.create', label: 'Create' },
      { key: 'staff.accessProfiles.update', label: 'Update' },
      { key: 'staff.accessProfiles.delete', label: 'Delete' },
    ],
  },
  {
    module: 'staff',
    label: 'Staff — Access schedulers',
    rights: [
      { key: 'staff.accessSchedulers.list', label: 'List' },
      { key: 'staff.accessSchedulers.create', label: 'Create' },
      { key: 'staff.accessSchedulers.update', label: 'Update' },
      { key: 'staff.accessSchedulers.delete', label: 'Delete' },
    ],
  },
  {
    module: 'hotel',
    label: 'Hotel — Check-in',
    rights: [
      { key: 'hotel.checkin.list', label: 'List' },
      { key: 'hotel.checkin.create', label: 'Create' },
      { key: 'hotel.checkin.update', label: 'Update' },
    ],
  },
  {
    module: 'hotel',
    label: 'Hotel — Reservations',
    rights: [{ key: 'hotel.reservations.list', label: 'List' }],
  },
  {
    module: 'facilities',
    label: 'Facilities — Infrastructure',
    rights: [
      { key: 'facilities.infrastructure.list', label: 'List' },
      { key: 'facilities.infrastructure.create', label: 'Create' },
      { key: 'facilities.infrastructure.update', label: 'Update' },
      { key: 'facilities.infrastructure.delete', label: 'Delete' },
    ],
  },
  {
    module: 'facilities',
    label: 'Facilities — Devices',
    rights: [
      { key: 'facilities.devices.list', label: 'List' },
      { key: 'facilities.devices.create', label: 'Create' },
      { key: 'facilities.devices.update', label: 'Update' },
      { key: 'facilities.devices.delete', label: 'Delete' },
      { key: 'facilities.devices.remoteOpen', label: 'Remote open' },
      { key: 'facilities.devices.sync', label: 'Sync' },
    ],
  },
  {
    module: 'facilities',
    label: 'Facilities — Lock slots',
    rights: [
      { key: 'facilities.lockSlots.list', label: 'List' },
      { key: 'facilities.lockSlots.create', label: 'Create' },
      { key: 'facilities.lockSlots.update', label: 'Update' },
      { key: 'facilities.lockSlots.delete', label: 'Delete' },
    ],
  },
  {
    module: 'observability',
    label: 'Observability — HTTP logs',
    rights: [
      { key: 'observability.httpLogs.list', label: 'List' },
      { key: 'observability.httpLogs.export', label: 'Export' },
    ],
  },
  {
    module: 'debugTools',
    label: 'Debug tools — Omnilock',
    rights: [{ key: 'debugTools.omnilock.list', label: 'List' }],
  },
  {
    module: 'marketplace',
    label: 'Marketplace',
    rights: [
      { key: 'marketplace.extensions.list', label: 'List' },
      { key: 'marketplace.extensions.manage', label: 'Manage' },
    ],
  },
  {
    module: 'audit',
    label: 'Audit — Openings',
    rights: [{ key: 'audit.openings.list', label: 'List' }],
  },
  {
    module: 'notifications',
    label: 'Notifications — Email templates',
    rights: [
      { key: 'notifications.emailTemplates.list', label: 'List' },
      { key: 'notifications.emailTemplates.sync', label: 'Sync' },
    ],
  },
] as const;

export function isRightKey(value: string): value is RightKey {
  return RIGHT_KEYS_SET.has(value);
}

const WILDCARD_ALL = '*';

export function isWildcardRight(value: string): boolean {
  return value === WILDCARD_ALL || value.endsWith('.*');
}

export function expandRights(rights: readonly string[]): RightKey[] {
  const expanded = new Set<RightKey>();

  for (const entry of rights) {
    if (entry === WILDCARD_ALL) {
      for (const key of RIGHT_KEYS) {
        expanded.add(key);
      }
      continue;
    }

    if (entry.endsWith('.*')) {
      const prefix = entry.slice(0, -2);
      for (const key of RIGHT_KEYS) {
        if (key.startsWith(`${prefix}.`)) {
          expanded.add(key);
        }
      }
      continue;
    }

    if (isRightKey(entry)) {
      expanded.add(entry);
    }
  }

  return [...expanded];
}

export function assertValidRights(rights: string[]): void {
  const invalid = rights.filter(r => !isRightKey(r) && !isWildcardRight(r));
  if (invalid.length > 0) {
    throw new Error(`Invalid rights: ${invalid.join(', ')}`);
  }
}

export function normalizeRights(rights: string[]): RightKey[] {
  assertValidRights(rights);
  return expandRights(rights);
}

export function getRightAction(key: RightKey): string {
  return key.slice(key.lastIndexOf('.') + 1);
}

/** Full catalog (same as root `*` expansion). */
export const FULL_CATALOG_RIGHTS: RightKey[] = expandRights(['*']);

/** Root-only rights (Admin privileged bypass does not apply). */
export const ROOT_ONLY_RIGHT_KEYS: readonly RightKey[] = [
  'observability.httpLogs.list',
  'observability.httpLogs.export',
  'debugTools.omnilock.list',
] as const;

const ROOT_ONLY_RIGHTS_SET = new Set<string>(ROOT_ONLY_RIGHT_KEYS);

export function isRootOnlyRight(key: RightKey | string): boolean {
  return ROOT_ONLY_RIGHTS_SET.has(key);
}

export function requiresRootOnlyRights(
  requiredRights: readonly RightKey[],
): boolean {
  return requiredRights.some(right => isRootOnlyRight(right));
}

/** Operator preset: `list` + `create` only (plus `dashboard.view`). */
export const OPERATOR_PRESET_RIGHTS: RightKey[] = RIGHT_KEYS.filter(key => {
  if (key === 'dashboard.view') {
    return true;
  }
  const action = getRightAction(key);
  if (action !== 'list' && action !== 'create') {
    return false;
  }
  return !isRootOnlyRight(key);
});

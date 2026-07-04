import { ADMIN_RIGHTS } from 'src/lib/constants/roles.constants';

import {
  assertValidRights,
  expandRights,
  FULL_CATALOG_RIGHTS,
  getRightAction,
  isRightKey,
  isWildcardRight,
  normalizeRights,
  OPERATOR_PRESET_RIGHTS,
  RIGHT_KEYS,
} from './rights-catalog';

describe('rights-catalog', () => {
  describe('expandRights', () => {
    it('expands wildcard * to full catalog', () => {
      const expanded = expandRights(['*']);
      expect(expanded).toHaveLength(RIGHT_KEYS.length);
      expect(expanded).toEqual(expect.arrayContaining([...RIGHT_KEYS]));
    });

    it('expands domain wildcard staff.*', () => {
      const expanded = expandRights(['staff.*']);
      expect(expanded).toContain('staff.users.list');
      expect(expanded).toContain('staff.roles.delete');
      expect(expanded).not.toContain('facilities.devices.list');
    });
  });

  describe('presets', () => {
    it('FULL_CATALOG_RIGHTS matches * expansion', () => {
      expect(FULL_CATALOG_RIGHTS).toEqual(expandRights(['*']));
    });

    it('ADMIN_RIGHTS equals full catalog (same as root seed)', () => {
      expect(ADMIN_RIGHTS).toEqual(FULL_CATALOG_RIGHTS);
    });

    it('OPERATOR_PRESET_RIGHTS includes only list, create, and dashboard.view', () => {
      for (const key of OPERATOR_PRESET_RIGHTS) {
        if (key === 'dashboard.view') {
          continue;
        }
        const action = getRightAction(key);
        expect(['list', 'create']).toContain(action);
      }

      expect(OPERATOR_PRESET_RIGHTS).toContain('staff.users.list');
      expect(OPERATOR_PRESET_RIGHTS).toContain('staff.users.create');
      expect(OPERATOR_PRESET_RIGHTS).not.toContain('staff.users.update');
      expect(OPERATOR_PRESET_RIGHTS).not.toContain('staff.users.delete');
      expect(OPERATOR_PRESET_RIGHTS).not.toContain(
        'facilities.devices.remoteOpen',
      );
      expect(OPERATOR_PRESET_RIGHTS).not.toContain(
        'marketplace.extensions.manage',
      );
      expect(OPERATOR_PRESET_RIGHTS).not.toContain(
        'observability.httpLogs.list',
      );
      expect(OPERATOR_PRESET_RIGHTS).not.toContain(
        'observability.httpLogs.export',
      );
      expect(OPERATOR_PRESET_RIGHTS).not.toContain(
        'debugTools.omnilock.list',
      );
    });
  });

  describe('normalizeRights', () => {
    it('accepts wildcards and concrete keys', () => {
      const normalized = normalizeRights(['staff.users.list', 'hotel.*']);
      expect(normalized).toContain('staff.users.list');
      expect(normalized).toContain('hotel.checkin.create');
    });

    it('rejects unknown keys', () => {
      expect(() => normalizeRights(['not.a.real.right'])).toThrow(
        /Invalid rights/,
      );
    });
  });

  describe('isRightKey', () => {
    it('validates catalog keys', () => {
      expect(isRightKey('staff.users.create')).toBe(true);
      expect(isRightKey('fake.right')).toBe(false);
    });
  });

  describe('isWildcardRight', () => {
    it('detects global and domain wildcards', () => {
      expect(isWildcardRight('*')).toBe(true);
      expect(isWildcardRight('staff.*')).toBe(true);
      expect(isWildcardRight('staff.users.list')).toBe(false);
    });
  });

  describe('assertValidRights', () => {
    it('rejects typos and injection-like keys', () => {
      expect(() =>
        assertValidRights(['staff.users.list', 'admin', 'staff.users.evil']),
      ).toThrow(/Invalid rights/);
    });

    it('accepts wildcards and concrete keys together', () => {
      expect(() => assertValidRights(['*', 'dashboard.view'])).not.toThrow();
    });
  });

  describe('notifications.emailTemplates', () => {
    const emailTemplateKeys = RIGHT_KEYS.filter(key =>
      key.startsWith('notifications.emailTemplates.'),
    );

    it('catalog contains list and sync only', () => {
      expect(emailTemplateKeys).toEqual([
        'notifications.emailTemplates.list',
        'notifications.emailTemplates.sync',
      ]);
      expect(emailTemplateKeys).not.toContain(
        'notifications.emailTemplates.read',
      );
    });

    it('rejects notifications.emailTemplates.read as unknown key', () => {
      expect(isRightKey('notifications.emailTemplates.read')).toBe(false);
      expect(() =>
        normalizeRights(['notifications.emailTemplates.read']),
      ).toThrow(/Invalid rights/);
    });
  });

  describe('security boundaries', () => {
    it('operator preset cannot perform destructive staff actions', () => {
      const destructive: string[] = [
        'staff.users.delete',
        'staff.roles.delete',
        'staff.accessProfiles.delete',
        'facilities.infrastructure.delete',
      ];
      for (const key of destructive) {
        expect(OPERATOR_PRESET_RIGHTS).not.toContain(key);
      }
    });

    it('full catalog includes sensitive device actions', () => {
      expect(FULL_CATALOG_RIGHTS).toContain('facilities.devices.remoteOpen');
      expect(FULL_CATALOG_RIGHTS).toContain('marketplace.extensions.manage');
    });
  });
});

import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';

import {
  ACCESS_PROVISIONING_TASK_STATUS_PENDING,
  buildOnlineProvisioningTaskName,
  isOnlineAccessCredentialType,
  ONLINE_ACCESS_PROVISIONING_QUEUE_NAME,
  settingsUseOnlineAccessQueues,
  tenantUsesOnlineAccessQueues,
} from './access-key-online-provisioning.util';

describe('access-key-online-provisioning.util', () => {
  describe('isOnlineAccessCredentialType', () => {
    it.each([
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
    ])('returns true for online type %s', type => {
      expect(isOnlineAccessCredentialType(type)).toBe(true);
    });

    it.each([
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
    ])('returns false for offline type %s', type => {
      expect(isOnlineAccessCredentialType(type)).toBe(false);
    });
  });

  describe('settingsUseOnlineAccessQueues', () => {
    it('returns true only when settings.useQueues is explicitly true', () => {
      expect(settingsUseOnlineAccessQueues({ useQueues: true })).toBe(true);
    });

    it.each([{ useQueues: false }, { useQueues: undefined }, null, undefined])(
      'returns false when settings is %j',
      settings => {
        expect(settingsUseOnlineAccessQueues(settings as any)).toBe(false);
      },
    );
  });

  describe('tenantUsesOnlineAccessQueues (deprecated)', () => {
    it('returns true only when tenant.useQueues is explicitly true', () => {
      expect(tenantUsesOnlineAccessQueues({ useQueues: true })).toBe(true);
    });

    it.each([{ useQueues: false }, { useQueues: undefined }, null, undefined])(
      'returns false when tenant is %j',
      tenant => {
        expect(tenantUsesOnlineAccessQueues(tenant as any)).toBe(false);
      },
    );
  });

  describe('buildOnlineProvisioningTaskName', () => {
    it.each([
      [ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY, 'provision-mobile_key'],
      [
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        'provision-pin_code_online',
      ],
      [
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
        'provision-keycard_online',
      ],
    ])('builds task name for %s', (type, expected) => {
      expect(buildOnlineProvisioningTaskName(type)).toBe(expected);
    });
  });

  it('exports queue constants used by provisioning tasks', () => {
    expect(ONLINE_ACCESS_PROVISIONING_QUEUE_NAME).toBe(
      'online-access-key-provision',
    );
    expect(ACCESS_PROVISIONING_TASK_STATUS_PENDING).toBe('PENDING');
  });
});

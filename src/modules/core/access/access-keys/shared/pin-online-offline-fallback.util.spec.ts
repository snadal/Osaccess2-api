import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';

import {
  buildOfflineFallbackAccessKeyFields,
  buildPinOnlineOfflineFallbackError,
  credentialHasMixedPinOnlineOfflineKeys,
  isPinOnlineOfflineFallbackError,
  resolvePinOnlineCredentialTypeAfterKeys,
} from './pin-online-offline-fallback.util';

describe('pin-online-offline-fallback.util', () => {
  it('detects fallback error prefix', () => {
    const error = buildPinOnlineOfflineFallbackError('Omnilock down');
    expect(isPinOnlineOfflineFallbackError(error)).toBe(true);
    expect(isPinOnlineOfflineFallbackError('other error')).toBe(false);
  });

  it('builds offline fallback access-key fields', () => {
    const accessKey = {
      id: 1,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
    } as any;

    const fields = buildOfflineFallbackAccessKeyFields(
      accessKey,
      '3041703',
      'Omnilock down',
    );

    expect(fields.type).toBe(
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
    );
    expect(fields.value).toBe('3041703');
    expect(fields.error).toContain('Omnilock down');
  });

  it('promotes credential to PIN_CODE_OFFLINE when every key is offline', () => {
    expect(
      resolvePinOnlineCredentialTypeAfterKeys(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        [
          {
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
            isActive: true,
          },
          {
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
            isActive: true,
          },
        ],
      ),
    ).toBe(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE);
  });

  it('keeps PIN_CODE_ONLINE when keys are mixed', () => {
    expect(
      resolvePinOnlineCredentialTypeAfterKeys(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        [
          {
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
            isActive: true,
          },
          {
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
            isActive: true,
          },
        ],
      ),
    ).toBe(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE);
  });

  it('detects mixed online/offline keys on a PIN_CODE_ONLINE credential', () => {
    expect(
      credentialHasMixedPinOnlineOfflineKeys(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        [
          {
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
            isActive: true,
          },
          {
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
            isActive: true,
          },
        ],
      ),
    ).toBe(true);
  });
});

import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from '../entities/access-credential.entity';
import {
  filterEnabledAccessCredentialTypes,
  isAccessCredentialTypeExtensionEnabled,
} from './access-credential-extension.util';

describe('access-credential-extension.util', () => {
  const enabledSettings = {
    hasMobileKeyAccessCredentialExtension: true,
    hasPinCodeOnlineAccessCredentialExtension: true,
    hasPinCodeOfflineAccessCredentialExtension: false,
    hasKeycardOfflineAccessCredentialExtension: true,
    hasKeycardOnlineAccessCredentialExtension: false,
  };

  it('returns true only for enabled credential extensions', () => {
    expect(
      isAccessCredentialTypeExtensionEnabled(
        enabledSettings,
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      ),
    ).toBe(true);
    expect(
      isAccessCredentialTypeExtensionEnabled(
        enabledSettings,
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
      ),
    ).toBe(false);
  });

  it('filters supported credential types by enabled extensions', () => {
    expect(filterEnabledAccessCredentialTypes(enabledSettings)).toEqual([
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
    ]);
  });
});

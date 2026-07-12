import { type Settings } from 'src/modules/core/organization/settings/entities/settings.entity';

import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from '../entities/access-credential.entity';

export type AccessCredentialExtensionSettingsKey =
  | 'hasMobileKeyAccessCredentialExtension'
  | 'hasPinCodeOnlineAccessCredentialExtension'
  | 'hasPinCodeOfflineAccessCredentialExtension'
  | 'hasKeycardOfflineAccessCredentialExtension'
  | 'hasKeycardOnlineAccessCredentialExtension';

export const SUPPORTED_ACCESS_CREDENTIAL_TYPES = [
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
] as const;

export type SupportedAccessCredentialType =
  (typeof SUPPORTED_ACCESS_CREDENTIAL_TYPES)[number];

export const ACCESS_CREDENTIAL_TYPE_EXTENSION_SETTINGS_KEY: Record<
  SupportedAccessCredentialType,
  AccessCredentialExtensionSettingsKey
> = {
  [ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY]:
    'hasMobileKeyAccessCredentialExtension',
  [ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE]:
    'hasPinCodeOnlineAccessCredentialExtension',
  [ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE]:
    'hasPinCodeOfflineAccessCredentialExtension',
  [ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE]:
    'hasKeycardOfflineAccessCredentialExtension',
  [ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE]:
    'hasKeycardOnlineAccessCredentialExtension',
};

export function isSupportedAccessCredentialType(
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
): type is SupportedAccessCredentialType {
  return (SUPPORTED_ACCESS_CREDENTIAL_TYPES as readonly string[]).includes(
    type,
  );
}

export function isAccessCredentialTypeExtensionEnabled(
  settings:
    | Pick<Settings, AccessCredentialExtensionSettingsKey>
    | null
    | undefined,
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
): boolean {
  if (!isSupportedAccessCredentialType(type)) {
    return false;
  }

  const settingsKey = ACCESS_CREDENTIAL_TYPE_EXTENSION_SETTINGS_KEY[type];
  return Boolean(settings?.[settingsKey]);
}

export function filterEnabledAccessCredentialTypes(
  settings:
    | Pick<Settings, AccessCredentialExtensionSettingsKey>
    | null
    | undefined,
  types: readonly ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM[] = SUPPORTED_ACCESS_CREDENTIAL_TYPES,
): SupportedAccessCredentialType[] {
  return types.filter(
    (type): type is SupportedAccessCredentialType =>
      isSupportedAccessCredentialType(type) &&
      isAccessCredentialTypeExtensionEnabled(settings, type),
  );
}

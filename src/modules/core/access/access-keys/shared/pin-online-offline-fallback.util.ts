import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { type AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';

/** Stored on AccessKey.error when Omnilock failed and TT Lock offline PIN was used instead. */
export const PIN_ONLINE_OFFLINE_FALLBACK_ERROR_PREFIX =
  'Online PIN failed; offline fallback used:';

export function buildPinOnlineOfflineFallbackError(reason: string): string {
  return `${PIN_ONLINE_OFFLINE_FALLBACK_ERROR_PREFIX} ${reason}`;
}

export function isPinOnlineOfflineFallbackError(
  error: string | null | undefined,
): boolean {
  return (
    typeof error === 'string' &&
    error.startsWith(PIN_ONLINE_OFFLINE_FALLBACK_ERROR_PREFIX)
  );
}

/** Offline fallback keys are re-typed as PIN_CODE_OFFLINE and keep a trace in error. */
export function isPinOnlineOfflineFallbackKey(
  key: Pick<AccessKey, 'type' | 'error'>,
): boolean {
  return (
    key.type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE &&
    isPinOnlineOfflineFallbackError(key.error)
  );
}

export function buildOfflineFallbackAccessKeyFields(
  accessKey: AccessKey,
  pinCode: string,
  reason: string,
): Pick<
  AccessKey,
  | 'type'
  | 'value'
  | 'isRecorded'
  | 'recordedAt'
  | 'isFailed'
  | 'failedAt'
  | 'error'
> {
  return {
    type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
    value: pinCode,
    isRecorded: true,
    recordedAt: new Date(),
    isFailed: false,
    failedAt: null,
    error: buildPinOnlineOfflineFallbackError(reason),
  };
}

/**
 * Promote PIN_CODE_ONLINE → PIN_CODE_OFFLINE only when every active key ended offline.
 * Mixed online + offline keys keep PIN_CODE_ONLINE at credential level.
 */
export function resolvePinOnlineCredentialTypeAfterKeys(
  credentialType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  keys: Array<Pick<AccessKey, 'type' | 'isActive'>>,
): ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM {
  if (credentialType !== ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE) {
    return credentialType;
  }

  const activeKeys = keys.filter(key => key.isActive !== false);
  if (activeKeys.length === 0) {
    return credentialType;
  }

  const allOffline = activeKeys.every(
    key => key.type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
  );

  return allOffline
    ? ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE
    : credentialType;
}

export function credentialHasMixedPinOnlineOfflineKeys(
  credentialType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  keys: Array<Pick<AccessKey, 'type' | 'isActive'>>,
): boolean {
  if (credentialType !== ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE) {
    return false;
  }

  const activeKeys = keys.filter(key => key.isActive !== false);
  if (activeKeys.length === 0) {
    return false;
  }

  const hasOnline = activeKeys.some(
    key => key.type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
  );
  const hasOffline = activeKeys.some(
    key => key.type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
  );

  return hasOnline && hasOffline;
}

import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import {
  EMAIL_TEMPLATE_ACTION_ENUM,
  EMAIL_TEMPLATE_EXTENSION_ENUM,
} from 'src/modules/core/notifications/email-templates/entities/email-template.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import {
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  AccessCredential,
} from '../entities/access-credential.entity';

export function isPinCredentialType(
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
): boolean {
  return (
    type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE ||
    type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE
  );
}

export function pickPinValueForEmail(keys: AccessKey[]): string {
  return formatPasswordAppForEmail(collectReadyPinValues(keys));
}

export function collectReadyPinValues(keys: AccessKey[]): string[] {
  return keys
    .filter(
      key => key.value != null && key.value !== '' && key.isRecorded === true,
    )
    .sort((a, b) => (a.lockSlotId ?? 0) - (b.lockSlotId ?? 0))
    .map(key => key.value as string);
}

export function buildPasscodesForEmail(
  keys: AccessKey[],
): Array<{ pin: string; lockSlotId: number }> {
  return keys
    .filter(
      key => key.value != null && key.value !== '' && key.isRecorded === true,
    )
    .sort((a, b) => (a.lockSlotId ?? 0) - (b.lockSlotId ?? 0))
    .map(key => ({
      pin: key.value as string,
      lockSlotId: key.lockSlotId,
    }));
}

export function formatPasswordAppForEmail(pinValues: string[]): string {
  if (pinValues.length === 0) {
    return '';
  }

  const uniquePins = [...new Set(pinValues)];
  if (uniquePins.length === 1) {
    return uniquePins[0];
  }

  return pinValues.join(', ');
}

export function credentialPinKeysAreReady(keys: AccessKey[]): boolean {
  if (!keys?.length) {
    return false;
  }

  return keys.every(
    key => key.value != null && key.value !== '' && key.isRecorded === true,
  );
}

export function resolvePinEmailRecipient(
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  email: string | null | undefined,
  accessPolicy: AccessPolicy,
  isStaff: boolean,
  isHotel: boolean,
): string | null {
  if (isPinCredentialType(type)) {
    return email ?? accessPolicy.owner?.email ?? null;
  }

  return null;
}

export function getPinEmailTemplateConfig(
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  isStaff: boolean,
  isHotel: boolean,
): {
  extension: EMAIL_TEMPLATE_EXTENSION_ENUM;
  action: EMAIL_TEMPLATE_ACTION_ENUM;
} | null {
  if (!isPinCredentialType(type)) {
    return null;
  }

  if (isStaff) {
    return {
      extension: EMAIL_TEMPLATE_EXTENSION_ENUM.STAFF,
      action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_PIN_CODES,
    };
  }

  if (isHotel) {
    return {
      extension: EMAIL_TEMPLATE_EXTENSION_ENUM.HOTEL,
      action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_PIN_CODES,
    };
  }

  return null;
}

export function shouldSendPinEmailImmediately(
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  useOnlineQueues: boolean,
  keys: AccessKey[],
): boolean {
  if (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE) {
    return credentialPinKeysAreReady(keys);
  }

  if (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE) {
    return !useOnlineQueues && credentialPinKeysAreReady(keys);
  }

  return false;
}

export function accessCredentialHasResolvablePin(
  accessCredential: Pick<AccessCredential, 'type'>,
  keys: AccessKey[],
): boolean {
  return (
    isPinCredentialType(accessCredential.type) && credentialPinKeysAreReady(keys)
  );
}

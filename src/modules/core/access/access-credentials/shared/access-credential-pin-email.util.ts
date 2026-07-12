import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';
import { type AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { type AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { type LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { type Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { type SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import {
  EMAIL_TEMPLATE_ACTION_ENUM,
  EMAIL_TEMPLATE_EXTENSION_ENUM,
} from 'src/modules/core/notifications/email-templates/entities/email-template.entity';

import {
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  type AccessCredential,
} from '../entities/access-credential.entity';

export interface PasscodeEmailEntry {
  pin: string;
  lockSlotId: number;
  roomLabel?: string;
  lockSlotName?: string;
}

export interface PasscodeLockSlotLookup {
  lockSlotsById: Map<
    number,
    Pick<LockSlot, 'id' | 'name' | 'subSpaceId'> & { subSpace?: SubSpace }
  >;
  subSpacesById: Map<
    number,
    Pick<SubSpace, 'id' | 'spaceId'> & { space?: Space }
  >;
  spacesById: Map<number, Pick<Space, 'id' | 'code' | 'description' | 'name'>>;
}

export function isPinCredentialType(
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
): boolean {
  return (
    type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE ||
    type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE
  );
}

export function isPinKeyReadyForEmail(
  key: AccessKey,
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
): boolean {
  const hasValue =
    key.value !== null &&
    key.value !== undefined &&
    String(key.value).trim() !== '';
  if (!hasValue) {
    return false;
  }

  if (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE) {
    return true;
  }

  return key.isRecorded === true;
}

export function pickPinValueForEmail(
  keys: AccessKey[],
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
): string {
  return formatPasswordAppForEmail(collectReadyPinValues(keys, type));
}

export function collectReadyPinValues(
  keys: AccessKey[],
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
): string[] {
  return keys
    .filter(key => isPinKeyReadyForEmail(key, type))
    .sort((a, b) => (a.lockSlotId ?? 0) - (b.lockSlotId ?? 0))
    .map(key => key.value);
}

export function buildPasscodesForEmail(
  keys: AccessKey[],
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
): Array<{ pin: string; lockSlotId: number }> {
  return keys
    .filter(key => isPinKeyReadyForEmail(key, type))
    .sort((a, b) => (a.lockSlotId ?? 0) - (b.lockSlotId ?? 0))
    .map(key => ({
      pin: key.value,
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

export function formatRoomLabelForEmail(
  space?: Pick<Space, 'id' | 'code' | 'description' | 'name'> | null,
): string | undefined {
  if (!space) {
    return undefined;
  }

  const code =
    space.code !== null && space.code !== undefined
      ? String(space.code).padStart(3, '0')
      : String(space.id).padStart(3, '0');
  const name = space.description?.trim() || space.name?.trim() || '';
  return name ? `${code} ${name}` : code;
}

export function resolveSpaceForLockSlot(
  lockSlot:
    | (Pick<LockSlot, 'subSpaceId'> & { subSpace?: SubSpace })
    | undefined,
  lookup: PasscodeLockSlotLookup,
): Pick<Space, 'id' | 'code' | 'description' | 'name'> | undefined {
  const subSpaceId = lockSlot?.subSpaceId ?? lockSlot?.subSpace?.id;
  if (subSpaceId === null || subSpaceId === undefined) {
    return undefined;
  }

  const subSpace =
    lookup.subSpacesById.get(subSpaceId) ?? lockSlot?.subSpace ?? undefined;
  const spaceId = subSpace?.spaceId ?? subSpace?.space?.id;
  if (spaceId === null || spaceId === undefined) {
    return undefined;
  }

  return lookup.spacesById.get(spaceId) ?? subSpace?.space ?? undefined;
}

export function mergePolicySpacesIntoLookup(
  lookup: PasscodeLockSlotLookup,
  policySpaces?: Array<
    Pick<Space, 'id' | 'code' | 'description' | 'name'> | null | undefined
  >,
): PasscodeLockSlotLookup {
  if (!policySpaces?.length) {
    return lookup;
  }

  for (const space of policySpaces) {
    if (space?.id !== null && space?.id !== undefined) {
      lookup.spacesById.set(space.id, space);
    }
  }

  return lookup;
}

export function enrichPasscodesForEmail(
  passcodes: Array<{ pin: string; lockSlotId: number }>,
  lookup: PasscodeLockSlotLookup,
): PasscodeEmailEntry[] {
  return passcodes.map(({ pin, lockSlotId }) => {
    const lockSlot = lookup.lockSlotsById.get(lockSlotId);
    const lockSlotName = lockSlot?.name?.trim() || `#${lockSlotId}`;
    const roomLabel = formatRoomLabelForEmail(
      resolveSpaceForLockSlot(lockSlot, lookup),
    );

    return {
      pin,
      lockSlotId,
      roomLabel,
      lockSlotName,
    };
  });
}

function getPasscodeEmailLabels(language: LANG_ENUM): {
  room: string;
  lockSlot: string;
} {
  switch (language) {
    case LANG_ENUM.SPANISH:
      return { room: 'Habitación', lockSlot: 'Cerradura' };
    case LANG_ENUM.FRENCH:
      return { room: 'Chambre', lockSlot: 'Serrure' };
    case LANG_ENUM.GERMAN:
      return { room: 'Zimmer', lockSlot: 'Schloss' };
    case LANG_ENUM.ITALIAN:
      return { room: 'Camera', lockSlot: 'Serratura' };
    default:
      return { room: 'Room', lockSlot: 'Lock slot' };
  }
}

export function formatPasscodeEmailLine(
  entry: PasscodeEmailEntry,
  language: LANG_ENUM,
): string {
  const labels = getPasscodeEmailLabels(language);
  const prefixParts: string[] = [];

  if (entry.roomLabel) {
    prefixParts.push(`${labels.room} ${entry.roomLabel}`);
  }

  if (entry.lockSlotName) {
    prefixParts.push(`${labels.lockSlot} ${entry.lockSlotName}`);
  }

  if (prefixParts.length === 0) {
    return entry.pin;
  }

  return `${prefixParts.join(' · ')}: ${entry.pin}`;
}

export function formatPasswordAppFromEnrichedPasscodes(
  passcodes: PasscodeEmailEntry[],
  language: LANG_ENUM,
): string {
  if (passcodes.length === 0) {
    return '';
  }

  const hasLabels = passcodes.some(
    entry =>
      (entry.roomLabel !== null && entry.roomLabel !== undefined) ||
      (entry.lockSlotName !== null && entry.lockSlotName !== undefined),
  );

  if (!hasLabels) {
    return formatPasswordAppForEmail(passcodes.map(entry => entry.pin));
  }

  if (passcodes.length === 1) {
    return formatPasscodeEmailLine(passcodes[0], language);
  }

  return passcodes
    .map(entry => formatPasscodeEmailLine(entry, language))
    .join(' | ');
}

export function formatPasscodesHtml(
  passcodes: PasscodeEmailEntry[],
  language: LANG_ENUM,
): string {
  return passcodes
    .map(entry => formatPasscodeEmailLine(entry, language))
    .join('<br/>');
}

export function credentialPinKeysAreReady(
  keys: AccessKey[],
  type?: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
): boolean {
  if (!keys?.length || !type || !isPinCredentialType(type)) {
    return false;
  }

  return keys.every(key => isPinKeyReadyForEmail(key, type));
}

export function resolvePinEmailRecipient(
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  email: string | null | undefined,
  accessPolicy: AccessPolicy,
): string | null {
  if (isPinCredentialType(type)) {
    return email ?? accessPolicy.owner?.email ?? null;
  }

  return null;
}

export function resolvePinEmailRecipientName(
  accessPolicy: AccessPolicy,
  emailToSend?: string | null,
): string {
  const ownerName = accessPolicy.owner?.name?.trim();
  if (ownerName) {
    return ownerName;
  }

  const email = emailToSend?.trim();
  if (email) {
    const localPart = email.split('@')[0]?.trim();
    if (localPart) {
      return localPart;
    }
  }

  return 'User';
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
    return credentialPinKeysAreReady(keys, type);
  }

  if (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE) {
    return !useOnlineQueues && credentialPinKeysAreReady(keys, type);
  }

  return false;
}

export function accessCredentialHasResolvablePin(
  accessCredential: Pick<AccessCredential, 'type'>,
  keys: AccessKey[],
): boolean {
  return (
    isPinCredentialType(accessCredential.type) &&
    credentialPinKeysAreReady(keys, accessCredential.type)
  );
}

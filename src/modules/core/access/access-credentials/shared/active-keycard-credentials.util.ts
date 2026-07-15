import {
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  type AccessCredential,
} from '../entities/access-credential.entity';

export const KEYCARD_ACCESS_CREDENTIAL_TYPES: readonly ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM[] =
  [
    ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
    ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
  ];

export function isKeycardAccessCredentialType(
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
): boolean {
  return (KEYCARD_ACCESS_CREDENTIAL_TYPES as readonly string[]).includes(type);
}

/** Active KEYCARD_ONLINE / KEYCARD_OFFLINE credentials on an access policy. */
export function findActiveKeycardCredentials(
  credentials: AccessCredential[] | null | undefined,
): AccessCredential[] {
  return (credentials ?? []).filter(
    credential =>
      credential.isActive !== false &&
      isKeycardAccessCredentialType(credential.type),
  );
}

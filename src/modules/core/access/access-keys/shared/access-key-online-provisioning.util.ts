import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { type Tenant } from 'src/modules/core/organization/tenant/entities/tenant.entity';

export const ONLINE_ACCESS_PROVISIONING_QUEUE_NAME =
  'online-access-key-provision';

export const ACCESS_PROVISIONING_TASK_STATUS_PENDING = 'PENDING';

const ONLINE_ACCESS_CREDENTIAL_TYPES = new Set([
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
]);

export function isOnlineAccessCredentialType(
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
): boolean {
  return ONLINE_ACCESS_CREDENTIAL_TYPES.has(type);
}

/** When false, online keys are provisioned synchronously against Omnilock. */
export function tenantUsesOnlineAccessQueues(
  tenant: Pick<Tenant, 'useQueues'> | null | undefined,
): boolean {
  return tenant?.useQueues === true;
}

export function buildOnlineProvisioningTaskName(
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
): string {
  return `provision-${type.toLowerCase()}`;
}

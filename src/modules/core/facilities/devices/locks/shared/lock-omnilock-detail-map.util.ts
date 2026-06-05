import { type Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { type OmnilockGetLockDetailResponseDto } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-get-lock-detail/omnilock-get-lock-detail.dto';

/** Maps Omnilock `lock/detail` fields onto core Lock columns. */
export function mapOmnilockLockDetailToLockPatch(
  detail: OmnilockGetLockDetailResponseDto,
): Partial<Lock> {
  const patch: Partial<Lock> = {};

  if (detail.lockId !== undefined) {
    patch.externalId = detail.lockId.toString();
  }
  if (detail.lockName !== undefined) {
    patch.name = detail.lockName;
  }
  if (detail.lockAlias !== undefined) {
    patch.alias = detail.lockAlias;
  }
  if (detail.lockMac !== undefined) {
    patch.macAddress = detail.lockMac;
  }
  if (detail.featureValue !== undefined) {
    patch.featureValue = detail.featureValue;
  }
  if (detail.specialValue !== undefined) {
    patch.specialValue = detail.specialValue.toString();
  }
  if (detail.firmwareRevision !== undefined) {
    patch.firmwareRevision = detail.firmwareRevision;
  }
  if (detail.autoLockTime !== undefined) {
    patch.autoLockTime = detail.autoLockTime;
  }
  if (detail.timezoneRawOffset !== undefined) {
    patch.timezoneOffset = detail.timezoneRawOffset;
  }
  if (detail.lockSound !== undefined) {
    patch.hasSound = detail.lockSound === 1;
  }

  return patch;
}

import { type AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { type Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';

import { type SubSpaceWithLockSlots } from './guest-reservation.shared';

export interface GetHotelGuestReservationResponseData {
  accessPolicy: AccessPolicy;
  /** IANA timezone for displaying UTC validity dates in the guest UI. */
  timeZone: string;
  mobileAccessKey: {
    hasCredential: boolean;
    credentialId: number | null;
    hasKeys: boolean;
    keysCount: number;
    spaces: Space[];
    subSpaces: SubSpaceWithLockSlots[];
    validFrom: Date | string | null;
    validTo: Date | string | null;
  };
}

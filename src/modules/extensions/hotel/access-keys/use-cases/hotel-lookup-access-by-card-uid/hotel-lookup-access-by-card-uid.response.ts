import { type AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { type AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { type AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';

/** Aggregated hotel access context for a scanned keycard UID. */
export interface HotelLookupAccessByCardUidResult {
  cardUid: string;
  accessKey: AccessKey;
  accessCredential: AccessCredential;
  accessPolicy: AccessPolicy;
}

export interface HotelLookupAccessByCardUidResponseDto {
  data: HotelLookupAccessByCardUidResult;
}

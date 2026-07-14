import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';

/** Aggregated staff access context for a scanned keycard UID. */
export interface StaffLookupAccessByCardUidResult {
  cardUid: string;
  accessKey: AccessKey;
  accessCredential: AccessCredential;
  accessPolicy: AccessPolicy;
}

export interface StaffLookupAccessByCardUidResponseDto {
  data: StaffLookupAccessByCardUidResult;
}

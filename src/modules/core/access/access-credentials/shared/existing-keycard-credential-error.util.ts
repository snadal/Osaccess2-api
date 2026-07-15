import { UnprocessableEntityException } from '@nestjs/common';

/** Problem Details extension code when a staff user already has an active keycard credential. */
export const EXISTING_KEYCARD_CREDENTIAL_ERROR_CODE =
  'EXISTING_KEYCARD_CREDENTIAL';

export function throwExistingKeycardCredentialException(
  existingAccessCredentialIds: number[],
): never {
  throw new UnprocessableEntityException({
    message:
      'This user already has an active keycard credential. Cancel the previous card or keep it before issuing a new one.',
    extensions: {
      code: EXISTING_KEYCARD_CREDENTIAL_ERROR_CODE,
      existingAccessCredentialIds,
    },
  });
}

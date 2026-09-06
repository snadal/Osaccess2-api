import { createHash } from 'crypto';

export function buildHotelCheckInPrepareInputHash(params: {
  spaceIds: number[];
  subSpaceIds: number[];
  validFrom: Date;
  validTo: Date;
  keycardUid?: string | null;
  lockSlotIds: number[];
  upsm?: unknown;
}): string {
  const payload = JSON.stringify({
    spaceIds: [...params.spaceIds].sort((a, b) => a - b),
    subSpaceIds: [...params.subSpaceIds].sort((a, b) => a - b),
    validFrom: params.validFrom.toISOString(),
    validTo: params.validTo.toISOString(),
    keycardUid: params.keycardUid?.trim() ?? '',
    lockSlotIds: [...params.lockSlotIds].sort((a, b) => a - b),
    upsm: params.upsm ?? null,
  });

  return createHash('sha256').update(payload).digest('hex');
}

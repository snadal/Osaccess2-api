import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { ListAccessKeysUseCase } from 'src/modules/core/access/access-keys/use-cases/list-access-keys/list-access-keys.use-case';
import { ACCESS_POLICY_ENTITY_INCLUDE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { ExecuteLockSlotRemoteOpeningUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/execute-lock-slot-remote-opening/execute-lock-slot-remote-opening.use-case';

import {
  assertHotelGuestReservationPolicy,
  findMobileAccessCredential,
  normalizeGuestReservationCode,
} from '../../guest-reservation.shared';
import { PostHotelGuestReservationRemoteOpeningDto } from './post-hotel-guest-reservation-remote-opening.dto';

@Injectable({ scope: Scope.REQUEST })
export class PostHotelGuestReservationRemoteOpeningUseCase {
  constructor(
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
    private readonly listAccessKeysUseCase: ListAccessKeysUseCase,
    private readonly executeLockSlotRemoteOpeningUseCase: ExecuteLockSlotRemoteOpeningUseCase,
  ) {}

  async execute(
    dto: PostHotelGuestReservationRemoteOpeningDto,
  ): Promise<{ data: unknown }> {
    const normalizedCode = normalizeGuestReservationCode(dto.code);
    if (!normalizedCode) {
      throw new BadRequestException('Reservation code is required.');
    }

    let accessPolicy;
    try {
      const accessPolicyResponse = await this.getAccessPolicyUseCase.execute({
        code: normalizedCode,
        includeDeleted: false,
        includeRelations: [
          ACCESS_POLICY_ENTITY_INCLUDE_ENUM.ACCESS_CREDENTIALS,
        ],
      });
      accessPolicy = accessPolicyResponse.data;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new NotFoundException('Reservation not found.');
      }
      throw error;
    }

    assertHotelGuestReservationPolicy(accessPolicy);

    const mobileCredential = findMobileAccessCredential(
      accessPolicy.accessCredentials,
    );
    if (!mobileCredential?.id) {
      throw new BadRequestException(
        'Reservation has no mobile access key; remote opening not available.',
      );
    }

    const keysResponse = await this.listAccessKeysUseCase.execute({
      accessCredentialIds: [mobileCredential.id],
      includeDeleted: false,
      page: 1,
      limit: 500,
    });
    const allowedLockSlotIds = new Set(
      (keysResponse.data ?? [])
        .map(key => key.lockSlotId)
        .filter((id): id is number => id !== null && id !== undefined),
    );

    if (!allowedLockSlotIds.has(dto.lockSlotId)) {
      throw new ForbiddenException(
        'This lock slot is not part of your reservation.',
      );
    }

    return this.executeLockSlotRemoteOpeningUseCase.execute({
      id: dto.lockSlotId,
      userId: accessPolicy.ownerId,
    });
  }
}

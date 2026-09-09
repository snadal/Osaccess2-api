import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import {
  ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
  AccessPolicy,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import {
  assertHotelGuestReservationPolicy,
  normalizeGuestReservationCode,
} from 'src/modules/extensions/hotel/guest-reservations/guest-reservation.shared';
import { AssembleUserActiveMobileKeysService } from 'src/modules/extensions/upkey/shared/assemble-user-active-mobile-keys.service';
import { UpkeyUserWithAccess } from 'src/modules/extensions/upkey/shared/upkey-user-with-access.types';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

import { UpkeyGetHotelGuestReservationDto } from './upkey-get-hotel-guest-reservation.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyGetHotelGuestReservationUseCase {
  constructor(
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly assembleUserActiveMobileKeysService: AssembleUserActiveMobileKeysService,
  ) {}

  async execute(
    dto: UpkeyGetHotelGuestReservationDto,
  ): Promise<CommonSingleResponseDto<UpkeyUserWithAccess>> {
    const normalizedCode = normalizeGuestReservationCode(dto.code);
    if (!normalizedCode) {
      throw new BadRequestException('Reservation code is required.');
    }

    let accessPolicy: AccessPolicy;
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

    if (!accessPolicy.ownerId) {
      throw new NotFoundException('Reservation not found.');
    }

    const { data: user } = await this.getUserUseCase.execute({
      id: accessPolicy.ownerId,
    });

    const assembled = await this.assembleUserActiveMobileKeysService.assemble({
      user,
      credentials: accessPolicy.accessCredentials,
    });

    return { data: assembled };
  }
}

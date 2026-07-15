import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { ListAccessKeysUseCase } from 'src/modules/core/access/access-keys/use-cases/list-access-keys/list-access-keys.use-case';
import {
  ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
  AccessPolicy,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { ListLockSlotsUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { GetHotelGuestReservationResponseData } from '../../get-hotel-guest-reservation.types';
import {
  assertHotelGuestReservationPolicy,
  buildSubSpacesWithLockSlots,
  findMobileAccessCredential,
  normalizeGuestReservationCode,
  type SubSpaceWithLockSlots,
} from '../../guest-reservation.shared';
import { GetHotelGuestReservationDto } from './get-hotel-guest-reservation.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetHotelGuestReservationUseCase {
  constructor(
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
    private readonly listAccessKeysUseCase: ListAccessKeysUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(
    code: string,
    dto: GetHotelGuestReservationDto,
  ): Promise<CommonSingleResponseDto<GetHotelGuestReservationResponseData>> {
    const normalizedCode = normalizeGuestReservationCode(code);
    if (!normalizedCode) {
      throw new BadRequestException('Reservation code is required.');
    }

    const includeRelations = Array.from(
      new Set([
        ...(dto.includeRelations ?? []),
        ACCESS_POLICY_ENTITY_INCLUDE_ENUM.ACCESS_CREDENTIALS,
        ACCESS_POLICY_ENTITY_INCLUDE_ENUM.SPACES,
        ACCESS_POLICY_ENTITY_INCLUDE_ENUM.SUB_SPACES,
      ]),
    );

    let accessPolicy: AccessPolicy;
    try {
      const accessPolicyResponse = await this.getAccessPolicyUseCase.execute({
        code: normalizedCode,
        includeDeleted: dto.includeDeleted,
        fields: dto.fields,
        includeRelations,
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

    const spaces: Space[] = (accessPolicy.spaces ?? []).filter(
      space => space?.isActive !== false,
    );
    const policySubSpaces: SubSpace[] = (accessPolicy.subSpaces ?? []).filter(
      subSpace => subSpace?.isActive !== false,
    );

    let keysCount = 0;
    let subSpaces: SubSpaceWithLockSlots[] = [];

    if (mobileCredential?.id) {
      const keysResponse = await this.listAccessKeysUseCase.execute({
        accessCredentialIds: [mobileCredential.id],
        includeDeleted: false,
        page: 1,
        limit: 500,
      });
      const keys = keysResponse.data ?? [];
      keysCount = keysResponse.meta?.pagination?.total ?? keys.length ?? 0;

      const allowedLockSlotIds = new Set(
        keys
          .map(key => key.lockSlotId)
          .filter((id): id is number => id !== null && id !== undefined),
      );

      subSpaces = await buildSubSpacesWithLockSlots({
        spaces,
        policySubSpaces,
        listLockSlotsUseCase: this.listLockSlotsUseCase,
        allowedLockSlotIds:
          allowedLockSlotIds.size > 0 ? allowedLockSlotIds : undefined,
      });
    }

    const validFrom = accessPolicy.validFrom ?? null;
    const validTo = accessPolicy.validTo ?? null;

    return {
      data: {
        accessPolicy,
        timeZone: this.requestContext.tenant?.timeZone ?? 'UTC',
        mobileAccessKey: {
          hasCredential: Boolean(mobileCredential),
          credentialId: mobileCredential?.id ?? null,
          hasKeys: keysCount > 0,
          keysCount,
          spaces,
          subSpaces,
          validFrom,
          validTo,
        },
      },
    };
  }
}

import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ListKeysUseCase } from 'src/modules/core/keys/use-cases/list-keys/list-keys.use-case';
import { ExecuteLockSlotRemoteOpeningUseCase } from 'src/modules/core/lock-slots/use-cases/execute-lock-slot-remote-opening/execute-lock-slot-remote-opening.use-case';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/modules/core/methods/entities/method.entity';
import { PERMISSION_ENTITY_INCLUDE_ENUM } from 'src/modules/core/permissions/entities/permission.entity';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';

import { PostHotelManagementRemoteOpeningDto } from './post-hotel-management-remote-opening.dto';

/**
 * Guest remote opening by reservation code.
 * 1) Load permission by code (with methods).
 * 2) Ensure reservation has MOBILE_KEY method.
 * 3) Resolve allowed lock slot IDs from method keys.
 * 4) Validate lockSlotId belongs to the reservation.
 * 5) Execute remote opening using permission owner's (guest) Omnilock credentials.
 */
@Injectable({ scope: Scope.REQUEST })
export class PostHotelManagementRemoteOpeningUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly listKeysUseCase: ListKeysUseCase,
    private readonly executeLockSlotRemoteOpeningUseCase: ExecuteLockSlotRemoteOpeningUseCase,
  ) {}

  async execute(
    dto: PostHotelManagementRemoteOpeningDto,
  ): Promise<{ data: any }> {
    const { code, lockSlotId } = dto;
    const normalizedCode = String(code).trim().toUpperCase();
    if (!normalizedCode) {
      throw new BadRequestException('Reservation code is required.');
    }

    // Load permission by code with methods to find MOBILE_KEY
    const permissionResponse = await this.getPermissionUseCase.execute({
      code: normalizedCode,
      includeDeleted: false,
      includeRelations: [PERMISSION_ENTITY_INCLUDE_ENUM.METHODS],
    });
    const permission = permissionResponse.data;
    const methods = permission?.methods ?? [];
    const mobileKeyMethod = methods.find(
      (m: { type?: string }) => m?.type === METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY,
    );
    if (!mobileKeyMethod?.id) {
      throw new BadRequestException(
        'Reservation has no mobile key method; remote opening not available.',
      );
    }

    // Resolve allowed lock slot IDs from method keys
    const keysResponse = await this.listKeysUseCase.execute({
      methodIds: [mobileKeyMethod.id],
      includeDeleted: false,
      page: 1,
      limit: 500,
    } as any);
    const allowedLockSlotIds = new Set(
      (keysResponse.data ?? [])
        .map((k: { lockSlotId?: number }) => k.lockSlotId)
        .filter((id: number | undefined) => id != null),
    );
    if (!allowedLockSlotIds.has(lockSlotId)) {
      throw new ForbiddenException(
        'This lock slot is not part of your reservation.',
      );
    }

    // Execute remote opening using permission owner's (guest) Omnilock credentials
    return this.executeLockSlotRemoteOpeningUseCase.execute({
      id: lockSlotId,
      userId: permission.ownerId,
    });
  }
}

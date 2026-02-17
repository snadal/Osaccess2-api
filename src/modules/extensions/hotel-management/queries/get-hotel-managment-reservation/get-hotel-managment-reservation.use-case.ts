import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ListKeysUseCase } from 'src/modules/core/keys/use-cases/list-keys/list-keys.use-case';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import {
  METHOD_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import {
  Permission,
  PERMISSION_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/permissions/entities/permission.entity';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { SubSpace } from 'src/modules/core/sub-spaces/entities/sub-space.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

import { GetHotelManagmentReservationDto } from './get-hotel-managment-reservation.dto';

export interface SubSpaceWithLockSlots extends SubSpace {
  lockSlots: LockSlot[];
}

export interface GetHotelManagmentReservationResponseData {
  permission: Permission;
  mobileKey: {
    hasMethod: boolean;
    methodId: number | null;
    hasKeys: boolean;
    keysCount: number;
    spaces: Space[];
    subSpaces: SubSpaceWithLockSlots[];
    lockSlots: LockSlot[];
    validFrom: Date | string | null;
    validTo: Date | string | null;
  };
}

@Injectable({ scope: Scope.REQUEST })
export class GetHotelManagmentReservationUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly listKeysUseCase: ListKeysUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
  ) {}

  async execute(
    code: string,
    dto: GetHotelManagmentReservationDto,
  ): Promise<
    CommonSingleResponseDto<GetHotelManagmentReservationResponseData>
  > {
    // Always include methods so we can verify MOBILE_KEY presence
    const includeRelations = Array.from(
      new Set([
        ...(dto.includeRelations || []),
        PERMISSION_ENTITY_INCLUDE_ENUM.METHODS,
      ]),
    );

    const permissionResponse = await this.getPermissionUseCase.execute({
      code,
      includeDeleted: dto.includeDeleted,
      fields: dto.fields,
      includeRelations,
    });

    const permission = permissionResponse.data;
    const methods = permission.methods || [];
    const mobileKeyMethod =
      methods.find(m => m?.type === METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY) || null;

    let keysCount = 0;
    let spaces: Space[] = [];
    let subSpaces: SubSpaceWithLockSlots[] = [];
    let lockSlots: LockSlot[] = [];
    if (mobileKeyMethod?.id) {
      // Load MOBILE_KEY method including spaces and subSpaces
      const methodResponse = await this.getMethodUseCase.execute({
        id: mobileKeyMethod.id,
        includeRelations: [
          METHOD_ENTITY_INCLUDE_ENUM.SPACES,
          METHOD_ENTITY_INCLUDE_ENUM.SUB_SPACES,
        ],
      });
      spaces = (methodResponse.data.spaces || []).filter(
        s => s?.isActive !== false,
      );
      const methodSubSpaces = (methodResponse.data.subSpaces || []).filter(
        ss => ss?.isActive !== false,
      );

      // Check keys existence/count for this method (via feature use-case).
      const keysResponse = await this.listKeysUseCase.execute({
        methodIds: [mobileKeyMethod.id],
        includeDeleted: false,
        page: 1,
        limit: 1,
      } as any);
      keysCount =
        keysResponse.meta?.pagination?.total ?? keysResponse.data.length;

      // Load lock slots and derive subSpaces+lockSlots for nested UI.
      // Prefer method.subSpaces if configured; fallback to spaces -> subSpaces -> lockSlots resolution.
      const spaceIds = spaces.map(s => s.id).filter(Boolean);
      if (methodSubSpaces.length > 0 || spaceIds.length > 0) {
        const lockSlotsResponse = await this.listLockSlotsUseCase.execute({
          ...(methodSubSpaces.length > 0
            ? { subSpaceIds: methodSubSpaces.map(ss => ss.id) }
            : { spaceIds }),
          includeDeleted: false,
          includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.SUB_SPACE],
          page: 1,
          limit: 2000,
        } as any);

        lockSlots = (lockSlotsResponse.data || []).filter(
          ls => ls?.isActive !== false,
        );

        // Build subSpaces from lockSlot.subSpace relation (or subSpaceId)
        const subSpaceMap = new Map<number, SubSpaceWithLockSlots>();
        for (const ls of lockSlots) {
          const ssId = ls.subSpaceId ?? (ls as any)?.subSpace?.id;
          if (!ssId) continue;

          if (!subSpaceMap.has(ssId)) {
            const baseSubSpace = (ls as any)?.subSpace
              ? { ...(ls as any).subSpace }
              : ({ id: ssId } as any);
            subSpaceMap.set(ssId, {
              ...(baseSubSpace as any),
              lockSlots: [],
            });
          }
          subSpaceMap.get(ssId).lockSlots.push(ls);
        }

        subSpaces = Array.from(subSpaceMap.values()).filter(
          ss => (ss as any)?.isActive !== false,
        );
      }
    }

    return {
      data: {
        permission,
        mobileKey: {
          hasMethod: Boolean(mobileKeyMethod),
          methodId: mobileKeyMethod?.id ?? null,
          hasKeys: keysCount > 0,
          keysCount,
          spaces,
          subSpaces,
          lockSlots,
          validFrom: permission?.validFrom ?? null,
          validTo: permission?.validTo ?? null,
        },
      },
    };
  }
}

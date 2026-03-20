import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { PERMISSION_ENTITY_TYPE_ENUM } from 'src/modules/core/permissions/entities/permission.entity';
import { CreatePermissionUseCase } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.use-case';
import { PROFILE_ENTITY_INCLUDE_ENUM } from 'src/modules/core/profiles/entities/profile.entity';
import { GetProfileUseCase } from 'src/modules/core/profiles/use-cases/get-profile/get-profile.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { CreateUserUseCase } from 'src/modules/core/users/use-cases/create-user/create-user.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementCreateUserDto } from './staff-management-create-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementCreateUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly createPermissionUseCase: CreatePermissionUseCase,
    private readonly getProfileUseCase: GetProfileUseCase,
  ) {}

  async execute(
    dto: StaffManagementCreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    if (!dto.name) {
      throw new BadRequestException('Name is required');
    }

    // Create the user with staff extension
    const userResponse = await this.createUserUseCase.execute({
      ...dto,
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
    });

    const createdUser = userResponse.data;

    // Determine permission type based on whether user has a profile with entities
    // PROFILE_BASED requires a profile with buildings/floors/spaces/subSpaces
    // INDIVIDUAL allows empty entities (permission to be edited later)
    let permissionType = PERMISSION_ENTITY_TYPE_ENUM.INDIVIDUAL;

    if (createdUser.profileId) {
      try {
        const profileResponse = await this.getProfileUseCase.execute({
          id: createdUser.profileId,
          includeRelations: [
            PROFILE_ENTITY_INCLUDE_ENUM.BUILDINGS,
            PROFILE_ENTITY_INCLUDE_ENUM.FLOORS,
            PROFILE_ENTITY_INCLUDE_ENUM.SPACES,
            PROFILE_ENTITY_INCLUDE_ENUM.SUB_SPACES,
          ],
        });
        const profile = profileResponse.data;
        const hasEntities =
          (profile.buildings && profile.buildings.length > 0) ||
          (profile.floors && profile.floors.length > 0) ||
          (profile.spaces && profile.spaces.length > 0) ||
          (profile.subSpaces && profile.subSpaces.length > 0);

        if (hasEntities) {
          permissionType = PERMISSION_ENTITY_TYPE_ENUM.PROFILE_BASED;
        }
      } catch {
        // Profile lookup failed, use INDIVIDUAL
        permissionType = PERMISSION_ENTITY_TYPE_ENUM.INDIVIDUAL;
      }
    }

    // Calculate default dates (1 year validity)
    const validFrom = new Date();
    const validTo = new Date();
    validTo.setFullYear(validTo.getFullYear() + 1);

    // Get the user ID from request (the user creating this staff)
    const userFromRequest = (this.request as any).user;
    const createdById = userFromRequest?.id || createdUser.id;

    // Create permission for the staff
    // If PROFILE_BASED: uses entities from profile (no entities needed in DTO)
    // If INDIVIDUAL: creates empty permission to be edited later
    await this.createPermissionUseCase.execute({
      ownerId: createdUser.id,
      createdById,
      type: permissionType,
      validFrom,
      validTo,
      // No entities needed - PROFILE_BASED uses profile, INDIVIDUAL creates empty
    });

    return { data: createdUser };
  }
}

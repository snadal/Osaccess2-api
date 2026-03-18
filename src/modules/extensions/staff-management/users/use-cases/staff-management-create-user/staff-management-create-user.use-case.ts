import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { PERMISSION_ENTITY_TYPE_ENUM } from 'src/modules/core/permissions/entities/permission.entity';
import { CreatePermissionUseCase } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.use-case';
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

    // Determine permission type based on whether user has a profile
    const hasProfile = !!createdUser.profileId;
    const permissionType = hasProfile
      ? PERMISSION_ENTITY_TYPE_ENUM.PROFILE_BASED
      : PERMISSION_ENTITY_TYPE_ENUM.INDIVIDUAL;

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

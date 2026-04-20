import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { ACCESS_POLICY_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { CreateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/create-access-policy/create-access-policy.use-case';
import { ACCESS_PROFILE_ENTITY_INCLUDE_ENUM } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { GetAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/get-access-profile/get-access-profile.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { CreateUserUseCase } from 'src/modules/core/iam/users/use-cases/create-user/create-user.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffManagementCreateUserDto } from './staff-management-create-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementCreateUserUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly createAccessPolicyUseCase: CreateAccessPolicyUseCase,
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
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

    // Determine accessPolicy type based on whether user has a accessProfile with entities
    // ACCESS_PROFILE_BASED requires a accessProfile with buildings/floors/spaces/subSpaces
    // INDIVIDUAL allows empty entities (accessPolicy to be edited later)
    let accessPolicyType = ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL;

    if (createdUser.accessProfileId) {
      try {
        const accessProfileResponse =
          await this.getAccessProfileUseCase.execute({
            id: createdUser.accessProfileId,
            includeRelations: [
              ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.BUILDINGS,
              ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.FLOORS,
              ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.SPACES,
              ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.SUB_SPACES,
            ],
          });
        const accessProfile = accessProfileResponse.data;
        const hasEntities =
          (accessProfile.buildings && accessProfile.buildings.length > 0) ||
          (accessProfile.floors && accessProfile.floors.length > 0) ||
          (accessProfile.spaces && accessProfile.spaces.length > 0) ||
          (accessProfile.subSpaces && accessProfile.subSpaces.length > 0);

        if (hasEntities) {
          accessPolicyType =
            ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED;
        }
      } catch {
        // AccessProfile lookup failed, use INDIVIDUAL
        accessPolicyType = ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL;
      }
    }

    // Calculate default dates (1 year validity)
    const validFrom = new Date();
    const validTo = new Date();
    validTo.setFullYear(validTo.getFullYear() + 1);

    // Get the user ID from request (the user creating this staff)
    const createdById = this.requestContext.currentUser?.id ?? createdUser.id;

    // Create accessPolicy for the staff
    // If ACCESS_PROFILE_BASED: uses entities from accessProfile (no entities needed in DTO)
    // If INDIVIDUAL: creates empty accessPolicy to be edited later
    await this.createAccessPolicyUseCase.execute({
      ownerId: createdUser.id,
      createdById,
      type: accessPolicyType,
      validFrom,
      validTo,
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
    });

    return { data: createdUser };
  }
}

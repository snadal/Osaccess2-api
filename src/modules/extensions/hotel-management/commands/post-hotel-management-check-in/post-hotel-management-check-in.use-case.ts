import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  SUB_SPACE_ENTITY_INCLUDE_ENUM,
  USER_ENTITY_EXTENSION_ENUM,
  USER_ENTITY_ROLE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { formatCodeWithZeros } from 'src/lib/utils/format/format-code-with-zeros.util';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { CreatePermissionUseCase } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.use-case';
import { Space } from 'src/modules/core/space/entities/space.entity';
import { GetSpaceListUseCase } from 'src/modules/core/space/queries/get-space-list/get-space-list.use-case';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { GetSubSpaceListUseCase } from 'src/modules/core/sub-space/queries/get-sub-space-list/get-sub-space-list.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { CreateUserUseCase } from 'src/modules/core/users/use-cases/create-user/create-user.use-case';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { PostHotelManagementCheckInDto } from 'src/modules/extensions/hotel-management/commands/post-hotel-management-check-in/post-hotel-management-check-in.dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class PostHotelManagementCheckInUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly getSpaceListUseCase: GetSpaceListUseCase,
    private readonly getSubSpaceListUseCase: GetSubSpaceListUseCase,
    private readonly createPermissionUseCase: CreatePermissionUseCase,
  ) {}

  async execute(
    postHotelManagementCheckInDto: PostHotelManagementCheckInDto,
  ): Promise<any> {
    // INPUT DESTRUCTURE

    const {
      userCreatorId,
      //email,  // Podrian usarse para el usuario guest.
      //phoneNumber,
      validFrom,
      validTo,
      spaceIds,
      subSpaceIds,
      skipWarningForInvalidLockSlots = false,
      skipWarningForConflictingPermissions = false,
      invalidateConflictingPermissions = false,
    } = postHotelManagementCheckInDto;

    // INPUT VALIDATION
    if (!userCreatorId || !validFrom || !validTo) {
      throw new BadRequestException(
        `Missing required fields. Please provide required fields. `,
      );
    }
    if (spaceIds?.length === 0 && subSpaceIds?.length === 0) {
      throw new BadRequestException(
        `At least one of the following fields must be provided: spaceIds, subSpaceIds. `,
      );
    }
    if (validFrom >= validTo) {
      throw new UnprocessableEntityException(
        `The validFrom date must be before the validTo date. `,
      );
    }

    // RELATIONS VALIDATION

    let userCreator: User = null;

    try {
      const response = await this.getUserUseCase.execute({
        id: userCreatorId,
      });
      userCreator = response.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /hotel-management/check-in', error.message);
      }
    }
    if (!userCreator) {
      throw new UnprocessableEntityException(
        `User Creator provided is not valid. `,
      );
    }

    // GET SPACES AND SUB SPACES VALIDATION FOR SPACE CODE GENERATION

    let spaces: Space[] = [];
    let subSpaces: SubSpace[] = [];
    if (spaceIds?.length > 0) {
      const spacesQuery = await this.getSpaceListUseCase.execute({
        ids: spaceIds,
      });
      spaces = spacesQuery.data;
    }
    if (subSpaceIds?.length > 0) {
      const subSpacesQuery = await this.getSubSpaceListUseCase.execute({
        ids: subSpaceIds,
        include: [SUB_SPACE_ENTITY_INCLUDE_ENUM.SPACE],
      });
      subSpaces = subSpacesQuery.data;
    }
    if (spaces.length === 0 && subSpaces.length === 0) {
      throw new UnprocessableEntityException(
        `Spaces or SubSpaces provided are not valid. Please provide at least one space or sub space. `,
      );
    }

    const spaceCode = spaces[0].code || subSpaces[0].space.code;

    // CREATE GUEST USER

    const tenant = this.request.tenant;

    let guestUser: User = null;

    this.logger.debug(
      'POST /hotel-management/check-in',
      `Creating guest user for space code: ${spaceCode}`,
    );

    const guestUserResponse = await this.createUserUseCase.execute({
      extension: USER_ENTITY_EXTENSION_ENUM.HOTEL_MANAGEMENT,
      role: USER_ENTITY_ROLE_ENUM.GUEST,
      name:
        'Guest@' +
        formatCodeWithZeros(
          tenant.infrastructureCodeDigitsForRoomSpaces,
          spaceCode,
        ),
    });
    guestUser = guestUserResponse.data;

    this.logger.debug(
      'POST /hotel-management/check-in',
      `New guest user: ${guestUser.id}`,
    );

    // CREATE PERMISSION FOR GUEST USER

    let guestPermission: Permission = null;

    this.logger.debug(
      'POST /hotel-management/check-in',
      `Creating permission for guest user ${guestUser.id} with creator ${userCreator.id}`,
    );

    const guestPermissionResponse = await this.createPermissionUseCase.execute({
      createdById: userCreator.id,
      ownerId: guestUser.id,
      validFrom: validFrom,
      validTo: validTo,
      spaceIds: spaceIds,
      subSpaceIds: subSpaceIds,
      skipWarningForInvalidLockSlots,
      skipWarningForConflictingPermissions,
      invalidateConflictingPermissions,
    });
    guestPermission = guestPermissionResponse.data;

    // EXTENSION LOG

    this.logger.debug(
      'POST /hotel-management/check-in',
      `New guest reserved permission created: ${guestPermission.id} for guest user ${guestUser.id} created by ${userCreator.id} ${userCreator.name} for spaces code ${spaces.map(space => space.code).join(', ')} and sub spaces codes ${subSpaces.map(subSpace => subSpace.space.code).join(', ')} with invalidate previous permissions: ${invalidateConflictingPermissions}`,
    );

    // RETURN DATA

    return {
      guestUser,
      guestPermission,
    };
  }
}

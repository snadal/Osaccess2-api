import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  UnprocessableEntityException,
  Inject,
} from '@nestjs/common';
import { PostHotelManagementCheckInDto } from './post-hotel-management-check-in.dto';
import { PostUserUseCase } from 'src/modules/core/user/commands/post-user/post-user.use-case';
import { User } from 'src/modules/core/user/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/user/queries/get-user/get-user.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  SUB_SPACE_ENTITY_INCLUDE_ENUM,
  USER_ENTITY_EXTENSION_ENUM,
  USER_ENTITY_ROLE_ENUM,
} from 'src/lib/constants/enum.constant';
import { GetSpaceListUseCase } from 'src/modules/core/space/queries/get-space-list/get-space-list.use-case';
import { Space } from 'src/modules/core/space/entities/space.entity';
import { GetSubSpaceListUseCase } from 'src/modules/core/sub-space/queries/get-sub-space-list/get-sub-space-list.use-case';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { formatCodeWithZeros } from 'src/lib/utils/format/format-code-with-zeros';
import { Permission } from 'src/modules/core/permission/entities/permission.entity';
import { PostPermissionUseCase } from 'src/modules/core/permission/commands/post-permission/post-permission.use-case';
import { DeletePermissionUseCase } from 'src/modules/core/permission/commands/delete-permission/delete-permission.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PostHotelManagementCheckInUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly postUserUseCase: PostUserUseCase,
    private readonly getSpaceListUseCase: GetSpaceListUseCase,
    private readonly getSubSpaceListUseCase: GetSubSpaceListUseCase,
    private readonly postPermissionUseCase: PostPermissionUseCase,
    private readonly deletePermissionUseCase: DeletePermissionUseCase,
  ) {}

  async execute(
    postHotelManagementCheckInDto: PostHotelManagementCheckInDto,
  ): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        userCreatorId,
        //email,  // Podrian usarse para el usuario guest.
        //phoneNumber,
        validFrom,
        validTo,
        spaceIds,
        subSpaceIds,
        invalidatePreviousHotelManagementCheckIns,
        overrideSkipWarning,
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
          `Spaces or SubSpaces provided are not valid. `,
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

      const guestUserResponse = await this.postUserUseCase.execute({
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

      const guestPermissionResponse = await this.postPermissionUseCase.execute({
        userCreatorId: userCreator.id,
        userOwnerId: guestUser.id,
        validFrom: validFrom,
        validTo: validTo,
        spaceIds: spaceIds,
        subSpaceIds: subSpaceIds,
        invalidatePreviousPermissions:
          invalidatePreviousHotelManagementCheckIns,
        overrideSkipWarning: overrideSkipWarning,
      });
      guestPermission = guestPermissionResponse.data;

      this.logger.debug(
        'POST /hotel-management/check-in',
        `New guest permission: ${guestPermission.id}`,
      );

      // RETURN DATA

      return {
        guestUser,
        guestPermission,
      };
    } catch (error) {
      this.logger.error(
        'POST /hotel-management/check-in',
        `Error executing hotel management check-in: ${error?.message || 'Unknown error'}`,
      );

      // Si el error ya es una HttpException, lo re-lanzamos tal como está
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException ||
        error instanceof UnprocessableEntityException
      ) {
        throw error;
      }

      // Para otros tipos de errores, los convertimos en un error más descriptivo
      const errorMessage =
        error?.message ||
        'An unexpected error occurred during hotel management check-in';
      throw new BadRequestException(errorMessage);
    }
  }
}

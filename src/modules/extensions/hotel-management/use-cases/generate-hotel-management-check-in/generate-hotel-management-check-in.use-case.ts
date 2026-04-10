import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { formatCodeWithZeros } from 'src/lib/utils/format/format-code-with-zeros.util';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { CreateMethodUseCase } from 'src/modules/core/methods/use-cases/create-method/create-method.use-case';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { CreatePermissionUseCase } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.use-case';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { ListSpacesUseCase } from 'src/modules/core/spaces/use-cases/list-spaces/list-spaces.use-case';
import {
  SUB_SPACE_ENTITY_INCLUDE_ENUM,
  SubSpace,
} from 'src/modules/core/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { CreateUserDto } from 'src/modules/core/users/use-cases/create-user/create-user.dto';
import { CreateUserUseCase } from 'src/modules/core/users/use-cases/create-user/create-user.use-case';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { ListUsersUseCase } from 'src/modules/core/users/use-cases/list-users/list-users.use-case';
import { GenerateHotelManagementCheckInDto } from 'src/modules/extensions/hotel-management/use-cases/generate-hotel-management-check-in/generate-hotel-management-check-in.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class GenerateHotelManagementCheckInUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly listSpacesUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
    private readonly createPermissionUseCase: CreatePermissionUseCase,
    private readonly createMethodUseCase: CreateMethodUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  async execute(
    generateHotelManagementCheckInDto: GenerateHotelManagementCheckInDto,
  ): Promise<any> {
    // INPUT DESTRUCTURE

    const {
      userCreatorId,
      email,
      phoneNumber,
      validFrom,
      validTo,
      code,
      spaceIds,
      subSpaceIds,
      skipWarningForInvalidLockSlots = false,
      skipWarningForConflictingPermissions = false,
      invalidateConflictingPermissions = false,
      methodTypes = [],
    } = generateHotelManagementCheckInDto;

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
      const spacesQuery = await this.listSpacesUseCase.execute({
        ids: spaceIds,
      });
      spaces = spacesQuery.data;
    }
    if (subSpaceIds?.length > 0) {
      const subSpacesQuery = await this.listSubSpacesUseCase.execute({
        ids: subSpaceIds,
        includeRelations: [SUB_SPACE_ENTITY_INCLUDE_ENUM.SPACE],
      });
      subSpaces = subSpacesQuery.data;
    }
    if (spaces.length === 0 && subSpaces.length === 0) {
      throw new UnprocessableEntityException(
        `Spaces or SubSpaces provided are not valid. Please provide at least one space or sub space. `,
      );
    }

    const spaceCode = spaces[0].code || subSpaces[0].space.code;

    const tenant = this.requestContext.tenant;
    // Código simple tipo vuelo: 6 caracteres alfanuméricos (ej. AB3X9K).
    const reservationCode =
      code ||
      (() => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        return Array.from(
          { length: 6 },
          () => chars[Math.floor(Math.random() * chars.length)],
        ).join('');
      })();

    // CREATE OR REUSE GUEST USER (BY EMAIL + EXTENSION WHEN EMAIL PROVIDED)

    let guestUser: User = null;

    this.logger.debug(
      'POST /hotel-management/check-in',
      `Creating guest user for space code: ${spaceCode}`,
    );

    // Build the guest user payload. Assign email separately to avoid
    // TypeScript's limited inference on conditional spreads.
    const baseGuestPayload: CreateUserDto = {
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
      name:
        'Guest@' +
        formatCodeWithZeros(
          tenant.infrastructureCodeDigitsForRoomSpaces,
          spaceCode,
        ),
    };
    // If email is provided, attach it so the guest can be re-used on future check-ins.
    if (email) {
      baseGuestPayload.email = email;
    }

    try {
      const guestUserResponse =
        await this.createUserUseCase.execute(baseGuestPayload);
      guestUser = guestUserResponse.data;
    } catch (error) {
      // If there's a conflict and we sent an email, try to reuse the existing user
      if (error instanceof ConflictException && email) {
        this.logger.debug(
          'POST /hotel-management/check-in',
          `Guest user with email ${email} already exists for HOTEL_MANAGEMENT extension, reusing existing user`,
        );

        // Reuse existing user via ListUsersUseCase (filter by extension, then by email in memory).
        // limit: -1 disables pagination and fetches all users for the extension.
        const existingUsersResponse = await this.listUsersUseCase.execute({
          extensions: [
            EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
          ],
          limit: -1,
        });

        const existing =
          existingUsersResponse.data.find(
            (u: User) =>
              u.email && u.email.toLowerCase() === email.toLowerCase(),
          ) ?? null;

        if (!existing) {
          // If for some reason we can't find it, propagate original error
          throw error;
        }

        guestUser = existing;
      } else {
        throw error;
      }
    }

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
      validFrom,
      validTo,
      spaceIds,
      subSpaceIds,
      skipWarningForInvalidLockSlots,
      skipWarningForConflictingPermissions,
      invalidateConflictingPermissions,
      code: reservationCode,
      isReserved: true,
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
    });
    guestPermission = guestPermissionResponse.data;

    // CREATE REQUESTED METHODS

    const createdMethods: Method[] = [];
    if (methodTypes.length > 0 && (email || phoneNumber)) {
      for (const type of methodTypes) {
        try {
          const methodResponse = await this.createMethodUseCase.execute({
            permissionId: guestPermission.id,
            type,
            email: email || undefined,
            phoneNumber: phoneNumber || undefined,
            invalidatePreviousMethods: false,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
          });
          if (methodResponse?.data) {
            createdMethods.push(methodResponse.data);
          }
        } catch (err) {
          if (!(err instanceof NotFoundException)) {
            this.logger.warn(
              'POST /hotel-management/check-in',
              `Failed to create method ${type}: ${err?.message ?? err}`,
            );
          }
        }
      }
    }

    // EXTENSION LOG

    this.logger.debug(
      'POST /hotel-management/check-in',
      `New guest reserved permission created: ${guestPermission.id} for guest user ${guestUser.id} created by ${userCreator.id} ${userCreator.name} for spaces code ${spaces.map(space => space.code).join(', ')} and sub spaces codes ${subSpaces.map(subSpace => subSpace.space.code).join(', ')} with invalidate previous permissions: ${invalidateConflictingPermissions}`,
    );

    // RETURN DATA

    return {
      guestUser,
      guestPermission,
      methods: createdMethods,
    };
  }
}

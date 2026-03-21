import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import {
  Method,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/modules/core/methods/entities/method.entity';
import { CreateMethodUseCase } from 'src/modules/core/methods/use-cases/create-method/create-method.use-case';
import { CreatePermissionUseCase } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.use-case';
import { UpdatePermissionUseCase } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.use-case';
import {
  User,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import {
  StaffManagementGenerateUserCredentialsDto,
  StaffManagementGenerateUserCredentialsResponseDto,
} from './staff-management-generate-user-credentials.dto';

interface MethodResult {
  success: boolean;
  methodId?: number;
  methodType?: string;
  error?: string;
}

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementGenerateUserCredentialsUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly createPermissionUseCase: CreatePermissionUseCase,
    private readonly updatePermissionUseCase: UpdatePermissionUseCase,
    private readonly createMethodUseCase: CreateMethodUseCase,
  ) {}

  async execute(
    dto: StaffManagementGenerateUserCredentialsDto,
  ): Promise<{ data: StaffManagementGenerateUserCredentialsResponseDto }> {
    const {
      userId: staffUserId,
      createKeycardDataOnCard,
      createKeycardDataOnLock,
      createMobileKey,
      createPinCode,
      keycardUid,
    } = dto;

    ValidationUtils.validateRequiredFields({ staffUserId });

    if (
      !createKeycardDataOnCard &&
      !createKeycardDataOnLock &&
      !createMobileKey &&
      !createPinCode
    ) {
      throw new UnprocessableEntityException(
        'At least one credential type must be selected (createKeycardDataOnCard, createKeycardDataOnLock, createMobileKey, createPinCode)',
      );
    }

    if (createKeycardDataOnLock && !keycardUid?.trim()) {
      throw new UnprocessableEntityException(
        'keycardUid is required when createKeycardDataOnLock is true. Obtain the card UID from the card reader (e.g. POST /card/uid) and send it as keycardUid.',
      );
    }

    let user: User;
    try {
      const userResponse = await this.getUserUseCase.execute({
        id: staffUserId,
        includeRelations: [
          USER_ENTITY_INCLUDE_ENUM.PROFILE,
          USER_ENTITY_INCLUDE_ENUM.CREATED_PERMISSIONS,
          USER_ENTITY_INCLUDE_ENUM.OWNED_PERMISSIONS,
        ],
      });
      user = userResponse.data;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new NotFoundException(
          `Staff user with ID ${staffUserId} not found`,
        );
      }
      throw error;
    }

    if (
      user.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'User does not belong to Staff Management extension.',
      );
    }

    if (!user.profileId || !user.profile) {
      throw new UnprocessableEntityException(
        `Staff user with ID ${staffUserId} does not have a profile assigned. Please assign a profile first.`,
      );
    }

    this.logger.info(
      'StaffManagementGenerateUserCredentialsUseCase',
      `Staff user ${staffUserId} has profile ${user.profileId}`,
    );

    const profile = user.profile;

    if (!user.ownedPermissions || user.ownedPermissions.length === 0) {
      this.logger.info(
        'StaffManagementGenerateUserCredentialsUseCase',
        `Creating new permission for user ${user.id}`,
      );

      const createPermissionResponse =
        await this.createPermissionUseCase.execute({
          createdById: user.id,
          ownerId: user.id,
          extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
          validFrom: new Date(),
          validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          buildingIds: profile.buildingIds || [],
          floorIds: profile.floorIds || [],
          spaceIds: profile.spaceIds || [],
          subSpaceIds: profile.subSpaceIds || [],
        });

      user.ownedPermissions.push(createPermissionResponse.data);
    } else {
      try {
        this.logger.info(
          'StaffManagementGenerateUserCredentialsUseCase',
          `Updating existing permission ${user.ownedPermissions[0].id} for user ${user.id} with current profile data`,
        );

        const updatePermissionResponse =
          await this.updatePermissionUseCase.execute({
            id: user.ownedPermissions[0].id,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
            buildingIds: profile.buildingIds || [],
            floorIds: profile.floorIds || [],
            spaceIds: profile.spaceIds || [],
            subSpaceIds: profile.subSpaceIds || [],
          });

        user.ownedPermissions[0] = updatePermissionResponse.data;
      } catch (error) {
        if (error instanceof NotFoundException) {
          this.logger.info(
            'StaffManagementGenerateUserCredentialsUseCase',
            `Permission ${user.ownedPermissions[0].id} not found, creating new permission for user ${user.id}`,
          );
          const createPermissionResponse =
            await this.createPermissionUseCase.execute({
              createdById: user.id,
              ownerId: user.id,
              extension:
                EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
              validFrom: new Date(),
              validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
              buildingIds: profile.buildingIds || [],
              floorIds: profile.floorIds || [],
              spaceIds: profile.spaceIds || [],
              subSpaceIds: profile.subSpaceIds || [],
            });
          user.ownedPermissions = [createPermissionResponse.data];
        } else {
          throw error;
        }
      }
    }

    const createdMethods: Method[] = [];
    const methodResults: MethodResult[] = [];

    if (createMobileKey) {
      this.logger.info(
        'StaffManagementGenerateUserCredentialsUseCase',
        `Creating MOBILE_KEY method for permission ${user.ownedPermissions[0].id}`,
      );
      try {
        const mobileKeyResponse = await this.createMethodUseCase.execute({
          permissionId: user.ownedPermissions[0].id,
          extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
          type: METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY,
          email: user.email,
        });
        createdMethods.push(mobileKeyResponse.data);
        methodResults.push({
          success: true,
          methodId: mobileKeyResponse.data.id,
          methodType: METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY,
        });
      } catch (error) {
        const errorMessage = error?.message || 'Unknown error';
        this.logger.error(
          'StaffManagementGenerateUserCredentialsUseCase',
          `Failed to create MOBILE_KEY method: ${errorMessage}`,
        );
        methodResults.push({
          success: false,
          methodType: METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY,
          error: errorMessage,
        });
        throw new BadRequestException(
          `Failed to create MOBILE_KEY method: ${errorMessage}. Stopping credential generation.`,
        );
      }
    }

    if (createPinCode) {
      this.logger.info(
        'StaffManagementGenerateUserCredentialsUseCase',
        `Creating PIN_CODE method for permission ${user.ownedPermissions[0].id}`,
      );
      try {
        const pinCodeResponse = await this.createMethodUseCase.execute({
          permissionId: user.ownedPermissions[0].id,
          extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
          type: METHOD_ENTITY_TYPE_ENUM.PIN_CODE,
        });
        createdMethods.push(pinCodeResponse.data);
        methodResults.push({
          success: true,
          methodId: pinCodeResponse.data.id,
          methodType: METHOD_ENTITY_TYPE_ENUM.PIN_CODE,
        });
      } catch (error) {
        const errorMessage = error?.message || 'Unknown error';
        this.logger.error(
          'StaffManagementGenerateUserCredentialsUseCase',
          `Failed to create PIN_CODE method: ${errorMessage}`,
        );
        methodResults.push({
          success: false,
          methodType: METHOD_ENTITY_TYPE_ENUM.PIN_CODE,
          error: errorMessage,
        });
        throw new BadRequestException(
          `Failed to create PIN_CODE method: ${errorMessage}. Stopping credential generation.`,
        );
      }
    }

    if (createKeycardDataOnLock && keycardUid?.trim()) {
      this.logger.info(
        'StaffManagementGenerateUserCredentialsUseCase',
        `Creating KEYCARD_DATA_ON_LOCK method for permission ${user.ownedPermissions[0].id} with keycardUid`,
      );
      try {
        const keycardDataOnLockResponse =
          await this.createMethodUseCase.execute({
            permissionId: user.ownedPermissions[0].id,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
            type: METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK,
            value: keycardUid.trim(),
          });
        createdMethods.push(keycardDataOnLockResponse.data);
        methodResults.push({
          success: true,
          methodId: keycardDataOnLockResponse.data.id,
          methodType: METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK,
        });
      } catch (error) {
        const errorMessage = error?.message || 'Unknown error';
        this.logger.error(
          'StaffManagementGenerateUserCredentialsUseCase',
          `Failed to create KEYCARD_DATA_ON_LOCK method: ${errorMessage}`,
        );
        methodResults.push({
          success: false,
          methodType: METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK,
          error: errorMessage,
        });
        throw new BadRequestException(
          `Failed to create KEYCARD_DATA_ON_LOCK method: ${errorMessage}. Stopping credential generation.`,
        );
      }
    }

    if (createKeycardDataOnCard) {
      this.logger.info(
        'StaffManagementGenerateUserCredentialsUseCase',
        `Creating KEYCARD_DATA_ON_CARD method for permission ${user.ownedPermissions[0].id}`,
      );
      try {
        const keycardDataOnCardResponse =
          await this.createMethodUseCase.execute({
            permissionId: user.ownedPermissions[0].id,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
            type: METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_CARD,
          });
        createdMethods.push(keycardDataOnCardResponse.data);
        methodResults.push({
          success: true,
          methodId: keycardDataOnCardResponse.data.id,
          methodType: METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_CARD,
        });
      } catch (error) {
        const errorMessage = error?.message || 'Unknown error';
        this.logger.error(
          'StaffManagementGenerateUserCredentialsUseCase',
          `Failed to create KEYCARD_DATA_ON_CARD method: ${errorMessage}`,
        );
        methodResults.push({
          success: false,
          methodType: METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_CARD,
          error: errorMessage,
        });
        throw new BadRequestException(
          `Failed to create KEYCARD_DATA_ON_CARD method: ${errorMessage}. Stopping credential generation.`,
        );
      }
    }

    return {
      data: {
        permission: {
          id: user.ownedPermissions[0].id,
          extension: user.ownedPermissions[0].extension,
          createdAt: user.ownedPermissions[0].createdAt,
          ownerId: user.ownedPermissions[0].ownerId,
          validFrom: user.ownedPermissions[0].validFrom,
          validTo: user.ownedPermissions[0].validTo,
        },
        methods: createdMethods.map(method => ({
          id: method.id,
          extension: method.extension,
          type: method.type,
          createdAt: method.createdAt,
        })),
        methodResults,
      },
    };
  }
}

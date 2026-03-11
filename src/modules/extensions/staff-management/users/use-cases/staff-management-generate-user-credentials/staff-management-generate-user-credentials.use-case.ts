import {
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
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { CreatePermissionUseCase } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.use-case';
import { UpdatePermissionUseCase } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.use-case';
import {
  User,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { StaffManagementGenerateUserCredentialsDto } from './staff-management-generate-user-credentials.dto';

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
    staffUserId: number,
    dto: StaffManagementGenerateUserCredentialsDto,
  ): Promise<{
    data: {
      permission: Partial<Permission>;
      methods: Array<Partial<Method>>;
    };
  }> {
    const {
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

    if (createMobileKey) {
      this.logger.info(
        'StaffManagementGenerateUserCredentialsUseCase',
        `Creating eKey method for permission ${user.ownedPermissions[0].id}`,
      );
      try {
        const ekeyResponse = await this.createMethodUseCase.execute({
          permissionId: user.ownedPermissions[0].id,
          extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
          type: METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY,
          email: user.email,
        });
        createdMethods.push(ekeyResponse.data);
      } catch (error) {
        this.logger.warn(
          'StaffManagementGenerateUserCredentialsUseCase',
          `Failed to create eKey method: ${error.message}`,
        );
      }
    }

    if (createPinCode) {
      this.logger.info(
        'StaffManagementGenerateUserCredentialsUseCase',
        `Creating Passcode method for permission ${user.ownedPermissions[0].id}`,
      );
      try {
        const passcodeResponse = await this.createMethodUseCase.execute({
          permissionId: user.ownedPermissions[0].id,
          extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
          type: METHOD_ENTITY_TYPE_ENUM.PIN_CODE,
        });
        createdMethods.push(passcodeResponse.data);
      } catch (error) {
        this.logger.warn(
          'StaffManagementGenerateUserCredentialsUseCase',
          `Failed to create Passcode method: ${error.message}`,
        );
      }
    }

    if (createKeycardDataOnCard) {
      this.logger.info(
        'StaffManagementGenerateUserCredentialsUseCase',
        `Creating Keycard Data On Card method for permission ${user.ownedPermissions[0].id}`,
      );
      try {
        const keycardDataOnCardResponse =
          await this.createMethodUseCase.execute({
            permissionId: user.ownedPermissions[0].id,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
            type: METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_CARD,
          });
        createdMethods.push(keycardDataOnCardResponse.data);
      } catch (error) {
        this.logger.warn(
          'StaffManagementGenerateUserCredentialsUseCase',
          `Failed to create Keycard Data On Card method: ${error.message}`,
        );
      }
    }

    if (createKeycardDataOnLock && keycardUid?.trim()) {
      this.logger.info(
        'StaffManagementGenerateUserCredentialsUseCase',
        `Creating Keycard Data On Lock method for permission ${user.ownedPermissions[0].id} with keycardUid`,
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
      } catch (error) {
        this.logger.warn(
          'StaffManagementGenerateUserCredentialsUseCase',
          `Failed to create Keycard Data On Lock method: ${error.message}`,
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
      },
    };
  }
}

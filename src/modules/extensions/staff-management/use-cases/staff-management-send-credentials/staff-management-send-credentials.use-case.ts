import {
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  Method,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/modules/core/methods/entities/method.entity';
import { CreateMethodUseCase } from 'src/modules/core/methods/use-cases/create-method/create-method.use-case';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { CreatePermissionUseCase } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.use-case';
import { ListPermissionUseCase } from 'src/modules/core/permissions/use-cases/list-permission/list-permission.use-case';
import { UpdatePermissionUseCase } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.use-case';
import {
  User,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { StaffManagementSendCredentialsDto } from './staff-management-send-credentials.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementSendCredentialsUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly listPermissionUseCase: ListPermissionUseCase,
    private readonly createPermissionUseCase: CreatePermissionUseCase,
    private readonly updatePermissionUseCase: UpdatePermissionUseCase,
    private readonly createMethodUseCase: CreateMethodUseCase,
  ) {}

  async execute(
    staffManagementSendCredentialsDto: StaffManagementSendCredentialsDto,
  ): Promise<{
    data: {
      permission: Partial<Permission>;
      methods: Array<Partial<Method>>;
    };
  }> {
    // INPUT DESTRUCTURING

    const {
      staffMemberId,
      createKeycardDataOnCard,
      createKeycardDataOnLock,
      createMobileKey,
      createPinCode,
      keycardUid,
    } = staffManagementSendCredentialsDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      staffMemberId,
    });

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

    // FIND USER (STAFF MEMBER)

    let user: User;
    try {
      const userResponse = await this.getUserUseCase.execute({
        id: staffMemberId,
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
          `Staff member with ID ${staffMemberId} not found`,
        );
      }
      throw error;
    }

    // VALIDATE PROFILE

    if (!user.profileId || !user.profile) {
      throw new UnprocessableEntityException(
        `Staff member with ID ${staffMemberId} does not have a profile assigned. Please assign a profile first.`,
      );
    }

    this.logger.info(
      'StaffManagementSendCredentialsUseCase',
      `Staff member ${staffMemberId} has profile ${user.profileId}`,
    );

    // CREATE OR UPDATE PERMISSION WITH CURRENT PROFILE DATA

    const profile = user.profile;

    if (!user.ownedPermissions || user.ownedPermissions.length === 0) {
      this.logger.info(
        'StaffManagementSendCredentialsUseCase',
        `Creating new permission for user ${user.id}`,
      );

      // Create permission with profile's infrastructure
      const createPermissionResponse =
        await this.createPermissionUseCase.execute({
          createdById: user.id,
          ownerId: user.id,
          validFrom: new Date(),
          validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
          // Luego permissions los obtendra el mismo de profiles.
          zoneIds: profile.zoneIds || [],
          floorIds: profile.floorIds || [],
          spaceIds: profile.spaceIds || [],
          subSpaceIds: profile.subSpaceIds || [],
        });

      user.ownedPermissions.push(createPermissionResponse.data);
    } else {
      // Update existing permission with current profile's infrastructure (or create if not found)
      try {
        this.logger.info(
          'StaffManagementSendCredentialsUseCase',
          `Updating existing permission ${user.ownedPermissions[0].id} for user ${user.id} with current profile data`,
        );

        const updatePermissionResponse =
          await this.updatePermissionUseCase.execute({
            id: user.ownedPermissions[0].id,
            zoneIds: profile.zoneIds || [],
            floorIds: profile.floorIds || [],
            spaceIds: profile.spaceIds || [],
            subSpaceIds: profile.subSpaceIds || [],
          });

        user.ownedPermissions[0] = updatePermissionResponse.data;
      } catch (error) {
        if (error instanceof NotFoundException) {
          this.logger.info(
            'StaffManagementSendCredentialsUseCase',
            `Permission ${user.ownedPermissions[0].id} not found, creating new permission for user ${user.id}`,
          );
          const createPermissionResponse =
            await this.createPermissionUseCase.execute({
              createdById: user.id,
              ownerId: user.id,
              validFrom: new Date(),
              validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
              zoneIds: profile.zoneIds || [],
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

    // GENERATE METHODS

    const createdMethods: Method[] = [];

    // Create eKey method
    if (createMobileKey) {
      this.logger.info(
        'StaffManagementSendCredentialsUseCase',
        `Creating eKey method for permission ${user.ownedPermissions[0].id}`,
      );
      try {
        const ekeyResponse = await this.createMethodUseCase.execute({
          permissionId: user.ownedPermissions[0].id,
          type: METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY,
          email: user.email,
        });
        createdMethods.push(ekeyResponse.data);
      } catch (error) {
        this.logger.warn(
          'StaffManagementSendCredentialsUseCase',
          `Failed to create eKey method: ${error.message}`,
        );
      }
    }

    // Create Passcode method
    if (createPinCode) {
      this.logger.info(
        'StaffManagementSendCredentialsUseCase',
        `Creating Passcode method for permission ${user.ownedPermissions[0].id}`,
      );
      try {
        const passcodeResponse = await this.createMethodUseCase.execute({
          permissionId: user.ownedPermissions[0].id,
          type: METHOD_ENTITY_TYPE_ENUM.PIN_CODE,
        });
        createdMethods.push(passcodeResponse.data);
      } catch (error) {
        this.logger.warn(
          'StaffManagementSendCredentialsUseCase',
          `Failed to create Passcode method: ${error.message}`,
        );
      }
    }

    // Create IC Card method (data on card)
    if (createKeycardDataOnCard) {
      this.logger.info(
        'StaffManagementSendCredentialsUseCase',
        `Creating Keycard Data On Card method for permission ${user.ownedPermissions[0].id}`,
      );
      try {
        const keycardDataOnCardResponse =
          await this.createMethodUseCase.execute({
            permissionId: user.ownedPermissions[0].id,
            type: METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_CARD,
          });
        createdMethods.push(keycardDataOnCardResponse.data);
      } catch (error) {
        this.logger.warn(
          'StaffManagementSendCredentialsUseCase',
          `Failed to create Keycard Data On Card method: ${error.message}`,
        );
      }
    }

    // Create Keycard Data On Lock method (value = card UID from reader)
    if (createKeycardDataOnLock && keycardUid?.trim()) {
      this.logger.info(
        'StaffManagementSendCredentialsUseCase',
        `Creating Keycard Data On Lock method for permission ${user.ownedPermissions[0].id} with keycardUid`,
      );
      try {
        const keycardDataOnLockResponse =
          await this.createMethodUseCase.execute({
            permissionId: user.ownedPermissions[0].id,
            type: METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK,
            value: keycardUid.trim(),
          });
        createdMethods.push(keycardDataOnLockResponse.data);
      } catch (error) {
        this.logger.warn(
          'StaffManagementSendCredentialsUseCase',
          `Failed to create Keycard Data On Lock method: ${error.message}`,
        );
      }
    }

    // RESPONSE

    return {
      data: {
        permission: {
          id: user.ownedPermissions[0].id,
          createdAt: user.ownedPermissions[0].createdAt,
          ownerId: user.ownedPermissions[0].ownerId,
          validFrom: user.ownedPermissions[0].validFrom,
          validTo: user.ownedPermissions[0].validTo,
        },
        methods: createdMethods.map(method => ({
          id: method.id,
          type: method.type,
          createdAt: method.createdAt,
        })),
      },
    };
  }
}

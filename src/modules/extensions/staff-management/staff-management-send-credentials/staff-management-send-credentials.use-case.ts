import {
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  METHOD_ENTITY_TYPE_ENUM,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { CreateMethodUseCase } from 'src/modules/core/methods/use-cases/create-method/create-method.use-case';
import { CreatePermissionUseCase } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.use-case';
import { ListPermissionUseCase } from 'src/modules/core/permissions/use-cases/list-permission/list-permission.use-case';
import { UpdatePermissionUseCase } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { buildListResponse, ValidationUtils } from 'src/shared/common/utils';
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
  ): Promise<CommonListResponseDto<Method>> {
    // INPUT DESTRUCTURING

    const {
      staffMemberId,
      createEkey,
      createPasscode,
      createIcCard,
      createWallet,
    } = staffManagementSendCredentialsDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      staffMemberId,
    });

    // At least one credential type must be selected
    if (!createEkey && !createPasscode && !createIcCard && !createWallet) {
      throw new UnprocessableEntityException(
        'At least one credential type must be selected (createEkey, createPasscode, createIcCard, or createWallet)',
      );
    }

    // FIND USER (STAFF MEMBER)

    let user: User;
    try {
      const userResponse = await this.getUserUseCase.execute({
        id: staffMemberId,
        includeRelations: [
          USER_ENTITY_INCLUDE_ENUM.ACCESS_GROUP,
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

    // VALIDATE ACCESS GROUP

    if (!user.accessGroupId || !user.accessGroup) {
      throw new UnprocessableEntityException(
        `Staff member with ID ${staffMemberId} does not have an access group assigned. Please assign an access group first.`,
      );
    }

    this.logger.info(
      'POST /staff-management/send-credentials',
      `Staff member ${staffMemberId} has access group ${user.accessGroupId}`,
    );

    // CREATE OR UPDATE PERMISSION WITH CURRENT ACCESS GROUP DATA

    const accessGroup = user.accessGroup;

    if (!user.ownedPermissions || user.ownedPermissions.length === 0) {
      this.logger.info(
        'POST /staff-management/send-credentials',
        `Creating new permission for user ${user.id}`,
      );

      // Create permission with access group's infrastructure
      const createPermissionResponse =
        await this.createPermissionUseCase.execute({
          createdById: user.id,
          ownerId: user.id,
          validFrom: new Date(),
          validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
          // Luego permissions los obtendra el mismo de accessGroups.
          zoneIds: accessGroup.zoneIds || [],
          floorIds: accessGroup.floorIds || [],
          spaceIds: accessGroup.spaceIds || [],
          subSpaceIds: accessGroup.subSpaceIds || [],
        });

      user.ownedPermissions.push(createPermissionResponse.data);
    } else {
      // Update existing permission with current access group's infrastructure
      this.logger.info(
        'POST /staff-management/send-credentials',
        `Updating existing permission ${user.ownedPermissions[0].id} for user ${user.id} with current access group data`,
      );

      const updatePermissionResponse =
        await this.updatePermissionUseCase.execute({
          id: user.ownedPermissions[0].id,
          zoneIds: accessGroup.zoneIds || [],
          floorIds: accessGroup.floorIds || [],
          spaceIds: accessGroup.spaceIds || [],
          subSpaceIds: accessGroup.subSpaceIds || [],
        });

      // Update the permission in the user object
      user.ownedPermissions[0] = updatePermissionResponse.data;
    }

    // GENERATE METHODS

    const createdMethods: Method[] = [];

    // Create eKey method
    if (createEkey) {
      this.logger.info(
        'POST /staff-management/send-credentials',
        `Creating eKey method for permission ${user.ownedPermissions[0].id}`,
      );
      try {
        const ekeyResponse = await this.createMethodUseCase.execute({
          userCreatorId: user.id,
          permissionId: user.ownedPermissions[0].id,
          type: METHOD_ENTITY_TYPE_ENUM.E_KEY,
          email: user.email,
        });
        createdMethods.push(ekeyResponse.data);
      } catch (error) {
        this.logger.warn(
          'POST /staff-management/send-credentials',
          `Failed to create eKey method: ${error.message}`,
        );
      }
    }

    // Create Passcode method
    if (createPasscode) {
      this.logger.info(
        'POST /staff-management/send-credentials',
        `Creating Passcode method for permission ${user.ownedPermissions[0].id}`,
      );
      try {
        const passcodeResponse = await this.createMethodUseCase.execute({
          userCreatorId: user.id,
          permissionId: user.ownedPermissions[0].id,
          type: METHOD_ENTITY_TYPE_ENUM.PASSCODE,
        });
        createdMethods.push(passcodeResponse.data);
      } catch (error) {
        this.logger.warn(
          'POST /staff-management/send-credentials',
          `Failed to create Passcode method: ${error.message}`,
        );
      }
    }

    // Create IC Card method
    if (createIcCard) {
      this.logger.info(
        'POST /staff-management/send-credentials',
        `Creating IC Card method for permission ${user.ownedPermissions[0].id}`,
      );
      try {
        const icCardResponse = await this.createMethodUseCase.execute({
          userCreatorId: user.id,
          permissionId: user.ownedPermissions[0].id,
          type: METHOD_ENTITY_TYPE_ENUM.MIFARE_CLASSIC,
        });
        createdMethods.push(icCardResponse.data);
      } catch (error) {
        this.logger.warn(
          'POST /staff-management/send-credentials',
          `Failed to create IC Card method: ${error.message}`,
        );
      }
    }

    // Create Wallet method
    if (createWallet) {
      this.logger.info(
        'POST /staff-management/send-credentials',
        `Creating Wallet method for permission ${user.ownedPermissions[0].id}`,
      );
      try {
        const walletResponse = await this.createMethodUseCase.execute({
          userCreatorId: user.id,
          permissionId: user.ownedPermissions[0].id,
          type: METHOD_ENTITY_TYPE_ENUM.WALLET,
          email: user.email,
        });
        createdMethods.push(walletResponse.data);
      } catch (error) {
        this.logger.warn(
          'POST /staff-management/send-credentials',
          `Failed to create Wallet method: ${error.message}`,
        );
      }
    }

    // RESPONSE

    return buildListResponse({
      data: createdMethods,
      total: createdMethods.length,
      page: 1,
      limit: createdMethods.length,
    });
  }
}

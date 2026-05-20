import {
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateBuildingUseCase } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/create-building/create-building.use-case';
import { CreateFloorUseCase } from 'src/modules/core/facilities/infrastructure/floors/use-cases/create-floor/create-floor.use-case';
import { CreateLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/create-lock-slot/create-lock-slot.use-case';
import { SPACE_ENTITY_TYPE_ENUM } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { CreateSpaceUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/create-space/create-space.use-case';
import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { CreateSubSpaceUseCase } from 'src/modules/core/facilities/infrastructure/sub-spaces/use-cases/create-sub-space/create-sub-space.use-case';
import { CreateDefaultRolesUseCase } from 'src/modules/core/iam/roles/use-cases/default-role/default-role.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { CreateUserUseCase } from 'src/modules/core/iam/users/use-cases/create-user/create-user.use-case';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { UpdateUserUseCase } from 'src/modules/core/iam/users/use-cases/update-user/update-user.use-case';
import { PullEmailTemplateUseCase } from 'src/modules/core/notifications/email-templates/use-cases/pull-email-template/pull-email-template.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { CreateSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/create-settings/create-settings.use-case';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { UpdateSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/update-settings/update-settings.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { LaunchTenantSeedDto } from './launch-tenant-seed.dto';

/**
 * Tenant seed:
 * 1. Create Root user (sin rol).
 * 2. Roles por defecto via `CreateDefaultRolesUseCase` (Root, Admin, Operator, Guest).
 * 3. Asignar rol Root al usuario root.
 * 4. Crear usuario Admin con rol Admin.
 * 5. Crear settings del tenant (Staff, Hotel y email notifications activos por defecto).
 * 6-10. Infraestructura de ejemplo (building, floor, spaces, lock slots).
 */

@Injectable({ scope: Scope.REQUEST })
export class LaunchTenantSeedUseCase {
  private readonly defaultTenantExtensionSettings = {
    hasStaffExtension: true,
    hasStaffSchedulersExtension: true,
    hasHotelExtension: true,
    hasEmailNotificationExtension: true,
  } as const;

  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly createDefaultRolesUseCase: CreateDefaultRolesUseCase,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly createBuildingUseCase: CreateBuildingUseCase,
    private readonly createFloorUseCase: CreateFloorUseCase,
    private readonly postSpaceUseCase: CreateSpaceUseCase,
    private readonly createSubSpaceUseCase: CreateSubSpaceUseCase,
    private readonly createLockSlotUseCase: CreateLockSlotUseCase,
    private readonly createSettingsUseCase: CreateSettingsUseCase,
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly updateSettingsUseCase: UpdateSettingsUseCase,
    private readonly pullEmailTemplateUseCase: PullEmailTemplateUseCase,
  ) {}

  // This generates a random alphanumeric password in base 36 (0-9, a-z), of exactly 8 characters and always in uppercase.
  generateRandomPassword(): string {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  }

  async execute(launchTenantSeedDto: LaunchTenantSeedDto): Promise<{
    message: string;
    data: {
      rootUserPassword: string | null;
      adminUserPassword: string | null;
      rootUser: any;
      adminUser: any;
      settings: any;
      infrastructure: any;
    };
  }> {
    try {
      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      // 1. Root user (sin rol hasta crear roles por defecto).

      const rootUserPassword: string | null = this.generateRandomPassword();
      let rootUser: any;

      try {
        rootUser = await this.createUserUseCase.execute({
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
          name: launchTenantSeedDto.rootUserName,
          email: launchTenantSeedDto.rootUserEmail,
          password: rootUserPassword,
          hasOSAccessAccount: true,
          hasUpkeyAccount: true,
        });
      } catch (error) {
        if (error instanceof ConflictException) {
          this.logger.warn(
            this.constructor.name,
            `Root user already exists (${launchTenantSeedDto.rootUserEmail}). Reusing existing user and continuing seed.`,
          );
          const existingRootUser = await this.getUserUseCase.execute({
            email: launchTenantSeedDto.rootUserEmail,
            includeSensitiveFields: true,
          });
          const rootUserId = existingRootUser.data.id;
          const hashedRootPassword = await bcrypt.hash(rootUserPassword, 10);
          await RepositoryUtils.update({
            repository: userRepository,
            criteria: rootUserId,
            partialEntity: { password: hashedRootPassword },
            operation: 'updating',
            logger: this.logger,
          });
          this.logger.info(
            this.constructor.name,
            `Root user password regenerated for existing user id=${rootUserId}.`,
          );
          rootUser = existingRootUser;
        } else {
          throw error;
        }
      }

      this.logger.info(
        this.constructor.name,
        'Creating default roles for tenant seed.',
      );

      const { rootRoleId, adminRoleId } =
        await this.createDefaultRolesUseCase.execute();

      this.logger.info(
        this.constructor.name,
        `Default roles ready. rootRoleId=${rootRoleId}, adminRoleId=${adminRoleId}.`,
      );

      await this.updateUserUseCase.execute({
        id: rootUser.data.id,
        roleId: rootRoleId,
      });

      // 2. Admin user (rol Admin).

      const adminUserPassword: string | null = this.generateRandomPassword();
      let adminUser: any;

      try {
        adminUser = await this.createUserUseCase.execute({
          roleId: adminRoleId,
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
          name: launchTenantSeedDto.adminUserName,
          email: launchTenantSeedDto.adminUserEmail,
          password: adminUserPassword,
          hasOSAccessAccount: true,
          hasUpkeyAccount: true,
        });
      } catch (error) {
        if (error instanceof ConflictException) {
          this.logger.warn(
            this.constructor.name,
            `Admin user already exists (${launchTenantSeedDto.adminUserEmail}). Reusing existing user and continuing seed.`,
          );
          const existingAdminUser = await this.getUserUseCase.execute({
            email: launchTenantSeedDto.adminUserEmail,
            includeSensitiveFields: true,
          });
          const adminUserId = existingAdminUser.data.id;
          const hashedAdminPassword = await bcrypt.hash(adminUserPassword, 10);
          await RepositoryUtils.update({
            repository: userRepository,
            criteria: adminUserId,
            partialEntity: { password: hashedAdminPassword },
            operation: 'updating',
            logger: this.logger,
          });
          this.logger.info(
            this.constructor.name,
            `Admin user password regenerated for existing user id=${adminUserId}.`,
          );
          adminUser = existingAdminUser;
          await this.updateUserUseCase.execute({
            id: adminUserId,
            roleId: adminRoleId,
          });
        } else {
          throw error;
        }
      }

      // 5. Tenant settings (singleton).

      let settingsResponse: any;

      try {
        const existingSettings = await this.getSettingsUseCase.execute({
          includeDeleted: false,
        });

        settingsResponse = await this.updateSettingsUseCase.execute({
          id: existingSettings.data.id,
          ...this.defaultTenantExtensionSettings,
        });

        this.logger.info(
          this.constructor.name,
          `Settings updated for tenant seed (id=${existingSettings.data.id}).`,
        );
      } catch (error) {
        if (error instanceof NotFoundException) {
          settingsResponse = await this.createSettingsUseCase.execute({
            ...this.defaultTenantExtensionSettings,
          });

          this.logger.info(
            this.constructor.name,
            `Settings created for tenant seed (id=${settingsResponse.data.id}).`,
          );
        } else {
          throw error;
        }
      }

      try {
        const pullResult = await this.pullEmailTemplateUseCase.execute();
        this.logger.info(
          this.constructor.name,
          `Default email templates pulled from OSAdmin (inserted=${pullResult.inserted}, skipped=${pullResult.skipped}, invalid=${pullResult.invalid}).`,
        );
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        this.logger.warn(
          this.constructor.name,
          `Could not pull default email templates from OSAdmin during seed: ${errorMessage}`,
        );
      }

      // INFRASTRUCTURE

      const infrastructureResponse: any = {
        spaces: [],
        subSpaces: [],
        lockSlots: [],
      };

      try {
        // 3. Create Example Building.

        const exampleBuildingResponse =
          await this.createBuildingUseCase.execute({
            name: 'Building',
            description: 'Main',
          });
        const exampleBuilding = exampleBuildingResponse.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example building created: ${JSON.stringify(exampleBuilding)}`,
        );

        infrastructureResponse.building = exampleBuilding;

        // 4. Create Example Floor.

        const exampleFloorResponse = await this.createFloorUseCase.execute({
          name: 'Basement',
          description: 'Access floor',
          buildingId: exampleBuilding.id,
        });
        const exampleFloor = exampleFloorResponse.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example floor created: ${JSON.stringify(exampleFloor)}`,
        );

        infrastructureResponse.floor = exampleFloor;

        // 5. Create Example Space Type Room.

        const exampleSpaceTypeRoomResponse =
          await this.postSpaceUseCase.execute({
            type: SPACE_ENTITY_TYPE_ENUM.ROOM,
            code: 1,
            name: 'Comfort room - Double bed',
            floorId: exampleFloor.id,
          });
        const exampleSpaceTypeRoom = exampleSpaceTypeRoomResponse.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example space type room created: ${JSON.stringify(exampleSpaceTypeRoom)}`,
        );

        infrastructureResponse.spaces.push(exampleSpaceTypeRoom);

        // 5. Create Sub Space for Example Space Type Room.

        const exampleSubSpaceResponse =
          await this.createSubSpaceUseCase.execute({
            type: SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
            //description: 'Comfort room - Double bed default',
            spaceId: exampleSpaceTypeRoom.id,
          });
        const exampleSubSpace = exampleSubSpaceResponse.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example sub space created: ${JSON.stringify(exampleSubSpace)}`,
        );

        infrastructureResponse.subSpaces.push(exampleSubSpace);

        // 6. Create Lock Slot for Example Sub Space.

        const exampleLockSlotResponse =
          await this.createLockSlotUseCase.execute({
            subSpaceId: exampleSubSpace.id,
          });
        const exampleLockSlot = exampleLockSlotResponse.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example lock slot created: ${JSON.stringify(exampleLockSlot)}`,
        );

        infrastructureResponse.lockSlots.push(exampleLockSlot);

        // 7. Create Example Space Type CommonArea.

        const exampleSpaceTypeCommonAreaResponse =
          await this.postSpaceUseCase.execute({
            type: SPACE_ENTITY_TYPE_ENUM.COMMON_AREA,
            code: 1,
            name: 'Reception',
            floorId: exampleFloor.id,
          });
        const exampleSpaceTypeCommonArea =
          exampleSpaceTypeCommonAreaResponse.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example space type common area created: ${JSON.stringify(exampleSpaceTypeCommonArea)}`,
        );

        infrastructureResponse.spaces.push(exampleSpaceTypeCommonArea);

        // 8. Create Sub Space for Example Space Type CommonArea.

        const exampleSubSpaceResponse2 =
          await this.createSubSpaceUseCase.execute({
            type: SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
            //description: 'Reception default',
            spaceId: exampleSpaceTypeCommonArea.id,
          });
        const exampleSubSpace2 = exampleSubSpaceResponse2.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example sub space 2 created: ${JSON.stringify(exampleSubSpace2)}`,
        );

        infrastructureResponse.subSpaces.push(exampleSubSpace2);

        // 9. Create Lock Slot for Example Sub Space.

        const exampleLockSlotResponse2 =
          await this.createLockSlotUseCase.execute({
            subSpaceId: exampleSubSpace2.id,
          });
        const exampleLockSlot2 = exampleLockSlotResponse2.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example lock slot 2 created: ${JSON.stringify(exampleLockSlot2)}`,
        );

        infrastructureResponse.lockSlots.push(exampleLockSlot2);
      } catch (error) {
        this.logger.error('Error creating example infrastructure', error);
      }

      // RESPONSE

      return {
        message: 'Tenant seed created',
        data: {
          rootUserPassword: rootUserPassword,
          adminUserPassword: adminUserPassword,
          rootUser: rootUser.data,
          adminUser: adminUser.data,
          settings: settingsResponse.data,
          infrastructure: infrastructureResponse,
        },
      };
    } catch (error) {
      this.logger.error('Error creating tenant seed', error);
      throw error;
    }
  }
}

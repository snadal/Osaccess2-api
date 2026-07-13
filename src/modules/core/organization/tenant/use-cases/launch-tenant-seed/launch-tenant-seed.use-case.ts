import {
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { CreateAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/create-access-profile/create-access-profile.use-case';
import { ListAccessProfilesUseCase } from 'src/modules/core/access/access-profiles/use-cases/list-access-profiles/list-access-profiles.use-case';
import { UpdateAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/update-access-profile/update-access-profile.use-case';
import { CreateCardReaderUseCase } from 'src/modules/core/facilities/devices/card-readers/use-cases/create-card-reader/create-card-reader.use-case';
import { GetCardReaderUseCase } from 'src/modules/core/facilities/devices/card-readers/use-cases/get-card-reader/get-card-reader.use-case';
import { CreateBuildingUseCase } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/create-building/create-building.use-case';
import { ListBuildingsUseCase } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/list-buildings/list-buildings.use-case';
import { CreateFloorUseCase } from 'src/modules/core/facilities/infrastructure/floors/use-cases/create-floor/create-floor.use-case';
import { CreateLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/create-lock-slot/create-lock-slot.use-case';
import { SPACE_ENTITY_TYPE_ENUM } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { CreateSpaceUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/create-space/create-space.use-case';
import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { CreateDefaultRolesUseCase } from 'src/modules/core/iam/roles/use-cases/default-role/default-role.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { CreateUserUseCase } from 'src/modules/core/iam/users/use-cases/create-user/create-user.use-case';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { UpdateUserUseCase } from 'src/modules/core/iam/users/use-cases/update-user/update-user.use-case';
import { PullEmailTemplateUseCase } from 'src/modules/core/notifications/email-templates/use-cases/pull-email-template/pull-email-template.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { TENANT_SEED_SETTINGS_DEFAULTS } from 'src/modules/core/organization/settings/shared/settings-defaults.util';
import { CreateSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/create-settings/create-settings.use-case';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { UpdateSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/update-settings/update-settings.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { LaunchTenantSeedDto } from './launch-tenant-seed.dto';

/**
 * Tenant seed bootstrap:
 * 1. Create Root user (no role yet).
 * 2. Default roles via `CreateDefaultRolesUseCase` (Root, Admin, Operator, Guest).
 * 3. Assign Root role via `UpdateUserUseCase` (user is not immutable until role is set).
 * 4. Create Admin user with Admin role.
 * 5. Create tenant settings (Staff, Hotel and email notifications enabled by default).
 * 6-10. Sample infrastructure (building, floor, spaces, lock slots).
 * 11. "Master Access" profile (per building) assigned to admin only (Root stays immutable).
 * 12. Sample card reader (ACR122 USB).
 */

@Injectable({ scope: Scope.REQUEST })
export class LaunchTenantSeedUseCase {
  private readonly masterAccessProfileName = 'Master Access';

  private readonly defaultTenantExtensionSettings =
    TENANT_SEED_SETTINGS_DEFAULTS;

  private readonly seedCardReader = {
    name: 'Card Reader ACR122',
    type: 'USB',
    url: 'http://localhost:8080',
    isACR: true,
  } as const;

  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly createDefaultRolesUseCase: CreateDefaultRolesUseCase,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly createBuildingUseCase: CreateBuildingUseCase,
    private readonly listBuildingsUseCase: ListBuildingsUseCase,
    private readonly createFloorUseCase: CreateFloorUseCase,
    private readonly postSpaceUseCase: CreateSpaceUseCase,
    private readonly createLockSlotUseCase: CreateLockSlotUseCase,
    private readonly createSettingsUseCase: CreateSettingsUseCase,
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly updateSettingsUseCase: UpdateSettingsUseCase,
    private readonly pullEmailTemplateUseCase: PullEmailTemplateUseCase,
    private readonly createCardReaderUseCase: CreateCardReaderUseCase,
    private readonly getCardReaderUseCase: GetCardReaderUseCase,
    private readonly createAccessProfileUseCase: CreateAccessProfileUseCase,
    private readonly listAccessProfilesUseCase: ListAccessProfilesUseCase,
    private readonly updateAccessProfileUseCase: UpdateAccessProfileUseCase,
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
      cardReader: any;
      masterAccessProfile: any;
    };
  }> {
    try {
      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      // 1. Root user (no role until default roles exist).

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

      this.logger.info(
        this.constructor.name,
        `Root user id=${rootUser.data.id} assigned roleId=${rootRoleId}.`,
      );

      // 2. Admin user (Admin role).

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

      const settingsOverrides: Record<string, unknown> = {};
      if (launchTenantSeedDto.preferredLanguage) {
        settingsOverrides.preferredLanguage =
          launchTenantSeedDto.preferredLanguage;
      }
      if (
        launchTenantSeedDto.infrastructureCodeDigitsForRoomSpaces !==
          undefined &&
        launchTenantSeedDto.infrastructureCodeDigitsForRoomSpaces !== null
      ) {
        settingsOverrides.infrastructureCodeDigitsForRoomSpaces =
          launchTenantSeedDto.infrastructureCodeDigitsForRoomSpaces;
      }

      let settingsResponse: any;

      try {
        const existingSettings = await this.getSettingsUseCase.execute({
          includeDeleted: false,
        });

        settingsResponse = await this.updateSettingsUseCase.execute({
          id: existingSettings.data.id,
          ...this.defaultTenantExtensionSettings,
          ...settingsOverrides,
        });

        this.logger.info(
          this.constructor.name,
          `Settings updated for tenant seed (id=${existingSettings.data.id}).`,
        );
      } catch (error) {
        if (error instanceof NotFoundException) {
          settingsResponse = await this.createSettingsUseCase.execute({
            ...this.defaultTenantExtensionSettings,
            ...settingsOverrides,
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
            name: 'Single bed',
            floorId: exampleFloor.id,
          });
        const exampleSpaceTypeRoom = exampleSpaceTypeRoomResponse.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example space type room created: ${JSON.stringify(exampleSpaceTypeRoom)}`,
        );

        infrastructureResponse.spaces.push(exampleSpaceTypeRoom);

        // 5. Default sub-space (already created by CreateSpaceUseCase).

        const exampleSubSpace = (exampleSpaceTypeRoom.subSpaces ?? []).find(
          subSpace => subSpace.type === SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
        );
        if (!exampleSubSpace) {
          throw new NotFoundException(
            `Default sub-space not found for space id ${exampleSpaceTypeRoom.id}.`,
          );
        }

        this.logger.info(
          'POST /tenant-seed',
          `Example sub space created: ${JSON.stringify(exampleSubSpace)}`,
        );

        infrastructureResponse.subSpaces.push(exampleSubSpace);

        // 6. Create Lock Slot for Example Sub Space.

        const exampleLockSlotResponse =
          await this.createLockSlotUseCase.execute({
            subSpaceId: exampleSubSpace.id,
            name: 'Entrance',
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

        // 8. Default sub-space (already created by CreateSpaceUseCase).

        const exampleSubSpace2 = (
          exampleSpaceTypeCommonArea.subSpaces ?? []
        ).find(
          subSpace => subSpace.type === SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
        );
        if (!exampleSubSpace2) {
          throw new NotFoundException(
            `Default sub-space not found for space id ${exampleSpaceTypeCommonArea.id}.`,
          );
        }

        this.logger.info(
          'POST /tenant-seed',
          `Example sub space 2 created: ${JSON.stringify(exampleSubSpace2)}`,
        );

        infrastructureResponse.subSpaces.push(exampleSubSpace2);

        // 9. Create Lock Slot for Example Sub Space.

        const exampleLockSlotResponse2 =
          await this.createLockSlotUseCase.execute({
            subSpaceId: exampleSubSpace2.id,
            name: 'Entrance',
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

      // MASTER ACCESS PROFILE

      let masterAccessProfile: AccessProfile | null = null;

      try {
        const buildingsResponse = await this.listBuildingsUseCase.execute({
          limit: 1000,
        });
        const buildingIds = buildingsResponse.data.map(building => building.id);

        masterAccessProfile = await this.ensureMasterAccessProfile(buildingIds);

        if (
          masterAccessProfile?.id !== null &&
          masterAccessProfile?.id !== undefined
        ) {
          // Root user is immutable after role assignment; staff access profiles apply to admin only.
          try {
            await this.assignMasterAccessProfileToUser(
              adminUser.data.id,
              masterAccessProfile.id,
            );
          } catch (error) {
            this.logger.error(
              'Error assigning Master Access profile to admin user',
              error,
            );
          }
        }
      } catch (error) {
        this.logger.error('Error creating Master Access profile', error);
      }

      // CARD READER

      let cardReaderResponse: any = null;

      try {
        cardReaderResponse = await this.createCardReaderUseCase.execute({
          ...this.seedCardReader,
        });

        this.logger.info(
          'POST /tenant-seed',
          `Example card reader created: ${JSON.stringify(cardReaderResponse.data)}`,
        );
      } catch (error) {
        if (error instanceof ConflictException) {
          this.logger.warn(
            this.constructor.name,
            `Card reader already exists (${this.seedCardReader.name}). Reusing existing card reader and continuing seed.`,
          );
          cardReaderResponse = await this.getCardReaderUseCase.execute({
            name: this.seedCardReader.name,
          });
        } else {
          this.logger.error('Error creating example card reader', error);
        }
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
          cardReader: cardReaderResponse?.data ?? null,
          masterAccessProfile,
        },
      };
    } catch (error) {
      this.logger.error('Error creating tenant seed', error);
      throw error;
    }
  }

  private async findAccessProfileByName(
    name: string,
  ): Promise<AccessProfile | null> {
    const profilesResponse = await this.listAccessProfilesUseCase.execute({
      limit: 1000,
    });
    return (
      profilesResponse.data.find(
        profile =>
          profile.name.localeCompare(name, undefined, {
            sensitivity: 'accent',
          }) === 0,
      ) ?? null
    );
  }

  private async ensureMasterAccessProfile(
    buildingIds: number[],
  ): Promise<AccessProfile | null> {
    if (buildingIds.length === 0) {
      this.logger.warn(
        this.constructor.name,
        'No buildings available to create Master Access profile.',
      );
      return null;
    }

    try {
      const createdProfileResponse =
        await this.createAccessProfileUseCase.execute({
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
          name: this.masterAccessProfileName,
          description:
            'Full access across selected buildings (all floors and spaces).',
          buildingIds,
        });

      this.logger.info(
        this.constructor.name,
        `Master Access profile created (id=${createdProfileResponse.data.id}, buildings=${buildingIds.join(',')}).`,
      );

      return createdProfileResponse.data;
    } catch (error) {
      if (!(error instanceof ConflictException)) {
        throw error;
      }

      const existingProfile = await this.findAccessProfileByName(
        this.masterAccessProfileName,
      );
      if (!existingProfile) {
        throw error;
      }

      const updatedProfileResponse =
        await this.updateAccessProfileUseCase.execute({
          id: existingProfile.id,
          buildingIds,
        });

      this.logger.info(
        this.constructor.name,
        `Master Access profile updated (id=${updatedProfileResponse.data.id}, buildings=${buildingIds.join(',')}).`,
      );

      return updatedProfileResponse.data;
    }
  }

  private async assignMasterAccessProfileToUser(
    userId: number,
    accessProfileId: number,
  ): Promise<void> {
    await this.updateUserUseCase.execute({
      id: userId,
      accessProfileId,
    });

    this.logger.info(
      this.constructor.name,
      `User id=${userId} assigned to Master Access profile id=${accessProfileId}.`,
    );
  }
}

import {
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { RemigrationService } from 'src/database/use-cases/remigration/remigration.service';
import { SEED_CARD_READER } from 'src/modules/core/organization/tenant/shared/tenant-seed.constants';
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { CreateAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/create-access-profile/create-access-profile.use-case';
import { ListAccessProfilesUseCase } from 'src/modules/core/access/access-profiles/use-cases/list-access-profiles/list-access-profiles.use-case';
import { UpdateAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/update-access-profile/update-access-profile.use-case';
import { CreateCardReaderUseCase } from 'src/modules/core/facilities/devices/card-readers/use-cases/create-card-reader/create-card-reader.use-case';
import { GetCardReaderUseCase } from 'src/modules/core/facilities/devices/card-readers/use-cases/get-card-reader/get-card-reader.use-case';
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
 * Tenant seed bootstrap (minimal — no demo infrastructure):
 * 1. Create Root user (no role yet).
 * 2. Default roles via `CreateDefaultRolesUseCase` (Root, Admin, Operator, Guest).
 * 3. Assign Root role via `UpdateUserUseCase` (user is not immutable until role is set).
 * 4. Create Admin user with Admin role (skipped on migration; existing Admin is removed).
 * 5. Create tenant settings (Staff, Hotel and email notifications enabled by default).
 * 6. Empty "Master Access" profile assigned to admin only (Root stays immutable).
 * 7. Sample card reader (ACR122 USB) — skipped on migration.
 */

@Injectable({ scope: Scope.REQUEST })
export class LaunchTenantSeedUseCase {
  private readonly masterAccessProfileName = 'Master Access';

  private readonly defaultTenantExtensionSettings =
    TENANT_SEED_SETTINGS_DEFAULTS;

  private readonly seedCardReader = SEED_CARD_READER;

  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly remigrationService: RemigrationService,
    private readonly createDefaultRolesUseCase: CreateDefaultRolesUseCase,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly getUserUseCase: GetUserUseCase,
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

      // 2. Admin user (Admin role). Skipped when tenant originates from migration.

      const skipAdminAndSample = Boolean(
        launchTenantSeedDto.skipAdminAndSample,
      );
      let adminUserPassword: string | null = null;
      let adminUser: any = null;

      if (!skipAdminAndSample) {
        adminUserPassword = this.generateRandomPassword();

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
            const hashedAdminPassword = await bcrypt.hash(
              adminUserPassword,
              10,
            );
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
      } else {
        this.logger.info(
          this.constructor.name,
          'Migration origin: skipping example admin user and removing any existing non-Root users (Admin included).',
        );
        const dataSource = await this.repositoryService.getDataSource();
        await this.remigrationService.removeNonRootUsers(dataSource);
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

      // No demo infrastructure — hotel starts empty (migration / real setup fills it).
      const infrastructureResponse = {
        spaces: [],
        subSpaces: [],
        lockSlots: [],
      };

      // MASTER ACCESS PROFILE (empty — no buildings/floors/spaces)

      let masterAccessProfile: AccessProfile | null = null;

      try {
        masterAccessProfile = await this.ensureMasterAccessProfile();

        if (
          masterAccessProfile?.id !== null &&
          masterAccessProfile?.id !== undefined &&
          adminUser?.data?.id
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

      // CARD READER (example seed — skipped for migrated tenants)

      let cardReaderResponse: any = null;

      if (skipAdminAndSample) {
        this.logger.info(
          this.constructor.name,
          'Migration origin: skipping sample card reader.',
        );
      } else {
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
      }

      // RESPONSE

      return {
        message: 'Tenant seed created',
        data: {
          rootUserPassword: rootUserPassword,
          adminUserPassword: adminUserPassword,
          rootUser: rootUser.data,
          adminUser: adminUser?.data ?? null,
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

  private async ensureMasterAccessProfile(): Promise<AccessProfile | null> {
    try {
      const createdProfileResponse =
        await this.createAccessProfileUseCase.execute({
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
          name: this.masterAccessProfileName,
          description:
            'Full access across selected buildings (all floors and spaces).',
          buildingIds: [],
        });

      this.logger.info(
        this.constructor.name,
        `Master Access profile created empty (id=${createdProfileResponse.data.id}).`,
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
          buildingIds: [],
        });

      this.logger.info(
        this.constructor.name,
        `Master Access profile reset empty (id=${updatedProfileResponse.data.id}).`,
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

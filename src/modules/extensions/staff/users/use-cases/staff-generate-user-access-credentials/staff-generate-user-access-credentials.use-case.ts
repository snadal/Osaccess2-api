import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { CreateAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/create-access-credential/create-access-credential.use-case';
import {
  ACCESS_POLICY_ENTITY_TYPE_ENUM,
  AccessPolicy,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { CreateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/create-access-policy/create-access-policy.use-case';
import { UpdateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/update-access-policy/update-access-policy.use-case';
import {
  User,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import {
  StaffGenerateUserAccessCredentialsDto,
  StaffGenerateUserAccessCredentialsResponseDto,
} from './staff-generate-user-access-credentials.dto';

interface AccessCredentialResult {
  success: boolean;
  accessCredentialId?: number;
  accessCredentialType?: string;
  error?: string;
}

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

@Injectable({ scope: Scope.REQUEST })
export class StaffGenerateUserAccessCredentialsUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly createAccessPolicyUseCase: CreateAccessPolicyUseCase,
    private readonly updateAccessPolicyUseCase: UpdateAccessPolicyUseCase,
    private readonly createAccessCredentialUseCase: CreateAccessCredentialUseCase,
  ) {}

  async execute(dto: StaffGenerateUserAccessCredentialsDto): Promise<{
    data: StaffGenerateUserAccessCredentialsResponseDto;
  }> {
    const {
      userId: staffUserId,
      createAccessKeycardDataOnCard,
      createAccessKeycardDataOnLock,
      createMobileAccessKey,
      createPinCode,
      keycardUid,
    } = dto;

    ValidationUtils.validateRequiredFields({ staffUserId });

    if (
      !createAccessKeycardDataOnCard &&
      !createAccessKeycardDataOnLock &&
      !createMobileAccessKey &&
      !createPinCode
    ) {
      throw new UnprocessableEntityException(
        'At least one access-credential type must be selected (createAccessKeycardDataOnCard, createAccessKeycardDataOnLock, createMobileAccessKey, createPinCode)',
      );
    }

    if (createAccessKeycardDataOnLock && !keycardUid?.trim()) {
      throw new UnprocessableEntityException(
        'access-keycardUid is required when createAccessKeycardDataOnLock is true. Obtain the card UID from the card reader (e.g. POST /card/uid) and send it as access-keycardUid.',
      );
    }

    const user = await this.loadStaffUser(staffUserId);
    const accessPolicy = await this.ensureAccessPolicyForCredentials(user);

    const createdAccessCredentials: AccessCredential[] = [];
    const accessCredentialResults: AccessCredentialResult[] = [];

    if (createMobileAccessKey) {
      this.logger.info(
        'StaffGenerateUserAccessCredentialsUseCase',
        `Creating MOBILE_ACCESS_KEY access-credential for access-policy ${accessPolicy.id}`,
      );
      try {
        const mobileAccessKeyResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: accessPolicy.id,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
            email: user.email,
          });
        createdAccessCredentials.push(mobileAccessKeyResponse.data);
        accessCredentialResults.push({
          success: true,
          accessCredentialId: mobileAccessKeyResponse.data.id,
          accessCredentialType:
            ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
        });
      } catch (error) {
        const errorMessage = error?.message || 'Unknown error';
        this.logger.error(
          'StaffGenerateUserAccessCredentialsUseCase',
          `Failed to create MOBILE_ACCESS_KEY access-credential: ${errorMessage}`,
        );
        accessCredentialResults.push({
          success: false,
          accessCredentialType:
            ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
          error: errorMessage,
        });
        throw new BadRequestException(
          `Failed to create MOBILE_ACCESS_KEY access-credential: ${errorMessage}. Stopping access-credential generation.`,
        );
      }
    }

    if (createPinCode) {
      this.logger.info(
        'StaffGenerateUserAccessCredentialsUseCase',
        `Creating PIN_CODE access-credential for access-policy ${accessPolicy.id}`,
      );
      try {
        const pinCodeResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: accessPolicy.id,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE,
          });
        createdAccessCredentials.push(pinCodeResponse.data);
        accessCredentialResults.push({
          success: true,
          accessCredentialId: pinCodeResponse.data.id,
          accessCredentialType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE,
        });
      } catch (error) {
        const errorMessage = error?.message || 'Unknown error';
        this.logger.error(
          'StaffGenerateUserAccessCredentialsUseCase',
          `Failed to create PIN_CODE access-credential: ${errorMessage}`,
        );
        accessCredentialResults.push({
          success: false,
          accessCredentialType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE,
          error: errorMessage,
        });
        throw new BadRequestException(
          `Failed to create PIN_CODE access-credential: ${errorMessage}. Stopping access-credential generation.`,
        );
      }
    }

    if (createAccessKeycardDataOnLock && keycardUid?.trim()) {
      this.logger.info(
        'StaffGenerateUserAccessCredentialsUseCase',
        `Creating ACCESS_KEYCARD_DATA_ON_LOCK access-credential for access-policy ${accessPolicy.id} with access-keycardUid`,
      );
      try {
        const keycardDataOnLockResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: accessPolicy.id,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_LOCK,
            value: keycardUid.trim(),
          });
        createdAccessCredentials.push(keycardDataOnLockResponse.data);
        accessCredentialResults.push({
          success: true,
          accessCredentialId: keycardDataOnLockResponse.data.id,
          accessCredentialType:
            ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_LOCK,
        });
      } catch (error) {
        const errorMessage = error?.message || 'Unknown error';
        this.logger.error(
          'StaffGenerateUserAccessCredentialsUseCase',
          `Failed to create ACCESS_KEYCARD_DATA_ON_LOCK access-credential: ${errorMessage}`,
        );
        accessCredentialResults.push({
          success: false,
          accessCredentialType:
            ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_LOCK,
          error: errorMessage,
        });
        throw new BadRequestException(
          `Failed to create ACCESS_KEYCARD_DATA_ON_LOCK access-credential: ${errorMessage}. Stopping access-credential generation.`,
        );
      }
    }

    if (createAccessKeycardDataOnCard) {
      this.logger.info(
        'StaffGenerateUserAccessCredentialsUseCase',
        `Creating ACCESS_KEYCARD_DATA_ON_CARD access-credential for access-policy ${accessPolicy.id}`,
      );
      try {
        const keycardDataOnCardResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: accessPolicy.id,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_CARD,
          });
        createdAccessCredentials.push(keycardDataOnCardResponse.data);
        accessCredentialResults.push({
          success: true,
          accessCredentialId: keycardDataOnCardResponse.data.id,
          accessCredentialType:
            ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_CARD,
        });
      } catch (error) {
        const errorMessage = error?.message || 'Unknown error';
        this.logger.error(
          'StaffGenerateUserAccessCredentialsUseCase',
          `Failed to create ACCESS_KEYCARD_DATA_ON_CARD access-credential: ${errorMessage}`,
        );
        accessCredentialResults.push({
          success: false,
          accessCredentialType:
            ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_CARD,
          error: errorMessage,
        });
        throw new BadRequestException(
          `Failed to create ACCESS_KEYCARD_DATA_ON_CARD access-credential: ${errorMessage}. Stopping access-credential generation.`,
        );
      }
    }

    return {
      data: {
        accessPolicy: {
          id: accessPolicy.id,
          extension: accessPolicy.extension,
          createdAt: accessPolicy.createdAt,
          ownerId: accessPolicy.ownerId,
          validFrom: accessPolicy.validFrom,
          validTo: accessPolicy.validTo,
        },
        accessCredentials: createdAccessCredentials.map(accessCredential => ({
          id: accessCredential.id,
          extension: accessCredential.extension,
          type: accessCredential.type,
          createdAt: accessCredential.createdAt,
        })),
        accessCredentialResults,
      },
    };
  }

  private async loadStaffUser(staffUserId: number): Promise<User> {
    let user: User;
    try {
      const userResponse = await this.getUserUseCase.execute({
        id: staffUserId,
        includeRelations: [
          USER_ENTITY_INCLUDE_ENUM.ACCESS_PROFILE,
          USER_ENTITY_INCLUDE_ENUM.CREATED_ACCESS_POLICIES,
          USER_ENTITY_INCLUDE_ENUM.OWNED_ACCESS_POLICIES,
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

    if (user.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      throw new UnprocessableEntityException(
        'User does not belong to Staff extension.',
      );
    }

    return user;
  }

  /**
   * Resolves the access policy used for credential generation.
   * - INDIVIDUAL: uses existing policy as-is (infrastructure already on the policy).
   * - ACCESS_PROFILE_BASED: syncs infrastructure from the user's access profile.
   * - Missing policy: creates from profile or an empty INDIVIDUAL policy.
   */
  private async ensureAccessPolicyForCredentials(
    user: User,
  ): Promise<AccessPolicy> {
    const existingPolicy = this.resolveActiveOwnedAccessPolicy(user);

    if (existingPolicy) {
      if (this.shouldSyncPolicyFromAccessProfile(user, existingPolicy)) {
        return this.syncPolicyFromAccessProfile(user, existingPolicy);
      }

      this.logger.info(
        'StaffGenerateUserAccessCredentialsUseCase',
        `Using existing access-policy ${existingPolicy.id} for user ${user.id}`,
      );
      return existingPolicy;
    }

    if (user.accessProfileId && user.accessProfile) {
      return this.createPolicyFromAccessProfile(user);
    }

    return this.createEmptyIndividualPolicy(user);
  }

  private resolveActiveOwnedAccessPolicy(user: User): AccessPolicy | null {
    const policies = user.ownedAccessPolicies ?? [];
    return (
      policies.find(policy => policy.isActive !== false) ?? policies[0] ?? null
    );
  }

  private shouldSyncPolicyFromAccessProfile(
    user: User,
    policy: AccessPolicy,
  ): boolean {
    return (
      policy.type === ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED &&
      user.accessProfileId !== null &&
      user.accessProfileId !== undefined &&
      user.accessProfile !== null &&
      user.accessProfile !== undefined
    );
  }

  private accessProfileInfrastructure(user: User): {
    buildingIds: number[];
    floorIds: number[];
    spaceIds: number[];
    subSpaceIds: number[];
  } {
    const accessProfile = user.accessProfile;
    return {
      buildingIds: accessProfile.buildingIds || [],
      floorIds: accessProfile.floorIds || [],
      spaceIds: accessProfile.spaceIds || [],
      subSpaceIds: accessProfile.subSpaceIds || [],
    };
  }

  private defaultPolicyValidity(): { validFrom: Date; validTo: Date } {
    const validFrom = new Date();
    const validTo = new Date(Date.now() + ONE_YEAR_MS);
    return { validFrom, validTo };
  }

  private async createPolicyFromAccessProfile(
    user: User,
  ): Promise<AccessPolicy> {
    this.logger.info(
      'StaffGenerateUserAccessCredentialsUseCase',
      `Creating new access-policy from access-profile ${user.accessProfileId} for user ${user.id}`,
    );

    const { validFrom, validTo } = this.defaultPolicyValidity();
    const infrastructure = this.accessProfileInfrastructure(user);

    const createAccessPolicyResponse =
      await this.createAccessPolicyUseCase.execute({
        createdById: user.id,
        ownerId: user.id,
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
        validFrom,
        validTo,
        ...infrastructure,
      });

    return createAccessPolicyResponse.data;
  }

  private async createEmptyIndividualPolicy(user: User): Promise<AccessPolicy> {
    this.logger.info(
      'StaffGenerateUserAccessCredentialsUseCase',
      `Creating empty INDIVIDUAL access-policy for user ${user.id}`,
    );

    const { validFrom, validTo } = this.defaultPolicyValidity();

    const createAccessPolicyResponse =
      await this.createAccessPolicyUseCase.execute({
        createdById: user.id,
        ownerId: user.id,
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
        validFrom,
        validTo,
      });

    return createAccessPolicyResponse.data;
  }

  private async syncPolicyFromAccessProfile(
    user: User,
    policy: AccessPolicy,
  ): Promise<AccessPolicy> {
    const infrastructure = this.accessProfileInfrastructure(user);

    try {
      this.logger.info(
        'StaffGenerateUserAccessCredentialsUseCase',
        `Updating access-policy ${policy.id} for user ${user.id} with access-profile ${user.accessProfileId} data`,
      );

      const updateAccessPolicyResponse =
        await this.updateAccessPolicyUseCase.execute({
          id: policy.id,
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
          ...infrastructure,
        });

      return updateAccessPolicyResponse.data;
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.info(
          'StaffGenerateUserAccessCredentialsUseCase',
          `AccessPolicy ${policy.id} not found, creating new access-policy for user ${user.id}`,
        );
        return this.createPolicyFromAccessProfile(user);
      }
      throw error;
    }
  }
}

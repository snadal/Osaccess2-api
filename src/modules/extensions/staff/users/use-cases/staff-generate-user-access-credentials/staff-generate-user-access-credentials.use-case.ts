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
import { resolveAccessCredentialEmailLanguage } from 'src/modules/core/access/access-credentials/shared/resolve-access-credential-email-language.util';
import { CreateAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/create-access-credential/create-access-credential.use-case';
import {
  ACCESS_POLICY_ENTITY_TYPE_ENUM,
  AccessPolicy,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { CreateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/create-access-policy/create-access-policy.use-case';
import { UpdateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/update-access-policy/update-access-policy.use-case';
import { GetAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/get-access-profile/get-access-profile.use-case';
import {
  User,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { EnsureStaffUserAccessPolicyService } from '../../shared/ensure-staff-user-access-policy.service';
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

/**
 * Generates access credentials for a staff user.
 *
 * On per-type failures, continues with remaining selected types (aligned with hotel).
 * Returns mixed accessCredentialResults when some types fail. Throws only when
 * every requested type fails.
 */
@Injectable({ scope: Scope.REQUEST })
export class StaffGenerateUserAccessCredentialsUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly ensureStaffUserAccessPolicyService: EnsureStaffUserAccessPolicyService,
    private readonly createAccessPolicyUseCase: CreateAccessPolicyUseCase,
    private readonly updateAccessPolicyUseCase: UpdateAccessPolicyUseCase,
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
    private readonly createAccessCredentialUseCase: CreateAccessCredentialUseCase,
    private readonly getSettingsUseCase: GetSettingsUseCase,
  ) {}

  async execute(dto: StaffGenerateUserAccessCredentialsDto): Promise<{
    data: StaffGenerateUserAccessCredentialsResponseDto;
  }> {
    const {
      userId: staffUserId,
      createKeycardOffline,
      createKeycardOnline,
      createMobileKey,
      createPinCodeOnline: createPinCodeOnlineFlag,
      createPinCode,
      createPinCodeOffline,
      keycardUid,
      invalidatePreviousAccessCredentials = false,
    } = dto;

    const createPinCodeOnline = createPinCodeOnlineFlag || createPinCode;

    ValidationUtils.validateRequiredFields({ staffUserId });

    if (
      !createKeycardOffline &&
      !createKeycardOnline &&
      !createMobileKey &&
      !createPinCodeOnline &&
      !createPinCodeOffline
    ) {
      throw new UnprocessableEntityException(
        'At least one access-credential type must be selected (createKeycardOffline, createKeycardOnline, createMobileKey, createPinCodeOnline, createPinCodeOffline)',
      );
    }

    if (createKeycardOnline && !keycardUid?.trim()) {
      throw new UnprocessableEntityException(
        'keycardUid is required when createKeycardOnline is true. Obtain the card UID from the card reader (e.g. POST /card/uid) and send it as keycardUid.',
      );
    }

    if (createKeycardOffline && !keycardUid?.trim()) {
      throw new UnprocessableEntityException(
        'keycardUid is required when createKeycardOffline is true. Obtain the card UID from the card reader (e.g. POST /card/uid) and send it as keycardUid.',
      );
    }

    const user = await this.loadStaffUser(staffUserId);
    const hydratedUser = await this.hydrateAccessProfileIfNeeded(user);
    const accessPolicy =
      await this.ensureAccessPolicyForCredentials(hydratedUser);
    const activeSettings = await getActiveSettings(this.getSettingsUseCase);
    const emailLanguage = resolveAccessCredentialEmailLanguage(
      undefined,
      activeSettings?.preferredLanguage,
    );

    const createdAccessCredentials: AccessCredential[] = [];
    const accessCredentialResults: AccessCredentialResult[] = [];

    if (createMobileKey) {
      this.logger.info(
        'StaffGenerateUserAccessCredentialsUseCase',
        `Creating MOBILE_KEY access-credential for access-policy ${accessPolicy.id}`,
      );
      try {
        const mobileAccessKeyResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: accessPolicy.id,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
            email: user.email,
            emailLanguage,
          });
        createdAccessCredentials.push(mobileAccessKeyResponse.data);
        accessCredentialResults.push({
          success: true,
          accessCredentialId: mobileAccessKeyResponse.data.id,
          accessCredentialType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
        });
      } catch (error) {
        this.handleCredentialCreationError(
          accessCredentialResults,
          ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
          error,
        );
      }
    }

    if (createPinCodeOnline) {
      this.logger.info(
        'StaffGenerateUserAccessCredentialsUseCase',
        `Creating PIN_CODE_ONLINE access-credential for access-policy ${accessPolicy.id}`,
      );
      try {
        const pinCodeResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: accessPolicy.id,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
            email: user.email,
            emailLanguage,
          });
        createdAccessCredentials.push(pinCodeResponse.data);
        accessCredentialResults.push({
          success: true,
          accessCredentialId: pinCodeResponse.data.id,
          accessCredentialType:
            ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        });
      } catch (error) {
        this.handleCredentialCreationError(
          accessCredentialResults,
          ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
          error,
        );
      }
    }

    if (createPinCodeOffline) {
      this.logger.info(
        'StaffGenerateUserAccessCredentialsUseCase',
        `Creating PIN_CODE_OFFLINE access-credential for access-policy ${accessPolicy.id}`,
      );
      try {
        const pinCodeOfflineResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: accessPolicy.id,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
            email: user.email,
            emailLanguage,
          });
        createdAccessCredentials.push(pinCodeOfflineResponse.data);
        accessCredentialResults.push({
          success: true,
          accessCredentialId: pinCodeOfflineResponse.data.id,
          accessCredentialType:
            ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
        });
      } catch (error) {
        this.handleCredentialCreationError(
          accessCredentialResults,
          ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
          error,
        );
      }
    }

    if (createKeycardOnline && keycardUid?.trim()) {
      this.logger.info(
        'StaffGenerateUserAccessCredentialsUseCase',
        `Creating KEYCARD_ONLINE access-credential for access-policy ${accessPolicy.id} with keycardUid`,
      );
      try {
        const keycardDataOnLockResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: accessPolicy.id,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
            value: keycardUid.trim(),
            emailLanguage,
            invalidatePreviousAccessCredentials,
          });
        createdAccessCredentials.push(keycardDataOnLockResponse.data);
        accessCredentialResults.push({
          success: true,
          accessCredentialId: keycardDataOnLockResponse.data.id,
          accessCredentialType:
            ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
        });
      } catch (error) {
        this.handleCredentialCreationError(
          accessCredentialResults,
          ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
          error,
        );
      }
    }

    if (createKeycardOffline) {
      this.logger.info(
        'StaffGenerateUserAccessCredentialsUseCase',
        `Creating KEYCARD_OFFLINE access-credential for access-policy ${accessPolicy.id}`,
      );
      try {
        const keycardDataOnCardResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: accessPolicy.id,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
            keycardUid: keycardUid.trim(),
            emailLanguage,
            invalidatePreviousAccessCredentials,
          });
        createdAccessCredentials.push(keycardDataOnCardResponse.data);
        accessCredentialResults.push({
          success: true,
          accessCredentialId: keycardDataOnCardResponse.data.id,
          accessCredentialType:
            ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
        });
      } catch (error) {
        this.handleCredentialCreationError(
          accessCredentialResults,
          ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
          error,
        );
      }
    }

    const hasSuccess = accessCredentialResults.some(result => result.success);
    const hasFailure = accessCredentialResults.some(result => !result.success);
    if (!hasSuccess && hasFailure) {
      throw new BadRequestException(
        'Failed to create all requested access-credentials. See accessCredentialResults for details.',
      );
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
        accessCredentials: createdAccessCredentials,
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
   * - Ensures an active policy exists (creates empty INDIVIDUAL when missing).
   * - ACCESS_PROFILE_BASED: syncs infrastructure from the user's access profile.
   * - INDIVIDUAL with access profile but no infrastructure: syncs from profile for credentials.
   */
  private async ensureAccessPolicyForCredentials(
    user: User,
  ): Promise<AccessPolicy> {
    const hydratedUser = await this.hydrateAccessProfileIfNeeded(user);
    const policy =
      await this.ensureStaffUserAccessPolicyService.ensureForUser(hydratedUser);

    if (this.shouldSyncPolicyFromAccessProfile(hydratedUser, policy)) {
      return this.syncPolicyFromAccessProfile(hydratedUser, policy);
    }

    if (this.shouldPopulatePolicyFromAccessProfile(hydratedUser, policy)) {
      return this.syncPolicyFromAccessProfile(hydratedUser, policy);
    }

    this.logger.info(
      'StaffGenerateUserAccessCredentialsUseCase',
      `Using existing access-policy ${policy.id} for user ${hydratedUser.id}`,
    );
    return policy;
  }

  private shouldPopulatePolicyFromAccessProfile(
    user: User,
    policy: AccessPolicy,
  ): boolean {
    if (!user.accessProfileId || !user.accessProfile) {
      return false;
    }

    return !this.policyHasInfrastructure(policy);
  }

  private policyHasInfrastructure(policy: AccessPolicy): boolean {
    return (
      (policy.buildingIds?.length ?? 0) > 0 ||
      (policy.floorIds?.length ?? 0) > 0 ||
      (policy.spaceIds?.length ?? 0) > 0 ||
      (policy.subSpaceIds?.length ?? 0) > 0
    );
  }

  private async hydrateAccessProfileIfNeeded(user: User): Promise<User> {
    if (!user.accessProfileId || user.accessProfile) {
      return user;
    }

    try {
      const profileResponse = await this.getAccessProfileUseCase.execute({
        id: user.accessProfileId,
      });
      return { ...user, accessProfile: profileResponse.data };
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.warn(
          'StaffGenerateUserAccessCredentialsUseCase',
          `Access profile ${user.accessProfileId} not found for user ${user.id}`,
        );
        return user;
      }
      throw error;
    }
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

  private handleCredentialCreationError(
    accessCredentialResults: AccessCredentialResult[],
    accessCredentialType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
    error: unknown,
  ): void {
    if (error instanceof UnprocessableEntityException) {
      throw error;
    }

    this.recordCredentialFailure(
      accessCredentialResults,
      accessCredentialType,
      error,
    );
  }

  private recordCredentialFailure(
    accessCredentialResults: AccessCredentialResult[],
    accessCredentialType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
    error: unknown,
  ): void {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    this.logger.warn(
      'StaffGenerateUserAccessCredentialsUseCase',
      `Failed to create ${accessCredentialType} access-credential: ${errorMessage}`,
    );
    accessCredentialResults.push({
      success: false,
      accessCredentialType,
      error: errorMessage,
    });
  }
}

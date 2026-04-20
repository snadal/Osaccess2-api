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
import { CreateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/create-access-policy/create-access-policy.use-case';
import { UpdateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/update-access-policy/update-access-policy.use-case';
import {
  User,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import {
  StaffManagementGenerateUserAccessCredentialsDto,
  StaffManagementGenerateUserAccessCredentialsResponseDto,
} from './staff-management-generate-user-access-credentials.dto';

interface AccessCredentialResult {
  success: boolean;
  accessCredentialId?: number;
  accessCredentialType?: string;
  error?: string;
}

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementGenerateUserAccessCredentialsUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly createAccessPolicyUseCase: CreateAccessPolicyUseCase,
    private readonly updateAccessPolicyUseCase: UpdateAccessPolicyUseCase,
    private readonly createAccessCredentialUseCase: CreateAccessCredentialUseCase,
  ) {}

  async execute(dto: StaffManagementGenerateUserAccessCredentialsDto): Promise<{
    data: StaffManagementGenerateUserAccessCredentialsResponseDto;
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

    if (
      user.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'User does not belong to Staff Management extension.',
      );
    }

    if (!user.accessProfileId || !user.accessProfile) {
      throw new UnprocessableEntityException(
        `Staff user with ID ${staffUserId} does not have a access-profile assigned. Please assign a access-profile first.`,
      );
    }

    this.logger.info(
      'StaffManagementGenerateUserAccessCredentialsUseCase',
      `Staff user ${staffUserId} has access-profile ${user.accessProfileId}`,
    );

    const accessProfile = user.accessProfile;

    if (!user.ownedAccessPolicies || user.ownedAccessPolicies.length === 0) {
      this.logger.info(
        'StaffManagementGenerateUserAccessCredentialsUseCase',
        `Creating new access-policy for user ${user.id}`,
      );

      const createAccessPolicyResponse =
        await this.createAccessPolicyUseCase.execute({
          createdById: user.id,
          ownerId: user.id,
          extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
          validFrom: new Date(),
          validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          buildingIds: accessProfile.buildingIds || [],
          floorIds: accessProfile.floorIds || [],
          spaceIds: accessProfile.spaceIds || [],
          subSpaceIds: accessProfile.subSpaceIds || [],
        });

      user.ownedAccessPolicies.push(createAccessPolicyResponse.data);
    } else {
      try {
        this.logger.info(
          'StaffManagementGenerateUserAccessCredentialsUseCase',
          `Updating existing access-policy ${user.ownedAccessPolicies[0].id} for user ${user.id} with current access-profile data`,
        );

        const updateAccessPolicyResponse =
          await this.updateAccessPolicyUseCase.execute({
            id: user.ownedAccessPolicies[0].id,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
            buildingIds: accessProfile.buildingIds || [],
            floorIds: accessProfile.floorIds || [],
            spaceIds: accessProfile.spaceIds || [],
            subSpaceIds: accessProfile.subSpaceIds || [],
          });

        user.ownedAccessPolicies[0] = updateAccessPolicyResponse.data;
      } catch (error) {
        if (error instanceof NotFoundException) {
          this.logger.info(
            'StaffManagementGenerateUserAccessCredentialsUseCase',
            `AccessPolicy ${user.ownedAccessPolicies[0].id} not found, creating new access-policy for user ${user.id}`,
          );
          const createAccessPolicyResponse =
            await this.createAccessPolicyUseCase.execute({
              createdById: user.id,
              ownerId: user.id,
              extension:
                EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
              validFrom: new Date(),
              validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
              buildingIds: accessProfile.buildingIds || [],
              floorIds: accessProfile.floorIds || [],
              spaceIds: accessProfile.spaceIds || [],
              subSpaceIds: accessProfile.subSpaceIds || [],
            });
          user.ownedAccessPolicies = [createAccessPolicyResponse.data];
        } else {
          throw error;
        }
      }
    }

    const createdAccessCredentials: AccessCredential[] = [];
    const accessCredentialResults: AccessCredentialResult[] = [];

    if (createMobileAccessKey) {
      this.logger.info(
        'StaffManagementGenerateUserAccessCredentialsUseCase',
        `Creating MOBILE_ACCESS_KEY access-credential for access-policy ${user.ownedAccessPolicies[0].id}`,
      );
      try {
        const mobileAccessKeyResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: user.ownedAccessPolicies[0].id,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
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
          'StaffManagementGenerateUserAccessCredentialsUseCase',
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
        'StaffManagementGenerateUserAccessCredentialsUseCase',
        `Creating PIN_CODE access-credential for access-policy ${user.ownedAccessPolicies[0].id}`,
      );
      try {
        const pinCodeResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: user.ownedAccessPolicies[0].id,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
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
          'StaffManagementGenerateUserAccessCredentialsUseCase',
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
        'StaffManagementGenerateUserAccessCredentialsUseCase',
        `Creating ACCESS_KEYCARD_DATA_ON_LOCK access-credential for access-policy ${user.ownedAccessPolicies[0].id} with access-keycardUid`,
      );
      try {
        const keycardDataOnLockResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: user.ownedAccessPolicies[0].id,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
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
          'StaffManagementGenerateUserAccessCredentialsUseCase',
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
        'StaffManagementGenerateUserAccessCredentialsUseCase',
        `Creating ACCESS_KEYCARD_DATA_ON_CARD access-credential for access-policy ${user.ownedAccessPolicies[0].id}`,
      );
      try {
        const keycardDataOnCardResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: user.ownedAccessPolicies[0].id,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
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
          'StaffManagementGenerateUserAccessCredentialsUseCase',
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
          id: user.ownedAccessPolicies[0].id,
          extension: user.ownedAccessPolicies[0].extension,
          createdAt: user.ownedAccessPolicies[0].createdAt,
          ownerId: user.ownedAccessPolicies[0].ownerId,
          validFrom: user.ownedAccessPolicies[0].validFrom,
          validTo: user.ownedAccessPolicies[0].validTo,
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
}

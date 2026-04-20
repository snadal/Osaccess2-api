import {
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
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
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

import { HotelManagementGenerateUserAccessCredentialsDto } from './hotel-management-generate-user-access-credentials.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementGenerateUserAccessCredentialsUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly createAccessPolicyUseCase: CreateAccessPolicyUseCase,
    private readonly updateAccessPolicyUseCase: UpdateAccessPolicyUseCase,
    private readonly createAccessCredentialUseCase: CreateAccessCredentialUseCase,
  ) {}

  async execute(
    hotelUserId: number,
    dto: HotelManagementGenerateUserAccessCredentialsDto,
  ): Promise<{
    data: {
      accessPolicy: Partial<AccessPolicy>;
      accessCredentials: Array<Partial<AccessCredential>>;
    };
  }> {
    const {
      createAccessKeycardDataOnCard,
      createAccessKeycardDataOnLock,
      createMobileAccessKey,
      createPinCode,
      keycardUid,
    } = dto;

    ValidationUtils.validateRequiredFields({ hotelUserId });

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
        id: hotelUserId,
        includeRelations: [
          USER_ENTITY_INCLUDE_ENUM.ACCESS_PROFILE,
          USER_ENTITY_INCLUDE_ENUM.OWNED_ACCESS_POLICIES,
        ],
      });
      user = userResponse.data;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new NotFoundException(
          `Hotel user with ID ${hotelUserId} not found`,
        );
      }
      throw error;
    }

    if (
      user.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'User does not belong to Hotel Management extension.',
      );
    }

    // Hotel users may have a accessProfile (for infrastructure) or create accessPolicy with explicit zone/floor/space/subSpace from reservation
    const accessProfile = user.accessProfile;
    const hasAccessProfile = !!user.accessProfileId && !!accessProfile;

    if (!user.ownedAccessPolicies || user.ownedAccessPolicies.length === 0) {
      this.logger.info(
        'HotelManagementGenerateUserAccessCredentialsUseCase',
        `Creating new access-policy for user ${user.id}`,
      );

      const createAccessPolicyResponse =
        await this.createAccessPolicyUseCase.execute({
          createdById: user.id,
          ownerId: user.id,
          validFrom: new Date(),
          validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          buildingIds: hasAccessProfile ? accessProfile.buildingIds || [] : [],
          floorIds: hasAccessProfile ? accessProfile.floorIds || [] : [],
          spaceIds: hasAccessProfile ? accessProfile.spaceIds || [] : [],
          subSpaceIds: hasAccessProfile ? accessProfile.subSpaceIds || [] : [],
          extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
        } as any);

      user.ownedAccessPolicies = [createAccessPolicyResponse.data];
    } else {
      try {
        this.logger.info(
          'HotelManagementGenerateUserAccessCredentialsUseCase',
          `Updating existing access-policy ${user.ownedAccessPolicies[0].id} for user ${user.id}`,
        );

        const updateAccessPolicyResponse =
          await this.updateAccessPolicyUseCase.execute({
            id: user.ownedAccessPolicies[0].id,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
            buildingIds: hasAccessProfile
              ? accessProfile.buildingIds || []
              : [],
            floorIds: hasAccessProfile ? accessProfile.floorIds || [] : [],
            spaceIds: hasAccessProfile ? accessProfile.spaceIds || [] : [],
            subSpaceIds: hasAccessProfile
              ? accessProfile.subSpaceIds || []
              : [],
          } as any);

        user.ownedAccessPolicies[0] = updateAccessPolicyResponse.data;
      } catch (error) {
        if (error instanceof NotFoundException) {
          this.logger.info(
            'HotelManagementGenerateUserAccessCredentialsUseCase',
            `AccessPolicy ${user.ownedAccessPolicies[0].id} not found, creating new access-policy for user ${user.id}`,
          );
          const createAccessPolicyResponse =
            await this.createAccessPolicyUseCase.execute({
              createdById: user.id,
              ownerId: user.id,
              validFrom: new Date(),
              validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
              buildingIds: hasAccessProfile
                ? accessProfile.buildingIds || []
                : [],
              floorIds: hasAccessProfile ? accessProfile.floorIds || [] : [],
              spaceIds: hasAccessProfile ? accessProfile.spaceIds || [] : [],
              subSpaceIds: hasAccessProfile
                ? accessProfile.subSpaceIds || []
                : [],
              extension:
                EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
            } as any);
          user.ownedAccessPolicies = [createAccessPolicyResponse.data];
        } else {
          throw error;
        }
      }
    }

    const createdAccessCredentials: AccessCredential[] = [];

    if (createMobileAccessKey) {
      try {
        const ekeyResponse = await this.createAccessCredentialUseCase.execute({
          accessPolicyId: user.ownedAccessPolicies[0].id,
          type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
          extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
          email: user.email,
        });
        createdAccessCredentials.push(ekeyResponse.data);
      } catch (error) {
        this.logger.warn(
          'HotelManagementGenerateUserAccessCredentialsUseCase',
          `Failed to create eAccessKey access-credential: ${error.message}`,
        );
      }
    }

    if (createPinCode) {
      try {
        const passcodeResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: user.ownedAccessPolicies[0].id,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
          });
        createdAccessCredentials.push(passcodeResponse.data);
      } catch (error) {
        this.logger.warn(
          'HotelManagementGenerateUserAccessCredentialsUseCase',
          `Failed to create Passcode access-credential: ${error.message}`,
        );
      }
    }

    if (createAccessKeycardDataOnCard) {
      try {
        const keycardDataOnCardResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: user.ownedAccessPolicies[0].id,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_CARD,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
          });
        createdAccessCredentials.push(keycardDataOnCardResponse.data);
      } catch (error) {
        this.logger.warn(
          'HotelManagementGenerateUserAccessCredentialsUseCase',
          `Failed to create AccessKeycard Data On Card access-credential: ${error.message}`,
        );
      }
    }

    if (createAccessKeycardDataOnLock && keycardUid?.trim()) {
      try {
        const keycardDataOnLockResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: user.ownedAccessPolicies[0].id,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_LOCK,
            extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
            value: keycardUid.trim(),
          });
        createdAccessCredentials.push(keycardDataOnLockResponse.data);
      } catch (error) {
        this.logger.warn(
          'HotelManagementGenerateUserAccessCredentialsUseCase',
          `Failed to create AccessKeycard Data On Lock access-credential: ${error.message}`,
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
      },
    };
  }
}

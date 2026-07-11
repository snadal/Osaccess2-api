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
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { HotelGenerateUserAccessCredentialsDto } from './hotel-generate-user-access-credentials.dto';

/**
 * Generates access credentials for a hotel user.
 *
 * Similar to the staff flow but scoped to HOTEL extension users. Credential creation
 * failures are logged as warnings and skipped rather than aborting the whole batch.
 * `createPinCode` is a deprecated alias for `createPinCodeOnline`.
 */
@Injectable({ scope: Scope.REQUEST })
export class HotelGenerateUserAccessCredentialsUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly createAccessPolicyUseCase: CreateAccessPolicyUseCase,
    private readonly updateAccessPolicyUseCase: UpdateAccessPolicyUseCase,
    private readonly createAccessCredentialUseCase: CreateAccessCredentialUseCase,
  ) {}

  async execute(
    hotelUserId: number,
    dto: HotelGenerateUserAccessCredentialsDto,
  ): Promise<{
    data: {
      accessPolicy: Partial<AccessPolicy>;
      accessCredentials: Array<Partial<AccessCredential>>;
    };
  }> {
    const {
      createKeycardOffline,
      createKeycardOnline,
      createMobileKey,
      createPinCodeOnline: createPinCodeOnlineFlag,
      createPinCode,
      createPinCodeOffline,
      keycardUid,
    } = dto;

    const createPinCodeOnline = createPinCodeOnlineFlag || createPinCode;

    ValidationUtils.validateRequiredFields({ hotelUserId });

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

    if (user.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL) {
      throw new UnprocessableEntityException(
        'User does not belong to Hotel extension.',
      );
    }

    // Hotel users may have a accessProfile (for infrastructure) or create accessPolicy with explicit zone/floor/space/subSpace from reservation
    const accessProfile = user.accessProfile;
    const hasAccessProfile = !!user.accessProfileId && !!accessProfile;

    if (!user.ownedAccessPolicies || user.ownedAccessPolicies.length === 0) {
      this.logger.info(
        'HotelGenerateUserAccessCredentialsUseCase',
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
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
        } as any);

      user.ownedAccessPolicies = [createAccessPolicyResponse.data];
    } else {
      try {
        this.logger.info(
          'HotelGenerateUserAccessCredentialsUseCase',
          `Updating existing access-policy ${user.ownedAccessPolicies[0].id} for user ${user.id}`,
        );

        const updateAccessPolicyResponse =
          await this.updateAccessPolicyUseCase.execute({
            id: user.ownedAccessPolicies[0].id,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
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
            'HotelGenerateUserAccessCredentialsUseCase',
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
              extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
            } as any);
          user.ownedAccessPolicies = [createAccessPolicyResponse.data];
        } else {
          throw error;
        }
      }
    }

    const createdAccessCredentials: AccessCredential[] = [];

    if (createMobileKey) {
      try {
        const ekeyResponse = await this.createAccessCredentialUseCase.execute({
          accessPolicyId: user.ownedAccessPolicies[0].id,
          type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
          email: user.email,
        });
        createdAccessCredentials.push(ekeyResponse.data);
      } catch (error) {
        this.logger.warn(
          'HotelGenerateUserAccessCredentialsUseCase',
          `Failed to create eAccessKey access-credential: ${error.message}`,
        );
      }
    }

    if (createPinCodeOnline) {
      try {
        const pinCodeOnlineResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: user.ownedAccessPolicies[0].id,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
            email: user.email,
          });
        createdAccessCredentials.push(pinCodeOnlineResponse.data);
      } catch (error) {
        this.logger.warn(
          'HotelGenerateUserAccessCredentialsUseCase',
          `Failed to create PIN_CODE_ONLINE access-credential: ${error.message}`,
        );
      }
    }

    if (createPinCodeOffline) {
      try {
        const pinCodeOfflineResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: user.ownedAccessPolicies[0].id,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
            email: user.email,
          });
        createdAccessCredentials.push(pinCodeOfflineResponse.data);
      } catch (error) {
        this.logger.warn(
          'HotelGenerateUserAccessCredentialsUseCase',
          `Failed to create PIN_CODE_OFFLINE access-credential: ${error.message}`,
        );
      }
    }

    if (createKeycardOffline) {
      try {
        const keycardDataOnCardResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: user.ownedAccessPolicies[0].id,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
          });
        createdAccessCredentials.push(keycardDataOnCardResponse.data);
      } catch (error) {
        this.logger.warn(
          'HotelGenerateUserAccessCredentialsUseCase',
          `Failed to create Keycard Offline access-credential: ${error.message}`,
        );
      }
    }

    if (createKeycardOnline && keycardUid?.trim()) {
      try {
        const keycardDataOnLockResponse =
          await this.createAccessCredentialUseCase.execute({
            accessPolicyId: user.ownedAccessPolicies[0].id,
            type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
            extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
            value: keycardUid.trim(),
          });
        createdAccessCredentials.push(keycardDataOnLockResponse.data);
      } catch (error) {
        this.logger.warn(
          'HotelGenerateUserAccessCredentialsUseCase',
          `Failed to create Keycard Online access-credential: ${error.message}`,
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

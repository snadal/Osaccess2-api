import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { formatCodeWithZeros } from 'src/lib/utils/format/format-code-with-zeros.lib';
import {
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { CreateAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/create-access-credential/create-access-credential.use-case';
import { ResolveKeycardOfflineBlackListUidsService } from 'src/modules/core/access/access-keys/shared/resolve-keycard-offline-blacklist-uids.service';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { CreateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/create-access-policy/create-access-policy.use-case';
import { UpdateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/update-access-policy/update-access-policy.use-case';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { ListSpacesUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/list-spaces/list-spaces.use-case';
import {
  SUB_SPACE_ENTITY_INCLUDE_ENUM,
  SubSpace,
} from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/facilities/infrastructure/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { CreateUserDto } from 'src/modules/core/iam/users/use-cases/create-user/create-user.dto';
import { CreateUserUseCase } from 'src/modules/core/iam/users/use-cases/create-user/create-user.use-case';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { ListUsersUseCase } from 'src/modules/core/iam/users/use-cases/list-users/list-users.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { SETTINGS_DEFAULTS } from 'src/modules/core/organization/settings/shared/settings-defaults.util';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { GenerateHotelCheckInDto } from 'src/modules/extensions/hotel/use-cases/generate-hotel-check-in/generate-hotel-check-in.dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class GenerateHotelCheckInUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly listSpacesUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
    private readonly createAccessPolicyUseCase: CreateAccessPolicyUseCase,
    private readonly updateAccessPolicyUseCase: UpdateAccessPolicyUseCase,
    private readonly createAccessCredentialUseCase: CreateAccessCredentialUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly resolveKeycardOfflineBlackListUidsService: ResolveKeycardOfflineBlackListUidsService,
  ) {}

  async execute(
    generateHotelCheckInDto: GenerateHotelCheckInDto,
  ): Promise<any> {
    // INPUT DESTRUCTURE

    const {
      userCreatorId,
      email,
      phoneNumber,
      validFrom,
      validTo,
      code,
      spaceIds,
      subSpaceIds,
      skipWarningForInvalidLockSlots = false,
      skipWarningForConflictingAccessPolicies = false,
      invalidateConflictingAccessPolicies = false,
      accessCredentialTypes = [],
      keycardUid,
      emailLanguage,
    } = generateHotelCheckInDto;

    // INPUT VALIDATION
    if (!userCreatorId || !validFrom || !validTo) {
      throw new BadRequestException(
        `Missing required fields. Please provide required fields. `,
      );
    }
    if (spaceIds?.length === 0 && subSpaceIds?.length === 0) {
      throw new BadRequestException(
        `At least one of the following fields must be provided: spaceIds, subSpaceIds. `,
      );
    }
    if (validFrom >= validTo) {
      throw new UnprocessableEntityException(
        `The validFrom date must be before the validTo date. `,
      );
    }

    // RELATIONS VALIDATION

    let userCreator: User = null;

    try {
      const response = await this.getUserUseCase.execute({
        id: userCreatorId,
      });
      userCreator = response.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /hotel/check-in', error.message);
      }
    }
    if (!userCreator) {
      throw new UnprocessableEntityException(
        `User Creator provided is not valid. `,
      );
    }

    // GET SPACES AND SUB SPACES VALIDATION FOR SPACE CODE GENERATION

    let spaces: Space[] = [];
    let subSpaces: SubSpace[] = [];
    if (spaceIds?.length > 0) {
      const spacesQuery = await this.listSpacesUseCase.execute({
        ids: spaceIds,
      });
      spaces = spacesQuery.data;
    }
    if (subSpaceIds?.length > 0) {
      const subSpacesQuery = await this.listSubSpacesUseCase.execute({
        ids: subSpaceIds,
        includeRelations: [SUB_SPACE_ENTITY_INCLUDE_ENUM.SPACE],
      });
      subSpaces = subSpacesQuery.data;
    }
    if (spaces.length === 0 && subSpaces.length === 0) {
      throw new UnprocessableEntityException(
        `Spaces or SubSpaces provided are not valid. Please provide at least one space or sub space. `,
      );
    }

    const requestsKeycardOffline = accessCredentialTypes.includes(
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
    );
    if (
      requestsKeycardOffline &&
      keycardUid?.trim() &&
      generateHotelCheckInDto.skipBlacklistAssert !== true
    ) {
      await this.resolveKeycardOfflineBlackListUidsService.assertCardUidNotBlacklisted(
        {
          spaceIds: spaceIds ?? [],
          subSpaceIds: subSpaceIds ?? [],
          validFrom,
          validTo,
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
          keycardUid: keycardUid.trim(),
        },
      );
    }

    const spaceCode = spaces[0].code || subSpaces[0].space.code;

    const activeSettings = await getActiveSettings(this.getSettingsUseCase);
    const infrastructureCodeDigits =
      activeSettings?.infrastructureCodeDigitsForRoomSpaces ??
      SETTINGS_DEFAULTS.infrastructureCodeDigitsForRoomSpaces;
    // Flight-style reservation code: 6 alphanumeric characters (e.g. AB3X9K).
    const reservationCode =
      code ||
      (() => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        return Array.from(
          { length: 6 },
          () => chars[Math.floor(Math.random() * chars.length)],
        ).join('');
      })();

    // CREATE OR REUSE GUEST USER (BY EMAIL + EXTENSION WHEN EMAIL PROVIDED)

    let guestUser: User = null;

    this.logger.debug(
      'POST /hotel/check-in',
      `Creating guest user for space code: ${spaceCode}`,
    );

    // Build the guest user payload. Assign email separately to avoid
    // TypeScript's limited inference on conditional spreads.
    const baseGuestPayload: CreateUserDto = {
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
      name: 'Guest@' + formatCodeWithZeros(infrastructureCodeDigits, spaceCode),
    };
    // If email is provided, attach it so the guest can be re-used on future check-ins.
    if (email) {
      baseGuestPayload.email = email;
    }

    try {
      const guestUserResponse =
        await this.createUserUseCase.execute(baseGuestPayload);
      guestUser = guestUserResponse.data;
    } catch (error) {
      // If there's a conflict and we sent an email, try to reuse the existing user
      if (error instanceof ConflictException && email) {
        this.logger.debug(
          'POST /hotel/check-in',
          `Guest user with email ${email} already exists for HOTEL extension, reusing existing user`,
        );

        // Reuse existing user via ListUsersUseCase (filter by extension, then by email in memory).
        // limit: -1 disables pagination and fetches all users for the extension.
        const existingUsersResponse = await this.listUsersUseCase.execute({
          extensions: [SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL],
          limit: -1,
        });

        const existing =
          existingUsersResponse.data.find(
            (u: User) =>
              u.email && u.email.toLowerCase() === email.toLowerCase(),
          ) ?? null;

        if (!existing) {
          // If for some reason we can't find it, propagate original error
          throw error;
        }

        guestUser = existing;
      } else {
        throw error;
      }
    }

    this.logger.debug(
      'POST /hotel/check-in',
      `New guest user: ${guestUser.id}`,
    );

    // CREATE ACCESS_POLICY FOR GUEST USER

    let guestAccessPolicy: AccessPolicy = null;

    this.logger.debug(
      'POST /hotel/check-in',
      `Creating access-policy for guest user ${guestUser.id} with creator ${userCreator.id}`,
    );

    const guestAccessPolicyResponse =
      await this.createAccessPolicyUseCase.execute({
        createdById: userCreator.id,
        ownerId: guestUser.id,
        validFrom,
        validTo,
        spaceIds,
        subSpaceIds,
        skipWarningForInvalidLockSlots,
        skipWarningForConflictingAccessPolicies,
        invalidateConflictingAccessPolicies,
        code: reservationCode,
        isReserved: true,
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
      });
    guestAccessPolicy = guestAccessPolicyResponse.data;

    // CREATE REQUESTED ACCESS_CREDENTIALS

    const contactCredentialTypes = new Set([
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
    ]);

    const createdAccessCredentials: AccessCredential[] = [];
    if (accessCredentialTypes.length > 0) {
      for (const type of accessCredentialTypes) {
        const requiresContact = contactCredentialTypes.has(type);
        if (requiresContact && !email?.trim()) {
          this.logger.warn(
            'POST /hotel/check-in',
            `Skipping access-credential ${type}: guest email is required`,
          );
          continue;
        }

        if (
          (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE ||
            type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE) &&
          !keycardUid?.trim()
        ) {
          this.logger.warn(
            'POST /hotel/check-in',
            `Skipping access-credential ${type}: keycardUid required`,
          );
          continue;
        }

        try {
          const accessCredentialResponse =
            await this.createAccessCredentialUseCase.execute({
              accessPolicyId: guestAccessPolicy.id,
              type,
              email: email || undefined,
              phoneNumber: phoneNumber || undefined,
              emailLanguage,
              ...(type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE &&
              keycardUid?.trim()
                ? { value: keycardUid.trim() }
                : {}),
              ...(type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE &&
              keycardUid?.trim()
                ? {
                    keycardUid: keycardUid.trim(),
                    skipBlacklistAssert: true,
                    ...(generateHotelCheckInDto.precomputedUpsm
                      ? {
                          precomputedUpsm:
                            generateHotelCheckInDto.precomputedUpsm,
                        }
                      : {}),
                    ...(generateHotelCheckInDto.recordedCardUid?.trim()
                      ? {
                          recordedCardUid:
                            generateHotelCheckInDto.recordedCardUid.trim(),
                        }
                      : {}),
                  }
                : {}),
              invalidatePreviousAccessCredentials: false,
              extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
              ...(generateHotelCheckInDto.acceptStartedAt !== null &&
              generateHotelCheckInDto.acceptStartedAt !== undefined
                ? { acceptStartedAt: generateHotelCheckInDto.acceptStartedAt }
                : {}),
            });
          if (accessCredentialResponse?.data) {
            createdAccessCredentials.push(accessCredentialResponse.data);
          }
        } catch (err) {
          if (err instanceof UnprocessableEntityException) {
            throw err;
          }
          if (!(err instanceof NotFoundException)) {
            this.logger.warn(
              'POST /hotel/check-in',
              `Failed to create access-credential ${type}: ${err?.message ?? err}`,
            );
          }
        }
      }
    }

    if (createdAccessCredentials.length > 0) {
      const updatedPolicyResponse =
        await this.updateAccessPolicyUseCase.execute({
          id: guestAccessPolicy.id,
          checkInAt: validFrom,
        });
      guestAccessPolicy = updatedPolicyResponse.data ?? guestAccessPolicy;
    }

    // EXTENSION LOG

    this.logger.debug(
      'POST /hotel/check-in',
      `New guest reserved access-policy created: ${guestAccessPolicy.id} for guest user ${guestUser.id} created by ${userCreator.id} ${userCreator.name} for spaces code ${spaces.map(space => space.code).join(', ')} and sub spaces codes ${subSpaces.map(subSpace => subSpace.space.code).join(', ')} with invalidate previous access-policies: ${invalidateConflictingAccessPolicies}`,
    );

    // RETURN DATA

    return {
      guestUser,
      guestAccessPolicy,
      accessCredentials: createdAccessCredentials,
    };
  }
}

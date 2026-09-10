import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  CardUpsmBlackListInputEntry,
  excludeUidsFromBlackList,
} from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
import { isCardUpsmPayloadJson } from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { settingsUseOnlineAccessQueues } from 'src/modules/core/access/access-keys/shared/access-key-online-provisioning.util';
import { cardUidToDecimalString } from 'src/modules/core/access/access-keys/shared/card-uid-to-hex.util';
import { cardUidsMatch } from 'src/modules/core/access/access-keys/shared/card-uids-match.util';
import { LookupAccessKeyByCardUidService } from 'src/modules/core/access/access-keys/shared/lookup-access-key-by-card-uid.service';
import { ReconcilePinOnlineCredentialTypeService } from 'src/modules/core/access/access-keys/shared/reconcile-pin-online-credential-type.service';
import { ResolveKeycardOfflineBlackListUidsService } from 'src/modules/core/access/access-keys/shared/resolve-keycard-offline-blacklist-uids.service';
import { CreateAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/create-access-key/create-access-key.use-case';
import {
  ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
  AccessPolicy,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { ValidateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/validate-access-policy/validate-access-policy.use-case';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { LockOmnilockPullStatusService } from 'src/modules/core/facilities/devices/locks/services/lock-omnilock-pull-status.service';
import { GetLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/get-lock/get-lock.use-case';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import {
  EMAIL_TEMPLATE_ACTION_ENUM,
  EMAIL_TEMPLATE_EXTENSION_ENUM,
} from 'src/modules/core/notifications/email-templates/entities/email-template.entity';
import { PostEmailTemplateSendUseCase } from 'src/modules/core/notifications/email-templates/use-cases/post-email-template-send/post-email-template-send.use-case';
import { SelectEmailTemplateAndSendUseCase } from 'src/modules/core/notifications/email-templates/use-cases/select-email-template-and-send/select-email-template-and-send.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { Tenant } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import {
  buildHotelGuestWebAppUrl,
  buildUpkeyHotelGuestLinkUrl,
} from 'src/modules/extensions/upkey/shared/encode-upkey-guest-token.util';
import { GetCardOsAccessCardUpsmParamsUseCase } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { formatReservationDateForEmail } from 'src/shared/common/utils/tenant-timezone.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import {
  ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  AccessCredential,
} from '../../entities/access-credential.entity';
import {
  isAccessCredentialTypeExtensionEnabled,
  SUPPORTED_ACCESS_CREDENTIAL_TYPES,
} from '../../shared/access-credential-extension.util';
import { accessCredentialMatchesCardUid } from '../../shared/access-credential-matches-card-uid.util';
import {
  resolvePinEmailRecipientName,
  shouldSendPinEmailImmediately,
} from '../../shared/access-credential-pin-email.util';
import {
  findActiveKeycardCredentials,
  isKeycardAccessCredentialType,
} from '../../shared/active-keycard-credentials.util';
import { throwExistingKeycardCredentialException } from '../../shared/existing-keycard-credential-error.util';
import {
  IncompleteLockForKeycardOffline,
  throwKeycardOfflineIncompleteLockException,
} from '../../shared/keycard-offline-incomplete-lock-error.util';
import { resolveAccessCredentialEmailLanguage } from '../../shared/resolve-access-credential-email-language.util';
import { resolveAccessScopeIds } from '../../shared/resolve-access-scope-ids.util';
import { resolveConfirmationTimeMs } from '../../shared/resolve-confirmation-time-ms.util';
import { DeleteAccessCredentialUseCase } from '../delete-access-credential/delete-access-credential.use-case';
import { GetAccessCredentialUseCase } from '../get-access-credential/get-access-credential.use-case';
import { SendAccessCredentialPinEmailUseCase } from '../send-access-credential-pin-email/send-access-credential-pin-email.use-case';
import { CreateAccessCredentialDto } from './create-access-credential.dto';

/*
  AccessCredential creation flow (step-by-step):
  1) Validate required fields and accessPolicyId.
  2) Validate accessCredential type and tenant extensions.
  3) Validate creator user and accessPolicy ownership.
  4) Validate validFrom and validTo dates.
  5) Resolve lock slots for the accessPolicy scope (only slots with locks).
  6) For KEYCARD_OFFLINE: enrich incomplete locks via Omnilock, generate UPSM
     before persisting — never leave an orphan credential if UPSM fails.
  7) Create and persist the AccessCredential.
  8) Create accessKeys based on type and update the accessCredential.
  9) Optionally notify user and invalidate previous accessCredentials.
  10) Return the updated accessCredential.
*/

@Injectable({ scope: Scope.REQUEST })
export class CreateAccessCredentialUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
    private readonly validateAccessPolicyUseCase: ValidateAccessPolicyUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly createAccessKeyUseCase: CreateAccessKeyUseCase,
    private readonly postEmailTemplateSendUseCase: PostEmailTemplateSendUseCase,
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly selectEmailTemplateAndSendUseCase: SelectEmailTemplateAndSendUseCase,
    private readonly getCardOsAccessCardUpsmParamsUseCase: GetCardOsAccessCardUpsmParamsUseCase,
    private readonly resolveKeycardOfflineBlackListUidsService: ResolveKeycardOfflineBlackListUidsService,
    private readonly sendAccessCredentialPinEmailUseCase: SendAccessCredentialPinEmailUseCase,
    private readonly reconcilePinOnlineCredentialTypeService: ReconcilePinOnlineCredentialTypeService,
    private readonly deleteAccessCredentialUseCase: DeleteAccessCredentialUseCase,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly lookupAccessKeyByCardUidService: LookupAccessKeyByCardUidService,
    private readonly lockOmnilockPullStatusService: LockOmnilockPullStatusService,
    private readonly getLockUseCase: GetLockUseCase,
  ) {}

  async execute(
    createAccessCredentialDto: CreateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    const {
      accessPolicyId,
      type,
      value = null,
      keycardUid = null,
      email = null,
      phoneNumber = null,
      emailLanguage = null,
      invalidatePreviousAccessCredentials = false,
      precomputedUpsm = null,
      recordedCardUid = null,
      skipBlacklistAssert = false,
      acceptStartedAt = null,
    } = createAccessCredentialDto;

    const {
      skipWarningForInvalidLockSlots: _skipInvalidLockSlots,
      skipWarningForSameAccessKeyCardUID = false,
    } = createAccessCredentialDto;

    const extensionSettings = await getActiveSettings(this.getSettingsUseCase);

    const resolvedEmailLanguage = resolveAccessCredentialEmailLanguage(
      emailLanguage,
      extensionSettings?.preferredLanguage,
    );

    const userCreatorId = this.requestContext.currentUser?.id;
    if (!userCreatorId || !accessPolicyId) {
      throw new BadRequestException(
        'User Creator Id and AccessPolicy Id are required.',
      );
    }

    const supportedTypes = [...SUPPORTED_ACCESS_CREDENTIAL_TYPES];
    if (!supportedTypes.includes(type)) {
      throw new BadRequestException(
        'Type not supported. Only KEYCARD_OFFLINE, KEYCARD_ONLINE, PIN_CODE_ONLINE, PIN_CODE_OFFLINE and MOBILE_KEY are supported.',
      );
    }

    if (!isAccessCredentialTypeExtensionEnabled(extensionSettings, type)) {
      throw new UnprocessableEntityException(
        `Access credential type ${type} is not enabled for this tenant.`,
      );
    }

    // Load related entities
    let userCreator: User = null;
    let accessPolicy: AccessPolicy = null;
    try {
      const userCreatorResponse = await this.getUserUseCase.execute({
        id: userCreatorId,
      });
      userCreator = userCreatorResponse.data;
      const accessPolicyResponse = await this.getAccessPolicyUseCase.execute({
        id: accessPolicyId,
        includeRelations: [
          ACCESS_POLICY_ENTITY_INCLUDE_ENUM.OWNER,
          ACCESS_POLICY_ENTITY_INCLUDE_ENUM.BUILDINGS,
          ACCESS_POLICY_ENTITY_INCLUDE_ENUM.FLOORS,
          ACCESS_POLICY_ENTITY_INCLUDE_ENUM.SPACES,
          ACCESS_POLICY_ENTITY_INCLUDE_ENUM.SUB_SPACES,
          ACCESS_POLICY_ENTITY_INCLUDE_ENUM.ACCESS_CREDENTIALS,
        ],
      });
      accessPolicy = accessPolicyResponse.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('CreateAccessCredentialUseCase', error.message);
      }
    }
    if (!userCreator) {
      throw new UnprocessableEntityException('User Creator not found.');
    }
    if (!accessPolicy) {
      throw new UnprocessableEntityException('AccessPolicy not found.');
    }

    // Validate accessPolicy is valid for accessCredential creation
    // AccessPolicy must have valid dates and at least one entity (building, floor, space, or subSpace)
    const accessPolicyValidation =
      this.validateAccessPolicyUseCase.validateForAccessCredential(
        accessPolicy,
      );
    if (!accessPolicyValidation.isValid) {
      throw new UnprocessableEntityException(
        `AccessPolicy is not valid for access-credential creation. ${accessPolicyValidation.reason}`,
      );
    }

    // Validate dates
    if (
      accessPolicy.validFrom &&
      accessPolicy.validTo &&
      accessPolicy.validFrom > accessPolicy.validTo
    ) {
      throw new BadRequestException('Valid From must be before Valid To.');
    }

    // Get lock slots with associated locks (same criteria as create-access-policy / create-ic-card).
    // externalId and lock health are validated when generating UPSM params, not here — lock may be
    // deferred-loaded and is not required on the list row for lockId-based filtering.
    const { spaceIds: policySpaceIds, subSpaceIds: policySubSpaceIds } =
      resolveAccessScopeIds(accessPolicy);

    const allLockSlots = (
      await this.listLockSlotsUseCase.execute({
        spaceIds: policySpaceIds,
        subSpaceIds: policySubSpaceIds,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
        checkLockRelation: false,
        limit: -1,
      })
    ).data;

    const lockSlotsWithLock =
      allLockSlots?.filter(
        lockSlot =>
          (lockSlot.lockId !== null && lockSlot.lockId !== undefined) ||
          (lockSlot.lock !== null && lockSlot.lock !== undefined),
      ) ?? [];
    if (lockSlotsWithLock.length === 0) {
      throw new UnprocessableEntityException(
        allLockSlots?.length
          ? 'There are no LockSlots with locks to send a access-key.'
          : 'There is no LockSlot in the access-policy scope to send a access-key.',
      );
    }

    let keycardOfflineBlackList: CardUpsmBlackListInputEntry[] | undefined;
    let excludeSameCardUidFromBlackList: string | undefined;

    const submittedCardUid = this.resolveSubmittedKeycardUid(
      type,
      keycardUid,
      value,
    );

    if (isKeycardAccessCredentialType(type) && submittedCardUid) {
      const keycardResolution = await this.resolveKeycardCredentialConflict({
        accessPolicy,
        submittedCardUid,
        invalidatePreviousAccessCredentials,
        skipWarningForSameAccessKeyCardUID,
        extension: accessPolicy.extension,
      });
      excludeSameCardUidFromBlackList =
        keycardResolution.excludeSameCardUidFromBlackList;
    }

    if (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE) {
      const cardUidForValidation = keycardUid?.trim();
      if (!cardUidForValidation) {
        throw new UnprocessableEntityException(
          'keycardUid is required for KEYCARD_OFFLINE. Read the card UID before creating the credential.',
        );
      }

      if (skipBlacklistAssert) {
        keycardOfflineBlackList =
          await this.resolveKeycardOfflineBlackListUidsService.resolve({
            spaceIds: policySpaceIds,
            subSpaceIds: policySubSpaceIds,
            validFrom: accessPolicy.validFrom,
            validTo: accessPolicy.validTo,
            extension: accessPolicy.extension,
          });
      } else {
        keycardOfflineBlackList =
          await this.resolveKeycardOfflineBlackListUidsService.assertCardUidNotBlacklisted(
            {
              spaceIds: policySpaceIds,
              subSpaceIds: policySubSpaceIds,
              validFrom: accessPolicy.validFrom,
              validTo: accessPolicy.validTo,
              extension: accessPolicy.extension,
              keycardUid: cardUidForValidation,
              excludeCardUid: excludeSameCardUidFromBlackList,
            },
          );
      }

      if (excludeSameCardUidFromBlackList) {
        keycardOfflineBlackList = excludeUidsFromBlackList(
          keycardOfflineBlackList,
          [excludeSameCardUidFromBlackList],
        );
      }
    }

    // KEYCARD_OFFLINE: enrich + UPSM must succeed before any AccessCredential row exists.
    let keycardUpsmValue: string | null = null;
    if (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE) {
      await this.enrichIncompleteLocksForKeycardOffline(lockSlotsWithLock);

      const upsmParams =
        await this.getCardOsAccessCardUpsmParamsUseCase.execute({
          lockSlotIds: lockSlotsWithLock.map(lockSlot => lockSlot.id),
          blackList:
            keycardOfflineBlackList && keycardOfflineBlackList.length > 0
              ? keycardOfflineBlackList
              : undefined,
          validFrom: accessPolicy.validFrom,
          validTo: accessPolicy.validTo,
          allowLockOut: true,
          skipWarning: true,
        });
      keycardUpsmValue = JSON.stringify(upsmParams);
    }

    // Create and save AccessCredential
    const accessCredentialRepository: Repository<AccessCredential> =
      await this.repositoryService.getRepository(AccessCredential);

    const {
      emailLanguage: _emailLanguage,
      email: _email,
      phoneNumber: _phoneNumber,
      value: _value,
      skipWarningForInvalidLockSlots: _skipInvalidLockSlotsFromDto,
      skipWarningForSameAccessKeyCardUID: _skipDuplicateCardUidFromDto,
      precomputedUpsm: _precomputedUpsm,
      recordedCardUid: _recordedCardUid,
      skipBlacklistAssert: _skipBlacklistAssert,
      acceptStartedAt: _acceptStartedAt,
      ...credentialEntityFields
    } = createAccessCredentialDto;

    const createdAccessCredentialModel = accessCredentialRepository.create({
      ...credentialEntityFields,
      confirmationTimeMs: resolveConfirmationTimeMs(acceptStartedAt),
      accessPolicy,
      validFrom: accessPolicy.validFrom,
      validTo: accessPolicy.validTo,
      createdBy: userCreator,
      spaces: accessPolicy.spaces,
      subSpaces: accessPolicy.subSpaces,
      ...(keycardUpsmValue ? { keyResult: keycardUpsmValue } : {}),
    });

    const savedAccessCredential = await RepositoryUtils.save({
      repository: accessCredentialRepository,
      entity: createdAccessCredentialModel,
      operation: 'creating',
      logger: this.logger,
    });

    let keycardUpsmValue: string | null = null;
    if (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE) {
      const providedUpsm = this.stringifyPrecomputedUpsm(precomputedUpsm);
      if (providedUpsm) {
        keycardUpsmValue = providedUpsm;
      } else {
        const upsmParams =
          await this.getCardOsAccessCardUpsmParamsUseCase.execute({
            lockSlotIds: lockSlotsWithLock.map(lockSlot => lockSlot.id),
            blackList:
              keycardOfflineBlackList && keycardOfflineBlackList.length > 0
                ? keycardOfflineBlackList
                : undefined,
            validFrom: accessPolicy.validFrom,
            validTo: accessPolicy.validTo,
            allowLockOut: true,
            skipWarning: true,
          });
        keycardUpsmValue = JSON.stringify(upsmParams);
      }
      savedAccessCredential.keyResult = keycardUpsmValue;
    }

    const keys: AccessKey[] = [];
    if (
      type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE &&
      keycardUpsmValue
    ) {
      const recordedUid = recordedCardUid?.trim()
        ? cardUidToDecimalString(recordedCardUid)
        : null;
      const isRecorded = Boolean(recordedUid);
      try {
        const batchKeys = await this.createAccessKeyUseCase.executeOfflineBatch({
          accessCredential: savedAccessCredential,
          lockSlots: lockSlotsWithLock,
          value: recordedUid ?? keycardUpsmValue,
          isRecorded,
          recordedAt: isRecorded ? new Date() : null,
        });
        keys.push(...batchKeys);
      } catch (error) {
        this.logger.warn(
          'CreateAccessCredentialUseCase',
          `Failed to create KEYCARD_OFFLINE access-keys: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    } else {
      for (const lockSlot of lockSlotsWithLock) {
        try {
          const keyResponse = await this.createAccessKeyUseCase.execute({
            accessCredentialId: savedAccessCredential.id,
            lockSlotId: lockSlot.id,
            value,
          });
          if (keyResponse.data) {
            keys.push(keyResponse.data);
          }
        } catch (error) {
          this.logger.warn(
            'CreateAccessCredentialUseCase',
            `Failed to create access-key for lock slot ${lockSlot.id}: ${error.message}`,
          );
        }
      }
    }
    savedAccessCredential.keys = keys;

    if (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE) {
      await this.reconcilePinOnlineCredentialTypeService.execute(
        savedAccessCredential.id,
      );
      const refreshedCredential = await accessCredentialRepository.findOne({
        where: { id: savedAccessCredential.id },
      });
      if (refreshedCredential) {
        savedAccessCredential.type = refreshedCredential.type;
      }
    }

    // Email sending
    // PIN offline: send immediately once keys are calculated.
    // PIN online: send only after Omnilock succeeds (sync) or queue callback (async).
    const useOnlineQueues = settingsUseOnlineAccessQueues(extensionSettings);

    if (shouldSendPinEmailImmediately(type, useOnlineQueues, keys)) {
      try {
        await this.sendAccessCredentialPinEmailUseCase.execute({
          accessCredential: savedAccessCredential,
          accessPolicy,
          keys,
          email,
          emailLanguage: resolvedEmailLanguage,
        });
      } catch (error) {
        this.logger.error(
          'CreateAccessCredentialUseCase',
          `Failed to send PIN email: ${error instanceof Error ? error.message : String(error)}`,
          error instanceof Error ? error.stack : undefined,
        );
      }
    }

    // MOBILE_KEY email (unchanged)
    const ownerExtension = accessPolicy.owner?.extension;
    if (
      ownerExtension &&
      type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY
    ) {
      const isStaff =
        ownerExtension === SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF;
      const isHotel =
        ownerExtension === SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL;

      const emailToSend = isStaff
        ? (email ?? accessPolicy.owner?.email ?? null)
        : isHotel
          ? (email ?? null)
          : null;

      if (emailToSend) {
        try {
          const tenant = this.requestContext.tenant;
          const hotelName = tenant?.name ?? tenant?.subdomain ?? 'Hotel';

          const firstSpace = accessPolicy.spaces?.[0];
          const spaceCode = firstSpace?.code;
          const spaceDescription = firstSpace?.description;

          const roomNumberParts: string[] = [];
          if (spaceCode !== null && spaceCode !== undefined) {
            roomNumberParts.push(String(spaceCode));
          }
          if (spaceDescription) {
            roomNumberParts.push(spaceDescription);
          }
          const roomNumber =
            roomNumberParts.length > 0 ? roomNumberParts.join(' ') : '';

          const locator = [tenant?.address, tenant?.city, tenant?.zipCode]
            .filter(Boolean)
            .join(', ');

          let appUrlIos = '';
          let appUrlAndroid = '';
          appUrlIos =
            extensionSettings?.ekeyAccessCredentialMovileAppIOSURL ?? '';
          appUrlAndroid =
            extensionSettings?.ekeyAccessCredentialMovileAppAndroidURL ?? '';

          const emailTemplateConfig = this.getEmailTemplateConfig(
            type,
            isStaff,
            isHotel,
          );

          if (emailTemplateConfig) {
            const { extension, action } = emailTemplateConfig;

            const { template } =
              await this.selectEmailTemplateAndSendUseCase.execute({
                extension,
                action,
                language: resolvedEmailLanguage,
                params: {},
                to: emailToSend,
              });

            if (!template.language) {
              throw new BadRequestException(
                `Template ${template.id} does not have a language defined`,
              );
            }

            const passwordAppValue = isHotel
              ? (accessPolicy.code ?? '')
              : keys && keys.length > 0 && keys[0]?.value
                ? keys[0].value
                : (value ?? '');

            const emailParams: Record<string, string | undefined> = {
              hotelName,
              passwordApp: passwordAppValue,
              recipientEmail: emailToSend,
              recipientName: resolvePinEmailRecipientName(
                accessPolicy,
                emailToSend,
              ),
              roomNumber,
              reservationFrom: formatReservationDateForEmail(
                accessPolicy.validFrom,
                this.requestContext.tenant?.timeZone,
                template.language,
              ),
              reservationTo: formatReservationDateForEmail(
                accessPolicy.validTo,
                this.requestContext.tenant?.timeZone,
                template.language,
              ),
              locator: locator || undefined,
              appUrlIos,
              appUrlAndroid,
            };

            if (isHotel) {
              const upkeyUrl = this.buildHotelUpkeyUrl(
                tenant,
                accessPolicy.code,
              );
              if (upkeyUrl) {
                emailParams.upkeyUrl = upkeyUrl;
              }

              const webAppUrl = this.buildHotelWebAppUrl(
                tenant,
                accessPolicy.code,
              );
              if (webAppUrl) {
                emailParams.webAppUrl = webAppUrl;
              }
            }

            await this.postEmailTemplateSendUseCase.execute({
              id: template.id,
              to: emailToSend,
              content: emailParams,
            });

            this.logger.info(
              'CreateAccessCredentialUseCase',
              `Email sent to ${emailToSend} for access-credential ${savedAccessCredential.id} using template ${template.id}`,
            );
          }
        } catch (error) {
          this.logger.error(
            'CreateAccessCredentialUseCase',
            `Failed to send email: ${error instanceof Error ? error.message : String(error)}`,
            error instanceof Error ? error.stack : undefined,
          );
        }
      }
    }

    // TODO: Implement SMS sending
    if (phoneNumber) {
      this.logger.debug(
        'CreateAccessCredentialUseCase',
        `SMS sending not implemented for ${phoneNumber}`,
      );
    }

    return { data: savedAccessCredential };
  }

  private lockNeedsMacOrTimezoneEnrichment(
    lock: Pick<Lock, 'macAddress' | 'timezoneOffset'> | null | undefined,
  ): boolean {
    if (!lock) {
      return true;
    }
    if (!lock.macAddress) {
      return true;
    }
    if (
      lock.timezoneOffset === null ||
      lock.timezoneOffset === undefined ||
      Number.isNaN(Number(lock.timezoneOffset))
    ) {
      return true;
    }
    return false;
  }

  private describeIncompleteLockForKeycardOffline(
    lockSlot: LockSlot,
  ): IncompleteLockForKeycardOffline {
    const lock = lockSlot.lock;
    return {
      lockSlotId: lockSlot.id,
      lockId: lock?.id ?? lockSlot.lockId ?? null,
      externalId: lock?.externalId ?? null,
      missingMacAddress: !lock?.macAddress,
      missingTimezoneOffset:
        lock?.timezoneOffset === null ||
        lock?.timezoneOffset === undefined ||
        Number.isNaN(Number(lock?.timezoneOffset)),
    };
  }

  /**
   * Loads `lock` on policy lockslots that only have `lockId` set.
   * Scoped to the provided lockslots (policy), never the whole hotel.
   */
  private async hydrateLocksForKeycardOffline(
    lockSlotsWithLock: LockSlot[],
  ): Promise<void> {
    for (const lockSlot of lockSlotsWithLock) {
      if (lockSlot.lock != null) {
        continue;
      }
      if (lockSlot.lockId == null) {
        continue;
      }

      try {
        const lockResponse = await this.getLockUseCase.execute({
          id: lockSlot.lockId,
        });
        lockSlot.lock = lockResponse.data;
      } catch (error) {
        this.logger.warn(
          'CreateAccessCredentialUseCase',
          `Failed to hydrate lock ${lockSlot.lockId} for LockSlot ${lockSlot.id}: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }
  }

  /**
   * Syncs only policy lockslots whose locks lack macAddress/timezoneOffset.
   * Spaces / lockslots without locks are already filtered out before this runs.
   * Ensures `lock` is hydrated from BD when only lockId is present.
   */
  private async enrichIncompleteLocksForKeycardOffline(
    lockSlotsWithLock: LockSlot[],
  ): Promise<void> {
    await this.hydrateLocksForKeycardOffline(lockSlotsWithLock);

    const incompleteBefore = lockSlotsWithLock.filter(
      lockSlot =>
        lockSlot.lock != null &&
        this.lockNeedsMacOrTimezoneEnrichment(lockSlot.lock),
    );

    if (incompleteBefore.length === 0) {
      return;
    }

    const credentials =
      await this.lockOmnilockPullStatusService.resolveCredentials();

    for (const lockSlot of incompleteBefore) {
      if (!lockSlot.lock) {
        continue;
      }

      this.logger.debug(
        'CreateAccessCredentialUseCase',
        `Re-enriching lock ${lockSlot.lock.id} (externalId=${lockSlot.lock.externalId}) before KEYCARD_OFFLINE UPSM.`,
      );

      const synced = await this.lockOmnilockPullStatusService.pullStatus(
        lockSlot.lock,
        credentials ?? undefined,
      );
      lockSlot.lock = synced;
    }

    const stillIncomplete = lockSlotsWithLock.filter(
      lockSlot =>
        lockSlot.lock != null &&
        this.lockNeedsMacOrTimezoneEnrichment(lockSlot.lock),
    );

    if (stillIncomplete.length > 0) {
      throwKeycardOfflineIncompleteLockException(
        stillIncomplete.map(lockSlot =>
          this.describeIncompleteLockForKeycardOffline(lockSlot),
        ),
      );
    }
  }

  private resolveSubmittedKeycardUid(
    type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
    keycardUidValue: string | null,
    credentialValue: string | null,
  ): string | null {
    if (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE) {
      return keycardUidValue?.trim() || null;
    }

    if (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE) {
      return credentialValue?.trim() || null;
    }

    return null;
  }

  private stringifyPrecomputedUpsm(
    value: string | null | undefined,
  ): string | null {
    const trimmed = value?.trim();
    if (!trimmed || !isCardUpsmPayloadJson(trimmed)) {
      return null;
    }
    return trimmed;
  }

  private async loadActiveKeycardCredentialsWithKeys(
    accessPolicy: AccessPolicy,
  ): Promise<AccessCredential[]> {
    const activeKeycards = findActiveKeycardCredentials(
      accessPolicy.accessCredentials,
    );
    const hydrated: AccessCredential[] = [];

    for (const credential of activeKeycards) {
      if (credential.id === null || credential.id === undefined) {
        continue;
      }

      const response = await this.getAccessCredentialUseCase.execute({
        id: credential.id,
        includeRelations: [ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_KEYS],
      });
      hydrated.push(response.data);
    }

    return hydrated;
  }

  private async resolveKeycardCredentialConflict(params: {
    accessPolicy: AccessPolicy;
    submittedCardUid: string;
    invalidatePreviousAccessCredentials: boolean;
    skipWarningForSameAccessKeyCardUID: boolean;
    extension?: SETTINGS_ENTITY_EXTENSION_LIST_ENUM | null;
  }): Promise<{ excludeSameCardUidFromBlackList?: string }> {
    const {
      accessPolicy,
      submittedCardUid,
      invalidatePreviousAccessCredentials,
      skipWarningForSameAccessKeyCardUID,
      extension,
    } = params;

    const policyOwnerId =
      accessPolicy.ownerId ?? accessPolicy.owner?.id ?? null;

    if (extension && !skipWarningForSameAccessKeyCardUID) {
      const existingKey =
        await this.lookupAccessKeyByCardUidService.findByCardUid({
          cardUid: submittedCardUid,
          extension,
        });
      const existingOwnerId =
        existingKey?.accessCredential?.accessPolicy?.ownerId ??
        existingKey?.accessCredential?.accessPolicy?.owner?.id ??
        null;

      if (
        existingKey &&
        existingOwnerId !== null &&
        existingOwnerId !== undefined &&
        policyOwnerId !== null &&
        policyOwnerId !== undefined &&
        existingOwnerId !== policyOwnerId
      ) {
        throw new UnprocessableEntityException(
          'This card UID is already assigned to another active access key.',
        );
      }

      if (
        existingKey &&
        policyOwnerId !== null &&
        policyOwnerId !== undefined &&
        existingOwnerId === policyOwnerId &&
        cardUidsMatch(existingKey.value, submittedCardUid)
      ) {
        return { excludeSameCardUidFromBlackList: submittedCardUid };
      }
    }

    const activeKeycards =
      await this.loadActiveKeycardCredentialsWithKeys(accessPolicy);

    const isSameUidReissue = activeKeycards.some(credential =>
      accessCredentialMatchesCardUid(credential, submittedCardUid),
    );

    if (isSameUidReissue) {
      for (const credential of activeKeycards) {
        if (credential.id !== null && credential.id !== undefined) {
          await this.deleteAccessCredentialUseCase.execute({
            id: credential.id,
          });
        }
      }

      return { excludeSameCardUidFromBlackList: submittedCardUid };
    }

    if (activeKeycards.length === 0) {
      return {};
    }

    if (!invalidatePreviousAccessCredentials) {
      throwExistingKeycardCredentialException(
        activeKeycards
          .map(credential => credential.id)
          .filter((id): id is number => id !== null && id !== undefined),
      );
    }

    for (const credential of activeKeycards) {
      if (credential.id !== null && credential.id !== undefined) {
        await this.deleteAccessCredentialUseCase.execute({ id: credential.id });
      }
    }

    return {};
  }

  private buildHotelUpkeyUrl(
    tenant: Tenant | undefined,
    policyCode: string | null | undefined,
  ): string | undefined {
    const osadminTenantId = tenant?.osadminTenantId;
    const code = policyCode?.trim();
    if (osadminTenantId === null || osadminTenantId === undefined || !code) {
      return undefined;
    }

    try {
      return buildUpkeyHotelGuestLinkUrl(
        osadminTenantId,
        code,
        tenant?.osaccessServiceUrl,
      );
    } catch (error) {
      this.logger.warn(
        'CreateAccessCredentialUseCase',
        `Failed to build upkeyUrl: ${error instanceof Error ? error.message : String(error)}`,
      );
      return undefined;
    }
  }

  private buildHotelWebAppUrl(
    tenant: Tenant | undefined,
    policyCode: string | null | undefined,
  ): string | undefined {
    const code = policyCode?.trim();
    if (!code) {
      return undefined;
    }

    return buildHotelGuestWebAppUrl(
      tenant?.osaccessWebUrl,
      code,
      tenant?.osadminTenantId,
    );
  }

  /**
   * Determines email template configuration based on user type and accessCredential.
   * Business rules:
   * - Staff + MOBILE_KEY -> STAFF/SEND_MOBILE_KEYS
   * - Hotel + MOBILE_KEY -> HOTEL/SEND_MOBILE_KEYS
   */
  private getEmailTemplateConfig(
    type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
    isStaff: boolean,
    isHotel: boolean,
  ): {
    extension: EMAIL_TEMPLATE_EXTENSION_ENUM;
    action: EMAIL_TEMPLATE_ACTION_ENUM;
  } | null {
    if (isStaff && type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.STAFF,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_MOBILE_KEYS,
      };
    }

    if (isHotel && type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.HOTEL,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_MOBILE_KEYS,
      };
    }

    return null;
  }
}

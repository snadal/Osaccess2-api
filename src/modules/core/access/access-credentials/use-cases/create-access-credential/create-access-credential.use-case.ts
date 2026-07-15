import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { CardUpsmBlackListInputEntry } from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { settingsUseOnlineAccessQueues } from 'src/modules/core/access/access-keys/shared/access-key-online-provisioning.util';
import { ReconcilePinOnlineCredentialTypeService } from 'src/modules/core/access/access-keys/shared/reconcile-pin-online-credential-type.service';
import { ResolveKeycardOfflineBlackListUidsService } from 'src/modules/core/access/access-keys/shared/resolve-keycard-offline-blacklist-uids.service';
import { CreateAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/create-access-key/create-access-key.use-case';
import {
  ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
  AccessPolicy,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { ValidateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/validate-access-policy/validate-access-policy.use-case';
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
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
import { GetCardOsAccessCardUpsmParamsUseCase } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { formatReservationDateForEmail } from 'src/shared/common/utils/tenant-timezone.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import {
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  AccessCredential,
} from '../../entities/access-credential.entity';
import {
  isAccessCredentialTypeExtensionEnabled,
  SUPPORTED_ACCESS_CREDENTIAL_TYPES,
} from '../../shared/access-credential-extension.util';
import {
  resolvePinEmailRecipientName,
  shouldSendPinEmailImmediately,
} from '../../shared/access-credential-pin-email.util';
import { resolveAccessCredentialEmailLanguage } from '../../shared/resolve-access-credential-email-language.util';
import { resolveAccessScopeIds } from '../../shared/resolve-access-scope-ids.util';
import { SendAccessCredentialPinEmailUseCase } from '../send-access-credential-pin-email/send-access-credential-pin-email.use-case';
import { CreateAccessCredentialDto } from './create-access-credential.dto';

/*
  AccessCredential creation flow (step-by-step):
  1) Validate required fields and accessPolicyId.
  2) Validate accessCredential type and tenant extensions.
  3) Validate creator user and accessPolicy ownership.
  4) Validate validFrom and validTo dates.
  5) Resolve lock slots for the accessPolicy scope.
  6) Create and persist the AccessCredential.
  7) Create accessKeys based on type and update the accessCredential.
  8) Optionally notify user and invalidate previous accessCredentials.
  9) Return the updated accessCredential.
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

    if (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE) {
      const cardUidForValidation = keycardUid?.trim();
      if (!cardUidForValidation) {
        throw new UnprocessableEntityException(
          'keycardUid is required for KEYCARD_OFFLINE. Read the card UID before creating the credential.',
        );
      }

      keycardOfflineBlackList =
        await this.resolveKeycardOfflineBlackListUidsService.assertCardUidNotBlacklisted(
          {
            spaceIds: policySpaceIds,
            subSpaceIds: policySubSpaceIds,
            validFrom: accessPolicy.validFrom,
            validTo: accessPolicy.validTo,
            extension: accessPolicy.extension,
            keycardUid: cardUidForValidation,
          },
        );
    }

    // Create and save AccessCredential
    const accessCredentialRepository: Repository<AccessCredential> =
      await this.repositoryService.getRepository(AccessCredential);

    const {
      emailLanguage: _emailLanguage,
      email: _email,
      phoneNumber: _phoneNumber,
      value: _value,
      skipWarningForInvalidLockSlots: _skipInvalidLockSlots,
      skipWarningForSameAccessKeyCardUID: _skipDuplicateCardUid,
      ...credentialEntityFields
    } = createAccessCredentialDto;

    const createdAccessCredentialModel = accessCredentialRepository.create({
      ...credentialEntityFields,
      accessPolicy,
      validFrom: accessPolicy.validFrom,
      validTo: accessPolicy.validTo,
      createdBy: userCreator,
      spaces: accessPolicy.spaces,
      subSpaces: accessPolicy.subSpaces,
    });

    const savedAccessCredential = await RepositoryUtils.save({
      repository: accessCredentialRepository,
      entity: createdAccessCredentialModel,
      operation: 'creating',
      logger: this.logger,
    });

    let keycardUpsmValue: string | null = null;
    if (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE) {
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
      savedAccessCredential.keyResult = keycardUpsmValue;
    }

    // Create one AccessKey per lock slot; CreateAccessKeyUseCase sets type + value per credential type.
    const keys: AccessKey[] = [];
    for (const lockSlot of lockSlotsWithLock) {
      try {
        const keyResponse = await this.createAccessKeyUseCase.execute({
          accessCredentialId: savedAccessCredential.id,
          lockSlotId: lockSlot.id,
          value:
            type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE
              ? keycardUpsmValue
              : value,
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

    if (keycardUpsmValue) {
      await RepositoryUtils.save({
        repository: accessCredentialRepository,
        entity: savedAccessCredential,
        operation: 'updating',
        logger: this.logger,
      });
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

            const emailParams = {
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

    // TODO: Implement previous accessCredentials invalidation
    if (invalidatePreviousAccessCredentials) {
      this.logger.debug(
        'CreateAccessCredentialUseCase',
        'Previous access-credentials invalidation not implemented',
      );
    }

    return { data: savedAccessCredential };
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

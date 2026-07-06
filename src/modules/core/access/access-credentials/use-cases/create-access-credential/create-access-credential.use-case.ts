import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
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
import { ListSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/list-settings/list-settings.use-case';
import { GetCardOsAccessCardUpsmParamsUseCase } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import {
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  AccessCredential,
} from '../../entities/access-credential.entity';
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
    private readonly listSettingsUseCase: ListSettingsUseCase,
    private readonly selectEmailTemplateAndSendUseCase: SelectEmailTemplateAndSendUseCase,
    private readonly getCardOsAccessCardUpsmParamsUseCase: GetCardOsAccessCardUpsmParamsUseCase,
  ) {}

  async execute(
    createAccessCredentialDto: CreateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    const {
      accessPolicyId,
      type,
      value = null,
      email = null,
      phoneNumber = null,
      invalidatePreviousAccessCredentials = false,
    } = createAccessCredentialDto;

    const userCreatorId = this.requestContext.currentUser?.id;
    if (!userCreatorId || !accessPolicyId) {
      throw new BadRequestException(
        'User Creator Id and AccessPolicy Id are required.',
      );
    }

    const supportedTypes = [
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_CARD,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_LOCK,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
    ];
    if (!supportedTypes.includes(type)) {
      throw new BadRequestException(
        'Type not supported. Only ACCESS_KEYCARD_DATA_ON_CARD, ACCESS_KEYCARD_DATA_ON_LOCK, PIN_CODE and MOBILE_ACCESS_KEY are supported.',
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
    const policySpaceIds =
      accessPolicy.spaces?.length > 0
        ? accessPolicy.spaces.map(space => space.id)
        : (accessPolicy.spaceIds ?? []);
    const policySubSpaceIds =
      accessPolicy.subSpaces?.length > 0
        ? accessPolicy.subSpaces.map(subSpace => subSpace.id)
        : (accessPolicy.subSpaceIds ?? []);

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

    // Create and save AccessCredential
    const accessCredentialRepository: Repository<AccessCredential> =
      await this.repositoryService.getRepository(AccessCredential);

    const createdAccessCredentialModel = accessCredentialRepository.create({
      ...createAccessCredentialDto,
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
    if (
      type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_CARD
    ) {
      const upsmParams =
        await this.getCardOsAccessCardUpsmParamsUseCase.execute({
          lockSlotIds: lockSlotsWithLock.map(lockSlot => lockSlot.id),
          validFrom: accessPolicy.validFrom,
          validTo: accessPolicy.validTo,
          allowLockOut: true,
          skipWarning: true,
        });
      keycardUpsmValue = JSON.stringify(upsmParams);
      savedAccessCredential.keyResult = keycardUpsmValue;
    }

    // Create accessKeys for each lock slot
    const keys: AccessKey[] = [];
    for (const lockSlot of lockSlotsWithLock) {
      try {
        const keyResponse = await this.createAccessKeyUseCase.execute({
          accessCredentialId: savedAccessCredential.id,
          lockSlotId: lockSlot.id,
          value:
            type ===
            ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_CARD
              ? keycardUpsmValue
              : value,
        });
        // PIN codes need value for email; mobile keys are valid without lockData in response.
        if (
          keyResponse.data &&
          (keyResponse.data.value ||
            type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY)
        ) {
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

    if (keycardUpsmValue) {
      await RepositoryUtils.save({
        repository: accessCredentialRepository,
        entity: savedAccessCredential,
        operation: 'updating',
        logger: this.logger,
      });
    }

    // Email sending
    // Recipient rule:
    // - PIN_CODE (Staff or Hotel): sent to DTO email (createAccessCredentialDto.email)
    // - MOBILE_ACCESS_KEY + Staff: sent to accessPolicy owner email (accessPolicy.owner.email)
    // - MOBILE_ACCESS_KEY + Hotel: sent to DTO email (createAccessCredentialDto.email)
    const ownerExtension = accessPolicy.owner?.extension;
    if (ownerExtension) {
      const isStaff =
        ownerExtension === SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF;
      const isHotel =
        ownerExtension === SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL;

      // Determine recipient () based on accessCredential type and user
      const emailToSend =
        type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE
          ? (email ?? null)
          : type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY &&
              isStaff
            ? (email ?? accessPolicy.owner?.email ?? null)
            : type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY &&
                isHotel
              ? (email ?? null)
              : null;

      if (emailToSend) {
        try {
          // Prepare tenant and reservation data
          const tenant = this.requestContext.tenant;
          const hotelName = tenant?.name ?? tenant?.subdomain ?? 'Hotel';

          // Extract room number: code + description from space
          const firstSpace = accessPolicy.spaces?.[0];
          const spaceCode = firstSpace?.code;
          const spaceDescription = firstSpace?.description;

          // Build room number as: code + description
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

          // Get app URLs (optional)
          let appUrlIos = '';
          let appUrlAndroid = '';
          try {
            const extSettings = (
              await this.listSettingsUseCase.execute({ limit: 1 })
            ).data?.[0];
            appUrlIos = extSettings?.ekeyAccessCredentialMovileAppIOSURL ?? '';
            appUrlAndroid =
              extSettings?.ekeyAccessCredentialMovileAppAndroidURL ?? '';
          } catch {
            // Extension settings optional
          }

          // Select template according to business rules:
          // Staff + PIN_CODE -> STAFF/SEND_PIN_CODES
          // Staff + MOBILE_ACCESS_KEY -> STAFF/SEND_MOBILE_ACCESS_KEYS
          // Hotel + PIN_CODE -> HOTEL/SEND_PIN_CODES
          // Hotel + MOBILE_ACCESS_KEY -> HOTEL/SEND_MOBILE_ACCESS_KEYS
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
                params: {},
                to: emailToSend,
              });

            if (!template.language) {
              throw new BadRequestException(
                `Template ${template.id} does not have a language defined`,
              );
            }

            // Format dates according to template language
            const formatReservationDate = (d?: Date | null): string =>
              d
                ? new Date(d).toLocaleDateString(template.language, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })
                : '';

            // Build email parameters
            // Separate logic for each accessCredential type:
            // - MOBILE_ACCESS_KEY + Hotel: use accessPolicy.code
            // - PIN_CODE: use accessKey.value (the generated PIN code)
            // - Other types: use accessKey.value or fallback to DTO value
            let passwordAppValue = '';
            if (
              type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY &&
              isHotel
            ) {
              // MOBILE_ACCESS_KEY for Hotel: use accessPolicy code
              passwordAppValue = accessPolicy.code ?? '';
            } else if (type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE) {
              // PIN_CODE: use the generated PIN code from accessKey
              passwordAppValue =
                keys && keys.length > 0 && keys[0]?.value
                  ? keys[0].value
                  : (value ?? '');
            } else {
              // Other types (MOBILE_ACCESS_KEY Staff, ACCESS_KEYCARD, etc.): use accessKey.value or DTO value
              passwordAppValue =
                keys && keys.length > 0 && keys[0]?.value
                  ? keys[0].value
                  : (value ?? '');
            }

            const emailParams = {
              hotelName,
              passwordApp: passwordAppValue,
              recipientEmail: emailToSend,
              roomNumber,
              reservationFrom: formatReservationDate(accessPolicy.validFrom),
              reservationTo: formatReservationDate(accessPolicy.validTo),
              locator: locator || undefined,
              appUrlIos,
              appUrlAndroid,
            };

            // Send email (PostEmailTemplateSendUseCase validates the parameters)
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
          // Don't fail accessCredential creation if email fails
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
   * - Staff + PIN_CODE -> STAFF/SEND_PIN_CODES
   * - Staff + MOBILE_ACCESS_KEY -> STAFF/SEND_MOBILE_ACCESS_KEYS
   * - Hotel + PIN_CODE -> HOTEL/SEND_PIN_CODES
   * - Hotel + MOBILE_ACCESS_KEY -> HOTEL/SEND_MOBILE_ACCESS_KEYS
   */
  private getEmailTemplateConfig(
    type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
    isStaff: boolean,
    isHotel: boolean,
  ): {
    extension: EMAIL_TEMPLATE_EXTENSION_ENUM;
    action: EMAIL_TEMPLATE_ACTION_ENUM;
  } | null {
    if (isStaff && type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.STAFF,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_PIN_CODES,
      };
    }

    if (
      isStaff &&
      type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY
    ) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.STAFF,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_MOBILE_ACCESS_KEYS,
      };
    }

    if (isHotel && type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.HOTEL,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_PIN_CODES,
      };
    }

    if (
      isHotel &&
      type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY
    ) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.HOTEL,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_MOBILE_ACCESS_KEYS,
      };
    }

    return null;
  }
}

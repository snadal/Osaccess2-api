import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  EMAIL_TEMPLATE_ACTION_ENUM,
  EMAIL_TEMPLATE_EXTENSION_ENUM,
} from 'src/modules/core/email-templates/entities/email-template.entity';
import { PostEmailTemplateSendUseCase } from 'src/modules/core/email-templates/use-cases/post-email-template-send/post-email-template-send.use-case';
import { SelectEmailTemplateAndSendUseCase } from 'src/modules/core/email-templates/use-cases/select-email-template-and-send/select-email-template-and-send.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { ListExtensionSettingsUseCase } from 'src/modules/core/extension-settings/use-cases/list-extension-settings/list-extension-settings.use-case';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { CreateKeyUseCase } from 'src/modules/core/keys/use-cases/create-key/create-key.use-case';
import { ListLockSlotsUseCase } from 'src/modules/core/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import {
  Permission,
  PERMISSION_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/permissions/entities/permission.entity';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { ValidatePermissionUseCase } from 'src/modules/core/permissions/use-cases/validate-permission/validate-permission.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Method, METHOD_ENTITY_TYPE_ENUM } from '../../entities/method.entity';
import { CreateMethodDto } from './create-method.dto';

/*
  Method creation flow (step-by-step):
  1) Validate required fields and permissionId.
  2) Validate method type and tenant extensions.
  3) Validate creator user and permission ownership.
  4) Validate validFrom and validTo dates.
  5) Resolve lock slots for the permission scope.
  6) Create and persist the Method.
  7) Create keys based on type and update the method.
  8) Optionally notify user and invalidate previous methods.
  9) Return the updated method.
*/

@Injectable({ scope: Scope.REQUEST })
export class CreateMethodUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly validatePermissionUseCase: ValidatePermissionUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly createKeyUseCase: CreateKeyUseCase,
    private readonly postEmailTemplateSendUseCase: PostEmailTemplateSendUseCase,
    private readonly listExtensionSettingsUseCase: ListExtensionSettingsUseCase,
    private readonly selectEmailTemplateAndSendUseCase: SelectEmailTemplateAndSendUseCase,
  ) {}

  async execute(
    createMethodDto: CreateMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    const {
      permissionId,
      type,
      value = null,
      email = null,
      phoneNumber = null,
      invalidatePreviousMethods = false,
    } = createMethodDto;

    const userCreatorId = this.requestContext.currentUser?.id;
    if (!userCreatorId || !permissionId) {
      throw new BadRequestException(
        'User Creator Id and Permission Id are required.',
      );
    }

    const supportedTypes = [
      METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_CARD,
      METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK,
      METHOD_ENTITY_TYPE_ENUM.PIN_CODE,
      METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY,
    ];
    if (!supportedTypes.includes(type)) {
      throw new BadRequestException(
        'Type not supported. Only KEYCARD_DATA_ON_CARD, KEYCARD_DATA_ON_LOCK, PIN_CODE and MOBILE_KEY are supported.',
      );
    }

    // Load related entities
    let userCreator: User = null;
    let permission: Permission = null;
    try {
      const userCreatorResponse = await this.getUserUseCase.execute({
        id: userCreatorId,
      });
      userCreator = userCreatorResponse.data;
      const permissionResponse = await this.getPermissionUseCase.execute({
        id: permissionId,
        includeRelations: [
          PERMISSION_ENTITY_INCLUDE_ENUM.OWNER,
          PERMISSION_ENTITY_INCLUDE_ENUM.BUILDINGS,
          PERMISSION_ENTITY_INCLUDE_ENUM.FLOORS,
          PERMISSION_ENTITY_INCLUDE_ENUM.SPACES,
          PERMISSION_ENTITY_INCLUDE_ENUM.SUB_SPACES,
          PERMISSION_ENTITY_INCLUDE_ENUM.METHODS,
        ],
      });
      permission = permissionResponse.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('CreateMethodUseCase', error.message);
      }
    }
    if (!userCreator) {
      throw new UnprocessableEntityException('User Creator not found.');
    }
    if (!permission) {
      throw new UnprocessableEntityException('Permission not found.');
    }

    // Validate permission is valid for method creation
    // Permission must have valid dates and at least one entity (building, floor, space, or subSpace)
    const permissionValidation =
      this.validatePermissionUseCase.validateForMethod(permission);
    if (!permissionValidation.isValid) {
      throw new UnprocessableEntityException(
        `Permission is not valid for method creation. ${permissionValidation.reason}`,
      );
    }

    // Validate dates
    if (
      permission.validFrom &&
      permission.validTo &&
      permission.validFrom > permission.validTo
    ) {
      throw new BadRequestException('Valid From must be before Valid To.');
    }

    // Get lock slots with associated locks
    const allLockSlots = (
      await this.listLockSlotsUseCase.execute({
        spaceIds: permission.spaces.map(s => s.id),
        subSpaceIds: permission.subSpaces.map(s => s.id),
        checkLockRelation: false,
      })
    ).data;

    const lockSlotsWithLock = allLockSlots?.filter(ls => ls.lockId) ?? [];
    if (lockSlotsWithLock.length === 0) {
      throw new UnprocessableEntityException(
        'There are no LockSlots with locks to send a key.',
      );
    }

    // Create and save Method
    const methodRepository: Repository<Method> =
      await this.repositoryService.getRepository(Method);

    const createdMethodModel = methodRepository.create({
      ...createMethodDto,
      permission,
      validFrom: permission.validFrom,
      validTo: permission.validTo,
      createdBy: userCreator,
      spaces: permission.spaces,
      subSpaces: permission.subSpaces,
    });

    const savedMethod = await RepositoryUtils.save({
      repository: methodRepository,
      entity: createdMethodModel,
      operation: 'creating',
      logger: this.logger,
    });

    // Create keys for each lock slot
    const keys: Key[] = [];
    for (const lockSlot of lockSlotsWithLock) {
      try {
        const keyResponse = await this.createKeyUseCase.execute({
          methodId: savedMethod.id,
          lockSlotId: lockSlot.id,
          value,
        });
        // Add key to array if it has a value (even if Omnilock creation failed)
        // This ensures PIN codes are available for email even if lock is not connected
        if (keyResponse.data?.value) {
          keys.push(keyResponse.data);
        }
      } catch (error) {
        this.logger.warn(
          'CreateMethodUseCase',
          `Failed to create key for lock slot ${lockSlot.id}: ${error.message}`,
        );
      }
    }
    savedMethod.keys = keys;

    // Email sending
    // Recipient rule:
    // - PIN_CODE (Staff or Hotel): sent to DTO email (createMethodDto.email)
    // - MOBILE_KEY + Staff: sent to permission owner email (permission.owner.email)
    // - MOBILE_KEY + Hotel: sent to DTO email (createMethodDto.email)
    const ownerExtension = permission.owner?.extension;
    if (ownerExtension) {
      const isStaff =
        ownerExtension ===
        EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT;
      const isHotel =
        ownerExtension ===
        EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT;

      // Determine recipient () based on method type and user
      const emailToSend =
        type === METHOD_ENTITY_TYPE_ENUM.PIN_CODE
          ? (email ?? null)
          : type === METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY && isStaff
            ? (email ?? permission.owner?.email ?? null)
            : type === METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY && isHotel
              ? (email ?? null)
              : null;

      if (emailToSend) {
        try {
          // Prepare tenant and reservation data
          const tenant = this.requestContext.tenant;
          const hotelName = tenant?.name ?? tenant?.subdomain ?? 'Hotel';

          // Extract room number: code + description from space
          const firstSpace = permission.spaces?.[0];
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
              await this.listExtensionSettingsUseCase.execute({ limit: 1 })
            ).data?.[0];
            appUrlIos = extSettings?.ekeyMethodMovileAppIOSURL ?? '';
            appUrlAndroid = extSettings?.ekeyMethodMovileAppAndroidURL ?? '';
          } catch {
            // Extension settings optional
          }

          // Select template according to business rules:
          // Staff + PIN_CODE -> STAFF/SEND_PIN_CODES
          // Staff + MOBILE_KEY -> STAFF/SEND_MOBILE_KEYS
          // Hotel + PIN_CODE -> HOTEL/SEND_PIN_CODES
          // Hotel + MOBILE_KEY -> HOTEL/SEND_MOBILE_KEYS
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
            // Separate logic for each method type:
            // - MOBILE_KEY + Hotel: use permission.code
            // - PIN_CODE: use key.value (the generated PIN code)
            // - Other types: use key.value or fallback to DTO value
            let passwordAppValue = '';
            if (type === METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY && isHotel) {
              // MOBILE_KEY for Hotel: use permission code
              passwordAppValue = permission.code ?? '';
            } else if (type === METHOD_ENTITY_TYPE_ENUM.PIN_CODE) {
              // PIN_CODE: use the generated PIN code from key
              passwordAppValue =
                keys && keys.length > 0 && keys[0]?.value
                  ? keys[0].value
                  : (value ?? '');
            } else {
              // Other types (MOBILE_KEY Staff, KEYCARD, etc.): use key.value or DTO value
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
              reservationFrom: formatReservationDate(permission.validFrom),
              reservationTo: formatReservationDate(permission.validTo),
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
              'CreateMethodUseCase',
              `Email sent to ${emailToSend} for method ${savedMethod.id} using template ${template.id}`,
            );
          }
        } catch (error) {
          // Don't fail method creation if email fails
          this.logger.error(
            'CreateMethodUseCase',
            `Failed to send email: ${error instanceof Error ? error.message : String(error)}`,
            error instanceof Error ? error.stack : undefined,
          );
        }
      }
    }

    // TODO: Implement SMS sending
    if (phoneNumber) {
      this.logger.debug(
        'CreateMethodUseCase',
        `SMS sending not implemented for ${phoneNumber}`,
      );
    }

    // TODO: Implement previous methods invalidation
    if (invalidatePreviousMethods) {
      this.logger.debug(
        'CreateMethodUseCase',
        'Previous methods invalidation not implemented',
      );
    }

    return { data: savedMethod };
  }

  /**
   * Determines email template configuration based on user type and credential.
   * Business rules:
   * - Staff + PIN_CODE -> STAFF/SEND_PIN_CODES
   * - Staff + MOBILE_KEY -> STAFF/SEND_MOBILE_KEYS
   * - Hotel + PIN_CODE -> HOTEL/SEND_PIN_CODES
   * - Hotel + MOBILE_KEY -> HOTEL/SEND_MOBILE_KEYS
   */
  private getEmailTemplateConfig(
    type: METHOD_ENTITY_TYPE_ENUM,
    isStaff: boolean,
    isHotel: boolean,
  ): {
    extension: EMAIL_TEMPLATE_EXTENSION_ENUM;
    action: EMAIL_TEMPLATE_ACTION_ENUM;
  } | null {
    if (isStaff && type === METHOD_ENTITY_TYPE_ENUM.PIN_CODE) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.STAFF,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_PIN_CODES,
      };
    }

    if (isStaff && type === METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.STAFF,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_MOBILE_KEYS,
      };
    }

    if (isHotel && type === METHOD_ENTITY_TYPE_ENUM.PIN_CODE) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.HOTEL,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_PIN_CODES,
      };
    }

    if (isHotel && type === METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.HOTEL,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_MOBILE_KEYS,
      };
    }

    return null;
  }
}

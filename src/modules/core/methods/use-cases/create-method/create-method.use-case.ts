import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { formatCodeWithZeros } from 'src/lib/utils/format/format-code-with-zeros.util';
import { PostEmailTemplateSendUseCase } from 'src/modules/core/email-templates/use-cases/post-email-template-send/post-email-template-send.use-case';
import { SelectEmailTemplateAndSendUseCase } from 'src/modules/core/email-templates/use-cases/select-email-template-and-send/select-email-template-and-send.use-case';
import {
  validateParamsAgainstSchema,
  TemplateParamsSchema,
} from 'src/modules/core/email-templates/use-cases/post-email-template-send/utils/validate-params.utils';
import { ListExtensionSettingsUseCase } from 'src/modules/core/extension-settings/use-cases/list-extension-settings/list-extension-settings.use-case';
import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';
import {
  EMAIL_TEMPLATE_ACTION_ENUM,
  EMAIL_TEMPLATE_EXTENSION_ENUM,
} from 'src/modules/core/email-templates/entities/email-template.entity';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { CreateKeyUseCase } from 'src/modules/core/keys/use-cases/create-key/create-key.use-case';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import {
  Permission,
  PERMISSION_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/permissions/entities/permission.entity';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import {
  User,
  USER_ENTITY_EXTENSION_ENUM,
} from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Method, METHOD_ENTITY_TYPE_ENUM } from '../../entities/method.entity';
import { GetMethodUseCase } from '../get-method/get-method.use-case';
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
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly createKeyUseCase: CreateKeyUseCase,
    private readonly postEmailTemplateSendUseCase: PostEmailTemplateSendUseCase,
    private readonly listExtensionSettingsUseCase: ListExtensionSettingsUseCase,
    private readonly selectEmailTemplateAndSendUseCase: SelectEmailTemplateAndSendUseCase,
  ) {}

  async execute(
    createMethodDto: CreateMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    // INPUT DESTRUCTURING

    const {
      permissionId,
      type,
      value = null,
      email = null,
      phoneNumber = null,
      invalidatePreviousMethods = false,
    } = createMethodDto;

    // GET USER ID FROM REQUEST

    const userIdFromRequest = (this.request as any).user;
    const userCreatorId = userIdFromRequest?.id;

    // INPUT VALIDATION

    if (!userCreatorId || !permissionId) {
      throw new BadRequestException(
        'User Creator Id and Permission Id are required.',
      );
    }

    // TYPE VALIDATION

    if (
      type !== METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_CARD &&
      type !== METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK &&
      type !== METHOD_ENTITY_TYPE_ENUM.PIN_CODE &&
      type !== METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY
    ) {
      throw new BadRequestException(
        'Type not supported. Only KEYCARD_DATA_ON_CARD, KEYCARD_DATA_ON_LOCK, PIN_CODE and MOBILE_KEY are supported.',
      );
    }

    // RELATIONS VALIDATION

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
          PERMISSION_ENTITY_INCLUDE_ENUM.ZONES,
          PERMISSION_ENTITY_INCLUDE_ENUM.FLOORS,
          PERMISSION_ENTITY_INCLUDE_ENUM.SPACES,
          PERMISSION_ENTITY_INCLUDE_ENUM.SUB_SPACES,
          PERMISSION_ENTITY_INCLUDE_ENUM.METHODS,
        ],
      });
      permission = permissionResponse.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /methods', error.message);
      }
    }

    if (!userCreator) {
      throw new UnprocessableEntityException('User Creator not found.');
    }

    if (!permission) {
      throw new UnprocessableEntityException('Permission not found.');
    }

    // DATE VALIDATION

    if (permission.validFrom && permission.validTo) {
      if (permission.validFrom > permission.validTo) {
        throw new BadRequestException('Valid From must be before Valid To.');
      }
    }

    // GET LOCKSLOTS / LOCKS

    let lockSlots: LockSlot[] = [];

    try {
      const lockSlotResponse = await this.listLockSlotsUseCase.execute({
        spaceIds: permission.spaces.map(space => space.id),
        subSpaceIds: permission.subSpaces.map(subSpace => subSpace.id),
        checkLockRelation: false, // Get all lock slots, we'll validate manually
      });
      lockSlots = lockSlotResponse.data;
    } catch (error) {
      // Propagate NotFoundException and other errors to frontend
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('POST /methods', error.message);
      throw new UnprocessableEntityException(
        `Error getting lock slots: ${error.message}`,
      );
    }

    if (!lockSlots || lockSlots.length === 0) {
      throw new UnprocessableEntityException(
        'There are no LockSlots with locks to send a key.',
      );
    }

    // Filter to only use lock slots with lock relation
    const lockSlotsWithLock = lockSlots.filter(item => item.lockId !== null);
    const lockSlotsWithoutLock = lockSlots.filter(item => item.lockId === null);

    // If there are lock slots without lock relation, throw error with details
    if (lockSlotsWithoutLock.length > 0) {
      const missingIds = lockSlotsWithoutLock.map(item => item.id).join(', ');
      throw new BadRequestException(
        `Some lock slots do not have lock relation. IDs: ${missingIds}. Please ensure all lock slots have a lock assigned before creating a method.`,
      );
    }

    if (lockSlotsWithLock.length === 0) {
      throw new UnprocessableEntityException(
        'There are no LockSlots with locks to send a key.',
      );
    }

    // REPOSITORY

    const methodRepository: Repository<Method> =
      await this.repositoryService.getRepository(Method);

    // CREATE MODEL

    const createdMethodModel = methodRepository.create({
      ...createMethodDto,
      permission: permission,
      validFrom: permission.validFrom,
      validTo: permission.validTo,
    });

    createdMethodModel.createdBy = userCreator;
    createdMethodModel.spaces = permission.spaces;
    createdMethodModel.subSpaces = permission.subSpaces;

    // SAVE MODEL TO DATABASE

    const savedMethod = await RepositoryUtils.save({
      repository: methodRepository,
      entity: createdMethodModel,
      operation: 'creating',
      logger: this.logger,
    });

    this.logger.debug(
      'CreateMethodUseCase',
      `User ${userCreatorId} has started to create a new method with id ${savedMethod.id} for permission ${permission.id} with type ${type}, value ${value ?? 'none'}, email ${email ?? 'none'}, phone number ${phoneNumber ?? 'none'} and invalidate previous methods ${invalidatePreviousMethods ? 'true' : 'false'}`,
    );

    // CREATE KEYS

    const keys: Key[] = [];

    for (const lockSlot of lockSlotsWithLock) {
      try {
        const keyResponse = await this.createKeyUseCase.execute({
          methodId: savedMethod.id,
          lockSlotId: lockSlot.id,
          value: value,
        });
        keys.push(keyResponse.data);
      } catch (error) {
        this.logger.warn('CreateMethodUseCase', error.message);
      }
    }

    // ONLY REFERENCE FOR RESPONSE, NOT SAVE TO DATABASE HERE, EACH KEY IS SAVED INTERNALLY
    savedMethod.keys = keys;

    this.logger.debug(
      'CreateMethodUseCase',
      `User ${userCreatorId} has created successfully the new method with id ${savedMethod.id} for permission ${permission.id} with type ${type}, value ${value ?? 'none'}, email ${email ?? 'none'}, phone number ${phoneNumber ?? 'none'} and invalidate previous methods ${invalidatePreviousMethods ? 'true' : 'false'} with keys [${keys.map(key => key.id).join(', ')}]`,
    );

    // SEND EMAIL OR SMS
    const emailToSend = email ?? permission.owner?.email;
    if (emailToSend) {
      this.logger.debug(
        'CreateMethodUseCase',
        `Sending email to ${emailToSend} for method ${savedMethod.id}`,
      );

      const tenant = (this.request as any).tenant;
      const hotelName = tenant?.name ?? tenant?.subdomain ?? 'Hotel';
      const spaceCode =
        permission.spaces?.[0]?.code ?? permission.subSpaces?.[0]?.space?.code;
      const roomNumber =
        permission.subSpaces?.[0]?.name ??
        permission.spaces?.[0]?.description ??
        (spaceCode !== null &&
        spaceCode !== undefined &&
        tenant?.infrastructureCodeDigitsForRoomSpaces !== null &&
        tenant?.infrastructureCodeDigitsForRoomSpaces !== undefined
          ? formatCodeWithZeros(
              tenant.infrastructureCodeDigitsForRoomSpaces,
              spaceCode,
            )
          : String(spaceCode ?? ''));
      const locator = [tenant?.address, tenant?.city, tenant?.country]
        .filter(Boolean)
        .join(', ');

      let appUrlIos = '';
      let appUrlAndroid = '';
      try {
        const extSettingsResponse =
          await this.listExtensionSettingsUseCase.execute({ limit: 1 });
        const extSettings = extSettingsResponse.data?.[0];
        if (extSettings) {
          appUrlIos = extSettings.ekeyMethodMovileAppIOSURL ?? '';
          appUrlAndroid = extSettings.ekeyMethodMovileAppAndroidURL ?? '';
        }
      } catch {
        // Extension settings optional; use empty URLs
      }

      // Email template selection and sending
      // Business rules: Template selection depends on User Type (Staff/Hotel) + Credential Type (Pin Code/Mobile Key)
      try {
        // Determine user type from permission owner
        const ownerExtension = permission.owner?.extension;
        
        this.logger.debug(
          'CreateMethodUseCase',
          `Email sending: permission.ownerId=${permission.ownerId}, ownerExtension=${ownerExtension}, methodType=${type}`,
        );
        
        if (!ownerExtension) {
          this.logger.warn(
            'CreateMethodUseCase',
            `Permission owner (ID: ${permission.ownerId}) does not have extension defined. Cannot determine user type for email template selection. Skipping email.`,
          );
          // Skip email if owner extension is not defined
          return { data: savedMethod };
        }

        const isStaff =
          ownerExtension === USER_ENTITY_EXTENSION_ENUM.STAFF_MANAGEMENT;
        const isHotel =
          ownerExtension === USER_ENTITY_EXTENSION_ENUM.HOTEL_MANAGEMENT;

        this.logger.debug(
          'CreateMethodUseCase',
          `User type determined: isStaff=${isStaff}, isHotel=${isHotel}, methodType=${type}`,
        );

        // Determine email template criteria based on user type and credential type
        const emailTemplateConfig = this.getEmailTemplateConfig(
          type,
          isStaff,
          isHotel,
        );

        this.logger.debug(
          'CreateMethodUseCase',
          `Email template config: ${emailTemplateConfig ? JSON.stringify(emailTemplateConfig) : 'null (no email)'}`,
        );

        // Case 2: Staff + Mobile Key - Do not send email
        if (emailTemplateConfig === null) {
          this.logger.debug(
            'CreateMethodUseCase',
            `Skipping email send: Staff + Mobile Key combination does not send email (only user email identifier, no password)`,
          );
          // Do not send email for this case - continue with rest of flow
        } else {

          // Cases 1, 3, 4: Send email with appropriate template
          const { extension, action } = emailTemplateConfig;

          // Select template using middleware (without specifying language)
          // Selected template will have its own language
          this.logger.debug(
            'CreateMethodUseCase',
            `Selecting email template: extension=${extension}, action=${action}`,
          );
          
          const { template } =
            await this.selectEmailTemplateAndSendUseCase.execute({
              extension,
              action,
              params: {}, // Empty params initially, will be built after with template language
              to: emailToSend, // Only for validation, not used for sending
            });

          this.logger.debug(
            'CreateMethodUseCase',
            `Email template selected: id=${template.id}, name=${template.name}, language=${template.language}`,
          );

          // Use template language for date formatting and params construction
          const templateLanguage = template.language;
          if (!templateLanguage) {
            throw new BadRequestException(
              `Template ${template.id} does not have a language defined`,
            );
          }

          this.logger.debug(
            'CreateMethodUseCase',
            `Using template language: ${templateLanguage} from template ${template.id}`,
          );

          // Format dates using template language
          const formatReservationDate = (d: Date | null | undefined): string => {
            if (!d) {
              return '';
            }
            return new Date(d).toLocaleDateString(templateLanguage, {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            });
          };

          // Build email params using template language
          const emailParams = {
            hotelName,
            passwordApp: keys?.[0]?.value ?? value ?? '',
            roomNumber,
            reservationFrom: formatReservationDate(permission.validFrom),
            reservationTo: formatReservationDate(permission.validTo),
            locator: locator || undefined,
            appUrlIos,
            appUrlAndroid,
          };

          this.logger.debug(
            'CreateMethodUseCase',
            `Email params built: ${JSON.stringify(emailParams)}`,
          );

          // Validate params against template schema (optional - also validated in PostEmailTemplateSendUseCase)
          let validatedParams = emailParams;
          if (template.params) {
            this.logger.debug(
              'CreateMethodUseCase',
              `Template has params schema: ${template.params.substring(0, 100)}...`,
            );
            try {
              const paramsSchema: TemplateParamsSchema = JSON.parse(
                template.params,
              );
              this.logger.debug(
                'CreateMethodUseCase',
                `Validating params against schema for template ${template.id}`,
              );
              validateParamsAgainstSchema(emailParams, paramsSchema);
              this.logger.debug(
                'CreateMethodUseCase',
                `Params validation passed for template ${template.id}`,
              );
            } catch (error) {
              if (error instanceof BadRequestException) {
                this.logger.error(
                  'CreateMethodUseCase',
                  `Params validation failed: ${error.message}`,
                );
                // Don't throw - let PostEmailTemplateSendUseCase handle validation
                // This allows backward compatibility if schema format changes
                this.logger.warn(
                  'CreateMethodUseCase',
                  `Continuing despite validation error - PostEmailTemplateSendUseCase will re-validate`,
                );
              } else {
                this.logger.warn(
                  'CreateMethodUseCase',
                  `Error parsing params schema: ${error instanceof Error ? error.message : String(error)}`,
                );
                // If schema parsing fails, continue without validation (backward compatibility)
              }
            }
          } else {
            this.logger.debug(
              'CreateMethodUseCase',
              `Template ${template.id} has no params schema - skipping validation`,
            );
          }

          // Send email using selected template
          this.logger.debug(
            'CreateMethodUseCase',
            `Calling PostEmailTemplateSendUseCase with template id=${template.id}, to=${emailToSend}`,
          );
          
          try {
            await this.postEmailTemplateSendUseCase.execute({
              id: template.id,
              to: emailToSend,
              content: validatedParams,
            });
            
            this.logger.info(
              'CreateMethodUseCase',
              `Email sent successfully to ${emailToSend} for method ${savedMethod.id} using template ${template.id}`,
            );
          } catch (emailError) {
            this.logger.error(
              'CreateMethodUseCase',
              `PostEmailTemplateSendUseCase.execute failed: ${emailError instanceof Error ? emailError.message : String(emailError)}`,
              emailError instanceof Error ? emailError.stack : undefined,
            );
            // Re-throw to be caught by outer catch block
            throw emailError;
          }
          this.logger.debug(
            'CreateMethodUseCase',
            `Email sent successfully to ${emailToSend} for method ${savedMethod.id} using template ${template.id}`,
          );
        }
      } catch (error) {
        this.logger.error(
          'CreateMethodUseCase',
          `Failed to send email to ${emailToSend} for method ${savedMethod.id}: ${error instanceof Error ? error.message : String(error)}`,
          error instanceof Error ? error.stack : undefined,
        );
        // Don't throw - method creation should succeed even if email fails
        // But log as error so it's visible in production logs
      }
    }
    if (phoneNumber) {
      // TODO: IMPLEMENT SMS SENDING
      this.logger.debug(
        'CreateMethodUseCase',
        `Sending SMS to ${phoneNumber} for method ${savedMethod.id}`,
      );
    }

    // INVALIDATE PREVIOUS METHODS

    if (invalidatePreviousMethods) {
      // TODO: IMPLEMENT PREVIOUS METHODS INVALIDATION
      this.logger.debug(
        'CreateMethodUseCase',
        `Invalidating previous methods for permission ${permission.id}.`,
      );
    }

    // RESPONSE

    return { data: savedMethod };
  }

  /**
   * Determines email template configuration based on user type and credential type.
   *
   * Business Rules:
   * - Case 1: Staff + Pin Code → extension=STAFF, action=SEND_PIN_CODES
   * - Case 2: Staff + Mobile Key → null (do not send email)
   * - Case 3: Hotel + Pin Code → extension=HOTEL, action=SEND_PIN_CODES
   * - Case 4: Hotel + Mobile Key → extension=HOTEL, action=SEND_MOBILE_KEYS
   *
   * @returns Template configuration or null if email should not be sent
   */
  private getEmailTemplateConfig(
    type: METHOD_ENTITY_TYPE_ENUM,
    isStaff: boolean,
    isHotel: boolean,
  ): {
    extension: EMAIL_TEMPLATE_EXTENSION_ENUM;
    action: EMAIL_TEMPLATE_ACTION_ENUM;
  } | null {
    // Case 1: Staff + Pin Code
    if (isStaff && type === METHOD_ENTITY_TYPE_ENUM.PIN_CODE) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.STAFF,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_PIN_CODES,
      };
    }

    // Case 2: Staff + Mobile Key - Do not send email
    if (isStaff && type === METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY) {
      return null; // No email sent, only user email identifier (no password)
    }

    // Case 3: Hotel + Pin Code
    if (isHotel && type === METHOD_ENTITY_TYPE_ENUM.PIN_CODE) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.HOTEL,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_PIN_CODES,
      };
    }

    // Case 4: Hotel + Mobile Key
    if (isHotel && type === METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.HOTEL,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_MOBILE_KEYS,
      };
    }

    // Fallback: If user type is not clearly Staff or Hotel, use default behavior
    // This should not happen in normal flow, but provides backward compatibility
    this.logger.warn(
      'CreateMethodUseCase',
      `Unknown user type combination: isStaff=${isStaff}, isHotel=${isHotel}, type=${type}. Using default template selection.`,
    );

    // Default behavior (backward compatibility)
    if (type === METHOD_ENTITY_TYPE_ENUM.PIN_CODE) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.STAFF,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_PIN_CODES,
      };
    }

    if (type === METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY) {
      return {
        extension: EMAIL_TEMPLATE_EXTENSION_ENUM.HOTEL,
        action: EMAIL_TEMPLATE_ACTION_ENUM.SEND_MOBILE_KEYS,
      };
    }

    return null;
  }
}

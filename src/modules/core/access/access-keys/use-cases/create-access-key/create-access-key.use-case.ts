import {
  BadRequestException,
  Injectable,
  Scope,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { isCardUpsmPayloadJson } from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
import {
  ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessKey } from '../../entities/access-key.entity';
import { CreateAccessKeycardDataOnCardUseCase } from '../../models/access-keycard-data-on-card/create-access-keycard-data-on-card/create-access-keycard-data-on-card.use-case';
import { CreateAccessKeycardDataOnLockUseCase } from '../../models/access-keycard-data-on-lock/create-access-keycard-data-on-lock/create-access-keycard-data-on-lock.use-case';
import { CreateMobileAccessKeyUseCase } from '../../models/mobile-access-key/create-mobile-access-key/create-mobile-access-key.use-case';
import { CreatePinCodeUseCase } from '../../models/pin-code/create-pin-code/create-pin-code.use-case';
import { CreateAccessKeyDto } from './create-access-key.dto';

/*
  AccessKey creation flow (step-by-step):
  1) Validate input fields and load accessCredential and lock slot.
  2) Create and persist a AccessKey record.
  3) Execute type-specific creation (mobile accessKey calls Omnilock).
  4) Update accessKey fields (raw/externalId/value) and mark recorded when needed.
  5) Persist updates and return the accessKey response.
*/
@Injectable({ scope: Scope.REQUEST })
export class CreateAccessKeyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly createAccessKeycardDataOnCardUseCase: CreateAccessKeycardDataOnCardUseCase,
    private readonly createAccessKeycardDataOnLockUseCase: CreateAccessKeycardDataOnLockUseCase,
    private readonly createMobileAccessKeyUseCase: CreateMobileAccessKeyUseCase,
    private readonly createPinCodeUseCase: CreatePinCodeUseCase,
  ) {}

  async execute(
    createAccessKeyDto: CreateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    // INPUT DESTRUCTURING

    const { accessCredentialId, lockSlotId, value, extension } =
      createAccessKeyDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      accessCredentialId,
      lockSlotId,
    });

    // TIME

    const timeStartRecording = new Date();

    // REPOSITORY

    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);

    // RELATIONS VALIDATION

    let accessCredential: AccessCredential = null;
    let lockSlot: LockSlot = null;

    try {
      const accessCredentialResponse =
        await this.getAccessCredentialUseCase.execute({
          id: accessCredentialId,
          includeRelations: [
            ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_POLICY,
          ],
        });
      accessCredential = accessCredentialResponse.data;
    } catch (error) {
      this.logger.error('CreateAccessKeyUseCase', error.message, error.stack);
      throw new BadRequestException('Invalid access-credentialId.');
    }

    try {
      const lockSlotResponse = await this.getLockSlotUseCase.execute({
        id: lockSlotId,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlot = lockSlotResponse.data;
    } catch (error) {
      this.logger.error('CreateAccessKeyUseCase', error.message, error.stack);
      throw new BadRequestException('Invalid lockSlotId.');
    }

    // VALIDATIONS

    if (accessCredential.isActive === false) {
      throw new BadRequestException('Access-credential is not valid.');
    }

    if (!accessCredential.accessPolicy) {
      throw new BadRequestException(
        'Access-credential access-policy relation is missing.',
      );
    }

    if (accessCredential.accessPolicy.isActive === false) {
      throw new BadRequestException('Access-policy is not valid.');
    }

    if (!lockSlot.isActive) {
      throw new BadRequestException('LockSlot is not valid.');
    }

    if (!lockSlot.lockId && !lockSlot.lock) {
      throw new BadRequestException('LockSlot has no lock assigned.');
    }

    if (
      !lockSlot.lock?.isActive ||
      !lockSlot.lock?.externalId?.trim?.()
    ) {
      throw new BadRequestException(
        'Lock is not valid. Ensure the lock is active and synced with Omnilock (externalId).',
      );
    }

    // CREATE MODEL

    const createdAccessKeyModel = keyRepository.create({
      accessCredential,
      lockSlot,
      type: accessCredential.type,
      validFrom: accessCredential.validFrom,
      validTo: accessCredential.validTo,
      attempts: 1,
      extension: extension ?? accessCredential.extension ?? undefined,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedAccessKey = await RepositoryUtils.save({
      repository: keyRepository,
      entity: createdAccessKeyModel,
      operation: 'creating',
      logger: this.logger,
    });

    const requestUser = this.requestContext.currentUser;
    this.logger.debug(
      'CreateAccessKeyUseCase',
      `User ${requestUser?.id} has started to create a new access-key with id ${savedAccessKey.id} for access-credential ${accessCredential.id} and lock slot ${lockSlot.id}`,
    );

    // SWITCH CASE FOR EACH ACCESS_CREDENTIAL TYPE

    const updatedAccessKeyModel: AccessKey = savedAccessKey;

    try {
      switch (accessCredential.type) {
        case ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_CARD:
          try {
            const providedUpsmValue =
              typeof value === 'string' && isCardUpsmPayloadJson(value)
                ? value
                : null;

            if (providedUpsmValue) {
              this.logger.debug(
                'CreateAccessKeyUseCase',
                `Using credential-wide UPSM payload for access-key ${savedAccessKey.id} (lock slot ${lockSlot.id})`,
              );

              updatedAccessKeyModel.value = providedUpsmValue;
              updatedAccessKeyModel.isRecorded = false;
              updatedAccessKeyModel.recordedAt = null;
            } else {
              this.logger.debug(
                'CreateAccessKeyUseCase',
                `Creating access-keycard data on card for access-key ${savedAccessKey.id} with access-credential ${accessCredential.id} and lock slot ${lockSlot.id}`,
              );

              const upsmParamsResponse =
                await this.createAccessKeycardDataOnCardUseCase.execute({
                  accessCredentialId: accessCredential.id,
                  lockSlotId,
                });

              this.logger.debug(
                'CreateAccessKeyUseCase',
                `AccessKeycard data on card generated successfully for access-key ${savedAccessKey.id}`,
              );

              updatedAccessKeyModel.isRecorded = false;
              updatedAccessKeyModel.recordedAt = null;
              updatedAccessKeyModel.value = JSON.stringify(
                upsmParamsResponse.data,
              );
              updatedAccessKeyModel.recordingTime =
                new Date().getTime() - timeStartRecording.getTime();
            }
          } catch (error) {
            this.logger.error(
              'CreateAccessKeyUseCase',
              error.message,
              error.stack,
            );
            throw new BadRequestException(
              'Error creating access-keycard data on card.',
            );
          }
          break;
        case ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_LOCK:
          try {
            this.logger.debug(
              'CreateAccessKeyUseCase',
              `Creating access-keycard data on lock for access-key ${savedAccessKey.id} with access-credential ${accessCredential.id} and lock slot ${lockSlot.id}`,
            );

            const cardNumber = value;
            if (!cardNumber) {
              throw new BadRequestException(
                'Card number is required to create access-keycard data on lock.',
              );
            }

            const cardAddResponse =
              await this.createAccessKeycardDataOnLockUseCase.execute({
                accessCredentialId: accessCredential.id,
                lockSlotId,
                cardNumber,
              });

            this.logger.debug(
              'CreateAccessKeyUseCase',
              `AccessKeycard data on lock created successfully for access-key ${savedAccessKey.id} with access-credential ${accessCredential.id} and lock slot ${lockSlot.id}`,
            );

            updatedAccessKeyModel.isRecorded = true;
            updatedAccessKeyModel.recordedAt = new Date();
            updatedAccessKeyModel.raw = cardAddResponse.data;
            updatedAccessKeyModel.externalId =
              cardAddResponse.data?.cardId?.toString?.();
            updatedAccessKeyModel.value = cardNumber;
            updatedAccessKeyModel.recordingTime =
              new Date().getTime() - timeStartRecording.getTime();
          } catch (error) {
            this.logger.error(
              'CreateAccessKeyUseCase',
              error.message,
              error.stack,
            );
            throw new BadRequestException(
              'Error creating access-keycard data on lock.',
            );
          }
          break;
        case ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY:
          try {
            this.logger.debug(
              'CreateAccessKeyUseCase',
              `Creating mobile access-key for access-key ${savedAccessKey.id} and access-credential ${accessCredential.id} with lock slot ${lockSlot.id}`,
            );
            const ownerId = accessCredential.accessPolicy?.ownerId;
            if (!ownerId) {
              throw new BadRequestException(
                'AccessCredential ownerId is required.',
              );
            }
            const mobileAccessKeyResponse =
              await this.createMobileAccessKeyUseCase.execute({
                accessCredentialId: accessCredential.id,
                lockSlotId,
                userId: ownerId,
              });

            this.logger.debug(
              'CreateAccessKeyUseCase',
              `Mobile access-key created successfully for access-key ${savedAccessKey.id} with access-credential ${accessCredential.id} and lock slot ${lockSlot.id}`,
            );

            updatedAccessKeyModel.isRecorded = true;
            updatedAccessKeyModel.recordedAt = new Date();
            updatedAccessKeyModel.raw = mobileAccessKeyResponse.data;
            updatedAccessKeyModel.externalId =
              mobileAccessKeyResponse.data.keyId;
            updatedAccessKeyModel.value = mobileAccessKeyResponse.data.lockData;
            updatedAccessKeyModel.recordingTime =
              new Date().getTime() - timeStartRecording.getTime();
          } catch (error) {
            this.logger.error(
              'CreateAccessKeyUseCase',
              error.message,
              error.stack,
            );
            throw new BadRequestException('Error creating mobile access-key.');
          }
          break;
        case ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE:
          try {
            this.logger.debug(
              'CreateAccessKeyUseCase',
              `Creating pin code for access-key ${savedAccessKey.id} and access-credential ${accessCredential.id}`,
            );
            const hasValue =
              value !== undefined && value !== null && value !== '';
            const pinCode = hasValue
              ? Number(value)
              : Math.floor(Math.random() * 9000) + 1000;
            if (Number.isNaN(pinCode)) {
              throw new BadRequestException(
                'Pin code must be numeric to create pin code.',
              );
            }

            // Save the generated PIN code value BEFORE attempting to send to Omnilock
            // This ensures the PIN code is available even if Omnilock creation fails
            updatedAccessKeyModel.value = pinCode.toString();

            try {
              const pinCodeResponse = await this.createPinCodeUseCase.execute({
                accessCredentialId: accessCredential.id,
                lockSlotId,
                pinCode,
              });

              this.logger.debug(
                'CreateAccessKeyUseCase',
                `Pin code created successfully for access-key ${savedAccessKey.id} with access-credential ${accessCredential.id} and lock slot ${lockSlot.id}`,
              );

              const keyboardPwdId =
                pinCodeResponse.data?.keyboardPwdId ||
                pinCodeResponse.data?.data?.keyboardPwdId;

              updatedAccessKeyModel.isRecorded = true;
              updatedAccessKeyModel.recordedAt = new Date();
              updatedAccessKeyModel.raw = pinCodeResponse.data;
              updatedAccessKeyModel.externalId = keyboardPwdId?.toString?.();
              updatedAccessKeyModel.recordingTime =
                new Date().getTime() - timeStartRecording.getTime();
            } catch (omnilockError) {
              // If Omnilock creation fails, keep the PIN code value but mark as not recorded
              this.logger.warn(
                'CreateAccessKeyUseCase',
                `PIN code generated (${pinCode}) but failed to create in Omnilock for access-key ${savedAccessKey.id}: ${omnilockError.message}`,
              );
              updatedAccessKeyModel.isRecorded = false;
              updatedAccessKeyModel.isFailed = true;
              updatedAccessKeyModel.failedAt = new Date();
              updatedAccessKeyModel.error =
                omnilockError?.message ||
                'Failed to create PIN code in Omnilock';
              // Don't throw error - allow the accessKey to be saved with the PIN code value
              // so it can be used in email even if Omnilock creation failed
            }
          } catch (error) {
            this.logger.error(
              'CreateAccessKeyUseCase',
              error.message,
              error.stack,
            );
            throw new BadRequestException('Error creating pin code.');
          }
          break;
        default:
          throw new BadRequestException(
            `AccessCredential type ${accessCredential.type} not supported.`,
          );
      }
    } catch (error) {
      this.logger.error('CreateAccessKeyUseCase', error.message, error.stack);
      updatedAccessKeyModel.error = error;

      // Re-throw the error so the accessCredential creation fails
      if (
        error instanceof BadRequestException ||
        error instanceof UnprocessableEntityException ||
        error instanceof UnauthorizedException
      ) {
        throw error;
      }
      throw new BadRequestException(
        error?.message || 'Error creating access-key',
      );
    }

    // UPDATE ACCESS_KEY WITH THE RESULT

    const updatedAccessKey = await RepositoryUtils.save({
      repository: keyRepository,
      entity: updatedAccessKeyModel,
      operation: 'updating',
      logger: this.logger,
    });

    // REMOVE SENSITIVE DATA FROM RESPONSE

    delete updatedAccessKey.raw;

    this.logger.debug(
      'CreateAccessKeyUseCase',
      `User ${requestUser?.id} has created successfully access-key ${updatedAccessKey.id} with access-credential ${accessCredential.id} and lock slot ${lockSlot.id}`,
    );

    // RESPONSE

    return { data: updatedAccessKey };
  }
}

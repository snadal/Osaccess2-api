import {
  BadRequestException,
  Injectable,
  Scope,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import {
  Method,
  METHOD_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Key } from '../../entities/key.entity';
import { CreateKeycardDataOnLockUseCase } from '../../models/keycard-data-on-lock/create-keycard-data-on-lock/create-keycard-data-on-lock.use-case';
import { CreateMobileKeyUseCase } from '../../models/mobile-key/create-mobile-key/create-mobile-key.use-case';
import { CreatePinCodeUseCase } from '../../models/pin-code/create-pin-code/create-pin-code.use-case';
import { CreateKeyDto } from './create-key.dto';

/*
  Key creation flow (step-by-step):
  1) Validate input fields and load method and lock slot.
  2) Create and persist a Key record.
  3) Execute type-specific creation (mobile key calls Omnilock).
  4) Update key fields (raw/externalId/value) and mark recorded when needed.
  5) Persist updates and return the key response.
*/
@Injectable({ scope: Scope.REQUEST })
export class CreateKeyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly createKeycardDataOnLockUseCase: CreateKeycardDataOnLockUseCase,
    private readonly createMobileKeyUseCase: CreateMobileKeyUseCase,
    private readonly createPinCodeUseCase: CreatePinCodeUseCase,
  ) {}

  async execute(
    createKeyDto: CreateKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    // INPUT DESTRUCTURING

    const { methodId, lockSlotId, value, extension } = createKeyDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      methodId,
      lockSlotId,
    });

    // TIME

    const timeStartRecording = new Date();

    // REPOSITORY

    const keyRepository: Repository<Key> =
      await this.repositoryService.getRepository(Key);

    // RELATIONS VALIDATION

    let method: Method = null;
    let lockSlot: LockSlot = null;

    try {
      const methodResponse = await this.getMethodUseCase.execute({
        id: methodId,
        includeRelations: [METHOD_ENTITY_INCLUDE_ENUM.PERMISSION],
      });
      method = methodResponse.data;
    } catch (error) {
      this.logger.error('CreateKeyUseCase', error.message, error.stack);
      throw new BadRequestException('Invalid methodId.');
    }

    try {
      const lockSlotResponse = await this.getLockSlotUseCase.execute({
        id: lockSlotId,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlot = lockSlotResponse.data;
    } catch (error) {
      this.logger.error('CreateKeyUseCase', error.message, error.stack);
      throw new BadRequestException('Invalid lockSlotId.');
    }

    // VALIDATIONS

    if (!method.isActive || !method.permission.isActive) {
      throw new BadRequestException('Permission or method are not valid.');
    }

    if (!lockSlot.isActive) {
      throw new BadRequestException('LockSlot is not valid.');
    }

    if (!lockSlot.lock.isActive || !lockSlot.lock.externalId) {
      throw new BadRequestException('Lock is not valid.');
    }

    // CREATE MODEL

    const createdKeyModel = keyRepository.create({
      method,
      lockSlot,
      type: method.type,
      validFrom: method.validFrom,
      validTo: method.validTo,
      attempts: 1,
      extension: extension ?? method.extension ?? undefined,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedKey = await RepositoryUtils.save({
      repository: keyRepository,
      entity: createdKeyModel,
      operation: 'creating',
      logger: this.logger,
    });

    const requestUser = this.requestContext.currentUser;
    this.logger.debug(
      'CreateKeyUseCase',
      `User ${requestUser?.id} has started to create a new key with id ${savedKey.id} for method ${method.id} and lock slot ${lockSlot.id}`,
    );

    // SWITCH CASE FOR EACH METHOD TYPE

    const updatedKeyModel: Key = savedKey;

    try {
      switch (method.type) {
        case METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_CARD:
          try {
            // TODO: IMPLEMENT KEYCARD DATA ON CARD CREATION
            this.logger.debug(
              'CreateKeyUseCase',
              `Creating keycard data on card for key ${savedKey.id} with method ${method.id} and lock slot ${lockSlot.id}`,
            );
            updatedKeyModel.value = value;
            updatedKeyModel.externalId = savedKey.externalId;
            updatedKeyModel.raw = savedKey.raw;
          } catch (error) {
            this.logger.error('CreateKeyUseCase', error.message, error.stack);
            throw new BadRequestException(
              'Error creating keycard data on card.',
            );
          }
          break;
        case METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK:
          try {
            this.logger.debug(
              'CreateKeyUseCase',
              `Creating keycard data on lock for key ${savedKey.id} with method ${method.id} and lock slot ${lockSlot.id}`,
            );

            const cardNumber = value;
            if (!cardNumber) {
              throw new BadRequestException(
                'Card number is required to create keycard data on lock.',
              );
            }

            const cardAddResponse =
              await this.createKeycardDataOnLockUseCase.execute({
                methodId: method.id,
                lockSlotId,
                cardNumber,
              });

            this.logger.debug(
              'CreateKeyUseCase',
              `Keycard data on lock created successfully for key ${savedKey.id} with method ${method.id} and lock slot ${lockSlot.id}`,
            );

            updatedKeyModel.isRecorded = true;
            updatedKeyModel.recordedAt = new Date();
            updatedKeyModel.raw = cardAddResponse.data;
            updatedKeyModel.externalId =
              cardAddResponse.data?.cardId?.toString?.();
            updatedKeyModel.value = cardNumber;
            updatedKeyModel.recordingTime =
              new Date().getTime() - timeStartRecording.getTime();
          } catch (error) {
            this.logger.error('CreateKeyUseCase', error.message, error.stack);
            throw new BadRequestException(
              'Error creating keycard data on lock.',
            );
          }
          break;
        case METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY:
          try {
            this.logger.debug(
              'CreateKeyUseCase',
              `Creating mobile key for key ${savedKey.id} and method ${method.id} with lock slot ${lockSlot.id}`,
            );
            const ownerId = method.permission?.ownerId;
            if (!ownerId) {
              throw new BadRequestException('Method ownerId is required.');
            }
            const mobileKeyResponse = await this.createMobileKeyUseCase.execute(
              {
                methodId: method.id,
                lockSlotId,
                userId: ownerId,
              },
            );

            this.logger.debug(
              'CreateKeyUseCase',
              `Mobile key created successfully for key ${savedKey.id} with method ${method.id} and lock slot ${lockSlot.id}`,
            );

            updatedKeyModel.isRecorded = true;
            updatedKeyModel.recordedAt = new Date();
            updatedKeyModel.raw = mobileKeyResponse.data;
            updatedKeyModel.externalId = mobileKeyResponse.data.keyId;
            updatedKeyModel.value = mobileKeyResponse.data.lockData;
            updatedKeyModel.recordingTime =
              new Date().getTime() - timeStartRecording.getTime();
          } catch (error) {
            this.logger.error('CreateKeyUseCase', error.message, error.stack);
            throw new BadRequestException('Error creating mobile key.');
          }
          break;
        case METHOD_ENTITY_TYPE_ENUM.PIN_CODE:
          try {
            this.logger.debug(
              'CreateKeyUseCase',
              `Creating pin code for key ${savedKey.id} and method ${method.id}`,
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
            updatedKeyModel.value = pinCode.toString();

            try {
              const pinCodeResponse = await this.createPinCodeUseCase.execute({
                methodId: method.id,
                lockSlotId,
                pinCode,
              });

              this.logger.debug(
                'CreateKeyUseCase',
                `Pin code created successfully for key ${savedKey.id} with method ${method.id} and lock slot ${lockSlot.id}`,
              );

              const keyboardPwdId =
                pinCodeResponse.data?.keyboardPwdId ||
                pinCodeResponse.data?.data?.keyboardPwdId;

              updatedKeyModel.isRecorded = true;
              updatedKeyModel.recordedAt = new Date();
              updatedKeyModel.raw = pinCodeResponse.data;
              updatedKeyModel.externalId = keyboardPwdId?.toString?.();
              updatedKeyModel.recordingTime =
                new Date().getTime() - timeStartRecording.getTime();
            } catch (omnilockError) {
              // If Omnilock creation fails, keep the PIN code value but mark as not recorded
              this.logger.warn(
                'CreateKeyUseCase',
                `PIN code generated (${pinCode}) but failed to create in Omnilock for key ${savedKey.id}: ${omnilockError.message}`,
              );
              updatedKeyModel.isRecorded = false;
              updatedKeyModel.isFailed = true;
              updatedKeyModel.failedAt = new Date();
              updatedKeyModel.error =
                omnilockError?.message ||
                'Failed to create PIN code in Omnilock';
              // Don't throw error - allow the key to be saved with the PIN code value
              // so it can be used in email even if Omnilock creation failed
            }
          } catch (error) {
            this.logger.error('CreateKeyUseCase', error.message, error.stack);
            throw new BadRequestException('Error creating pin code.');
          }
          break;
        default:
          throw new BadRequestException(
            `Method type ${method.type} not supported.`,
          );
      }
    } catch (error) {
      this.logger.error('CreateKeyUseCase', error.message, error.stack);
      updatedKeyModel.error = error;

      // Re-throw the error so the method creation fails
      if (
        error instanceof BadRequestException ||
        error instanceof UnprocessableEntityException ||
        error instanceof UnauthorizedException
      ) {
        throw error;
      }
      throw new BadRequestException(error?.message || 'Error creating key');
    }

    // UPDATE KEY WITH THE RESULT

    const updatedKey = await RepositoryUtils.save({
      repository: keyRepository,
      entity: updatedKeyModel,
      operation: 'updating',
      logger: this.logger,
    });

    // REMOVE SENSITIVE DATA FROM RESPONSE

    delete updatedKey.raw;

    this.logger.debug(
      'CreateKeyUseCase',
      `User ${requestUser?.id} has created successfully key ${updatedKey.id} with method ${method.id} and lock slot ${lockSlot.id}`,
    );

    // RESPONSE

    return { data: updatedKey };
  }
}

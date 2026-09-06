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
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { toUtcValidityEpochStrings } from 'src/shared/common/utils/tenant-timezone.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessProvisioningTask } from '../../../access-provisioning-tasks/entities/access-provisioning-task.entity';
import { AccessKey } from '../../entities/access-key.entity';
import { CreateKeycardOfflineUseCase } from '../../models/keycard-offline/create-keycard-offline/create-keycard-offline.use-case';
import { CreateKeycardOnlineUseCase } from '../../models/keycard-online/create-keycard-online/create-keycard-online.use-case';
import { CreateMobileKeyUseCase } from '../../models/mobile-key/create-mobile-key/create-mobile-key.use-case';
import { CreatePinCodeOfflineUseCase } from '../../models/pin-code-offline/create-pin-code-offline/create-pin-code-offline.use-case';
import { CreatePinCodeOnlineUseCase } from '../../models/pin-code-online/create-pin-code-online/create-pin-code-online.use-case';
import {
  ACCESS_PROVISIONING_TASK_STATUS_PENDING,
  buildOnlineProvisioningTaskName,
  ONLINE_ACCESS_PROVISIONING_QUEUE_NAME,
  settingsUseOnlineAccessQueues,
} from '../../shared/access-key-online-provisioning.util';
import { buildOfflineFallbackAccessKeyFields } from '../../shared/pin-online-offline-fallback.util';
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
    private readonly createKeycardOfflineUseCase: CreateKeycardOfflineUseCase,
    private readonly createKeycardOnlineUseCase: CreateKeycardOnlineUseCase,
    private readonly createMobileKeyUseCase: CreateMobileKeyUseCase,
    private readonly createPinCodeOnlineUseCase: CreatePinCodeOnlineUseCase,
    private readonly createPinCodeOfflineUseCase: CreatePinCodeOfflineUseCase,
    private readonly getSettingsUseCase: GetSettingsUseCase,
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

    if (!lockSlot.lock?.isActive || !lockSlot.lock?.externalId?.trim?.()) {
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
    //
    // Each branch creates the remote/local credential and sets AccessKey.value:
    // | Type              | value                         | externalId        |
    // |-------------------|-------------------------------|-------------------|
    // | PIN_CODE_ONLINE   | generated or provided PIN     | Omnilock pass id  |
    // | PIN_CODE_OFFLINE  | TT Lock offline PIN           | —                 |
    // | KEYCARD_ONLINE    | card UID (decimal string)     | Omnilock card id  |
    // | KEYCARD_OFFLINE   | UPSM JSON for physical card   | —                 |
    // | MOBILE_KEY        | Omnilock lockData             | Omnilock key id   |
    //
    // When settings.useQueues=true (online types only): AccessKey.value stays null
    // until the async callback; success sets value, failure sets error only.

    const updatedAccessKeyModel: AccessKey = savedAccessKey;
    const useOnlineQueues = await this.resolveUseOnlineQueues();

    try {
      switch (accessCredential.type) {
        case ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE:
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
                `Creating keycard offline for access-key ${savedAccessKey.id} with access-credential ${accessCredential.id} and lock slot ${lockSlot.id}`,
              );

              const upsmParamsResponse =
                await this.createKeycardOfflineUseCase.execute({
                  accessCredentialId: accessCredential.id,
                  lockSlotId,
                });

              this.logger.debug(
                'CreateAccessKeyUseCase',
                `Keycard data on card generated successfully for access-key ${savedAccessKey.id}`,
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
            throw new BadRequestException('Error creating keycard offline.');
          }
          break;
        case ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE:
          try {
            this.logger.debug(
              'CreateAccessKeyUseCase',
              `Creating keycard online for access-key ${savedAccessKey.id} with access-credential ${accessCredential.id} and lock slot ${lockSlot.id}`,
            );

            const cardNumber = value;
            if (!cardNumber) {
              throw new BadRequestException(
                'Card number is required to create keycard online.',
              );
            }

            if (useOnlineQueues) {
              await this.enqueueOnlineProvisioning(
                savedAccessKey.id,
                accessCredential.type,
                {
                  accessCredentialId: accessCredential.id,
                  lockSlotId,
                  cardNumber,
                  ...this.buildProvisioningDatePayload(accessCredential),
                },
              );
              updatedAccessKeyModel.value = null;
              updatedAccessKeyModel.isRecorded = false;
              updatedAccessKeyModel.recordedAt = null;
              break;
            }

            updatedAccessKeyModel.value = cardNumber;

            const cardAddResponse =
              await this.createKeycardOnlineUseCase.execute({
                accessCredentialId: accessCredential.id,
                lockSlotId,
                cardNumber,
              });

            this.logger.debug(
              'CreateAccessKeyUseCase',
              `Keycard data on lock created successfully for access-key ${savedAccessKey.id} with access-credential ${accessCredential.id} and lock slot ${lockSlot.id}`,
            );

            updatedAccessKeyModel.isRecorded = true;
            updatedAccessKeyModel.recordedAt = new Date();
            updatedAccessKeyModel.raw = cardAddResponse.data;
            updatedAccessKeyModel.externalId =
              cardAddResponse.data?.cardId?.toString?.();
            updatedAccessKeyModel.recordingTime =
              new Date().getTime() - timeStartRecording.getTime();
          } catch (error) {
            this.logger.error(
              'CreateAccessKeyUseCase',
              error.message,
              error.stack,
            );
            throw new BadRequestException('Error creating keycard online.');
          }
          break;
        case ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY:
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

            if (useOnlineQueues) {
              await this.enqueueOnlineProvisioning(
                savedAccessKey.id,
                accessCredential.type,
                {
                  accessCredentialId: accessCredential.id,
                  lockSlotId,
                  userId: ownerId,
                  ...this.buildProvisioningDatePayload(accessCredential),
                },
              );
              updatedAccessKeyModel.value = null;
              updatedAccessKeyModel.isRecorded = false;
              updatedAccessKeyModel.recordedAt = null;
              break;
            }

            const mobileAccessKeyResponse =
              await this.createMobileKeyUseCase.execute({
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
            const lockData = mobileAccessKeyResponse.data.lockData;
            if (!lockData) {
              throw new UnprocessableEntityException(
                'Mobile key lockData not returned by Omnilock.',
              );
            }
            updatedAccessKeyModel.value = lockData;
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
        case ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE:
          try {
            this.logger.debug(
              'CreateAccessKeyUseCase',
              `Creating online pin code for access-key ${savedAccessKey.id} and access-credential ${accessCredential.id}`,
            );
            const hasValue =
              value !== undefined && value !== null && value !== '';

            if (useOnlineQueues) {
              const payload: Record<string, unknown> = {
                accessCredentialId: accessCredential.id,
                lockSlotId,
                ...this.buildProvisioningDatePayload(accessCredential),
              };
              if (hasValue) {
                const pinCode = Number(value);
                if (Number.isNaN(pinCode)) {
                  throw new BadRequestException(
                    'Pin code must be numeric to create pin code.',
                  );
                }
                payload.pinCode = pinCode;
              }
              await this.enqueueOnlineProvisioning(
                savedAccessKey.id,
                accessCredential.type,
                payload,
              );
              updatedAccessKeyModel.value = null;
              updatedAccessKeyModel.isRecorded = false;
              updatedAccessKeyModel.recordedAt = null;
              break;
            }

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
              const pinCodeResponse =
                await this.createPinCodeOnlineUseCase.execute({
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
              this.logger.warn(
                'CreateAccessKeyUseCase',
                `PIN code online failed for access-key ${savedAccessKey.id}, attempting offline fallback: ${omnilockError.message}`,
              );

              try {
                const offlinePinCodeResponse =
                  await this.createPinCodeOfflineUseCase.execute({
                    accessCredentialId: accessCredential.id,
                    lockSlotId,
                  });

                Object.assign(
                  updatedAccessKeyModel,
                  buildOfflineFallbackAccessKeyFields(
                    updatedAccessKeyModel,
                    offlinePinCodeResponse.data.pinCode,
                    omnilockError?.message || 'Unknown error',
                  ),
                );
                updatedAccessKeyModel.recordingTime =
                  new Date().getTime() - timeStartRecording.getTime();
              } catch (offlineError) {
                updatedAccessKeyModel.isRecorded = false;
                updatedAccessKeyModel.isFailed = true;
                updatedAccessKeyModel.failedAt = new Date();
                updatedAccessKeyModel.error =
                  offlineError?.message ||
                  omnilockError?.message ||
                  'Failed to create PIN code in Omnilock and offline fallback';
              }
            }
          } catch (error) {
            this.logger.error(
              'CreateAccessKeyUseCase',
              error.message,
              error.stack,
            );
            throw new BadRequestException('Error creating online pin code.');
          }
          break;
        case ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE:
          try {
            this.logger.debug(
              'CreateAccessKeyUseCase',
              `Creating offline pin code for access-key ${savedAccessKey.id} and access-credential ${accessCredential.id}`,
            );

            const offlinePinCodeResponse =
              await this.createPinCodeOfflineUseCase.execute({
                accessCredentialId: accessCredential.id,
                lockSlotId,
              });

            updatedAccessKeyModel.value = offlinePinCodeResponse.data.pinCode;
            updatedAccessKeyModel.isRecorded = true;
            updatedAccessKeyModel.recordedAt = new Date();
            updatedAccessKeyModel.recordingTime =
              new Date().getTime() - timeStartRecording.getTime();
          } catch (error) {
            this.logger.error(
              'CreateAccessKeyUseCase',
              error.message,
              error.stack,
            );
            throw new BadRequestException('Error creating offline pin code.');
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

  /**
   * Creates KEYCARD_OFFLINE keys for every lock slot without re-loading
   * credential/slot/settings per row.
   */
  async executeOfflineBatch(params: {
    accessCredential: AccessCredential;
    lockSlots: Array<{ id: number }>;
    value: string;
    isRecorded: boolean;
    recordedAt?: Date | null;
  }): Promise<AccessKey[]> {
    const { accessCredential, lockSlots, value, isRecorded, recordedAt } =
      params;
    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);
    const now = new Date();
    const created: AccessKey[] = [];

    for (const lockSlot of lockSlots) {
      const entity = keyRepository.create({
        accessCredential,
        lockSlot: { id: lockSlot.id } as LockSlot,
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
        validFrom: accessCredential.validFrom,
        validTo: accessCredential.validTo,
        attempts: 1,
        extension: accessCredential.extension ?? undefined,
        value,
        isRecorded,
        recordedAt: isRecorded ? (recordedAt ?? now) : null,
      });

      const saved = await RepositoryUtils.save({
        repository: keyRepository,
        entity,
        operation: 'creating',
        logger: this.logger,
      });
      created.push(saved);
    }

    return created;
  }

  /** UTC epoch strings for persisted queue payloads; Lambda applies tenant timezone before Omnilock. */
  private buildProvisioningDatePayload(accessCredential: AccessCredential): {
    startDate: string;
    endDate: string;
  } {
    const range = toUtcValidityEpochStrings(
      accessCredential.validFrom,
      accessCredential.validTo,
    );

    if (!range) {
      throw new BadRequestException(
        'Start date and end date are required for online access-key provisioning.',
      );
    }

    return range;
  }

  private async enqueueOnlineProvisioning(
    accessKeyId: number,
    credentialType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
    payload: Record<string, unknown>,
  ): Promise<void> {
    const taskRepository: Repository<AccessProvisioningTask> =
      await this.repositoryService.getRepository(AccessProvisioningTask);

    const task = taskRepository.create({
      key: { id: accessKeyId } as AccessKey,
      name: buildOnlineProvisioningTaskName(credentialType),
      queueName: ONLINE_ACCESS_PROVISIONING_QUEUE_NAME,
      status: ACCESS_PROVISIONING_TASK_STATUS_PENDING,
      payload,
    });

    await RepositoryUtils.save({
      repository: taskRepository,
      entity: task,
      operation: 'creating',
      logger: this.logger,
    });

    this.logger.debug(
      'CreateAccessKeyUseCase',
      `Enqueued online provisioning task for access-key ${accessKeyId} (${credentialType})`,
    );
  }

  private async resolveUseOnlineQueues(): Promise<boolean> {
    const settings = await getActiveSettings(this.getSettingsUseCase);
    return settingsUseOnlineAccessQueues(settings);
  }
}

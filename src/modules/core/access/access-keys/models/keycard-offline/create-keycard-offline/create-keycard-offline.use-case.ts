import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  generateCardUpsmParams,
  GenerateCardUpsmParamsOutput,
} from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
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
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { CreateKeycardOfflineDto } from './create-keycard-offline.dto';

/*
  Keycard Offline creation flow (step-by-step):
  1) Validate input.
  2) Load accessCredential (with accessPolicy) and validate type is KEYCARD_OFFLINE.
  3) Load lock slot (with lock) and validate it has a lock assigned.
  4) Get tenant from request context.
  5) Call generateCardUpsmParams() — pure library function, no injection needed.
  6) Return the UPSM params — the card encoder writes these to the physical IC card.
*/
@Injectable({ scope: Scope.REQUEST })
export class CreateKeycardOfflineUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    createKeycardOfflineDto: CreateKeycardOfflineDto,
  ): Promise<{ data: GenerateCardUpsmParamsOutput }> {
    // INPUT DESTRUCTURING

    const { accessCredentialId, lockSlotId } = createKeycardOfflineDto;

    // INPUT VALIDATION

    if (!accessCredentialId || !lockSlotId) {
      throw new BadRequestException(
        'accessCredentialId and lockSlotId are required.',
      );
    }

    // ACCESS_CREDENTIAL VALIDATION

    let accessCredential: AccessCredential;
    try {
      const accessCredentialResponse =
        await this.getAccessCredentialUseCase.execute({
          id: accessCredentialId,
          includeRelations: [
            ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_POLICY,
          ],
        });
      accessCredential = accessCredentialResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreateKeycardOfflineUseCase',
        'Error getting access-credential',
        error,
      );
    }

    if (!accessCredential) {
      throw new NotFoundException('AccessCredential not found.');
    }

    if (
      accessCredential.type !==
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE
    ) {
      throw new BadRequestException(
        'AccessCredential type must be KEYCARD_OFFLINE.',
      );
    }

    if (!accessCredential.validFrom || !accessCredential.validTo) {
      throw new BadRequestException(
        'AccessCredential must have validFrom and validTo dates set.',
      );
    }

    // LOCK SLOT VALIDATION

    let lockSlot: LockSlot;
    try {
      const lockSlotResponse = await this.getLockSlotUseCase.execute({
        id: lockSlotId,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
        includeNestedParents: true, // loads subSpace → space → floor → building for buildNo/floorNo
      });
      lockSlot = lockSlotResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreateKeycardOfflineUseCase',
        'Error getting lockSlot',
        error,
      );
    }

    if (!lockSlot || !lockSlot.isActive || !lockSlot.lockId || !lockSlot.lock) {
      throw new UnprocessableEntityException('Lock slot not valid.');
    }

    if (!lockSlot.lock.externalId) {
      throw new UnprocessableEntityException(
        'Lock externalId not valid. A lock is required to generate keycard data.',
      );
    }

    // TENANT CONTEXT

    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found.');
    }

    // GENERATE UPSM PARAMS — pure library call, no injectable

    this.logger.debug(
      'CreateKeycardOfflineUseCase',
      `Generating UPSM params for lockSlot ${lockSlotId} and access-credential ${accessCredentialId}`,
    );

    try {
      const upsmParams = generateCardUpsmParams({
        lockSlots: [lockSlot],
        tenant,
        validFrom: accessCredential.validFrom,
        validTo: accessCredential.validTo,
        allowLockOut: true,
      });

      this.logger.debug(
        'CreateKeycardOfflineUseCase',
        `UPSM params generated successfully for lockSlot ${lockSlotId}`,
      );

      return { data: upsmParams };
    } catch (error) {
      this.logger.error(
        'CreateKeycardOfflineUseCase',
        'Error generating UPSM params',
        error,
      );
      throw new UnprocessableEntityException(
        `Failed to generate keycard offline. Error: ${error?.message}`,
      );
    }
  }
}

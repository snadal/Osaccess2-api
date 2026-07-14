import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
  AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { OmnilockCreatePasswordUseCase } from 'src/modules/integrations/omnilock/modules/passwords/use-cases/omnilock-create-password/omnilock-create-password.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { toExternalServiceValidityEpochs } from 'src/shared/common/utils/tenant-timezone.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { CreatePinCodeOnlineDto } from './create-pin-code-online.dto';

/*
  Pin Code creation flow (step-by-step):
  1) Validate input and tenant context.
  2) Load accessCredential (with accessPolicy) and resolve owner user.
  3) Load the lock slot (with lock) and validate externalId.
  4) Retrieve Omnilock accessCredentials with doLogin true.
  5) Create password on Omnilock (password add) using accessCredential date range.
  6) Return Omnilock response payload.
*/
@Injectable({ scope: Scope.REQUEST })
export class CreatePinCodeOnlineUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockCreatePasswordUseCase: OmnilockCreatePasswordUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    createPinCodeOnlineDto: CreatePinCodeOnlineDto,
  ): Promise<{ data: any }> {
    // INPUT DESTRUCTURING

    const { accessCredentialId, lockSlotId, pinCode } = createPinCodeOnlineDto;

    // INPUT VALIDATION

    if (!accessCredentialId || !lockSlotId || !pinCode) {
      throw new BadRequestException(
        'access-credentialId, lockSlotId and pinCode are required.',
      );
    }

    // TENANT VALIDATION FROM REQUEST

    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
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
        'CreatePinCodeOnlineUseCase',
        'Error getting access-credential',
        error,
      );
    }

    if (!accessCredential) {
      throw new NotFoundException('AccessCredential not found.');
    }

    // OWNER USER VALIDATION (used for password name format)

    const ownerId = accessCredential.accessPolicy?.ownerId;
    if (!ownerId) {
      throw new BadRequestException('AccessCredential ownerId is required.');
    }

    let ownerUser: User;
    try {
      const ownerUserResponse = await this.getUserUseCase.execute({
        id: ownerId,
      });
      ownerUser = ownerUserResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreatePinCodeOnlineUseCase',
        'Error getting owner user',
        error,
      );
    }

    if (!ownerUser) {
      throw new NotFoundException('Owner user not found.');
    }

    // LOCK SLOT VALIDATION

    let lockSlot: LockSlot = null;

    try {
      const lockSlotResponse = await this.getLockSlotUseCase.execute({
        id: lockSlotId,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlot = lockSlotResponse.data;
    } catch (error) {
      this.logger.error(
        'CreatePinCodeOnlineUseCase',
        'Error getting lockSlot',
        error,
      );
    }

    if (!lockSlot || !lockSlot.isActive || !lockSlot.lockId || !lockSlot.lock) {
      throw new UnprocessableEntityException('Lock slot not valid.');
    }

    if (!lockSlot.lock.externalId) {
      throw new UnprocessableEntityException(
        'Lock externalId not valid. A lock is required to create a pin code.',
      );
    }

    // SEND PASSWORD ADD TO OMNILOCK

    const externalId = lockSlot.lock.externalId;
    const validity = toExternalServiceValidityEpochs(
      accessCredential.validFrom,
      accessCredential.validTo,
      tenant.timeZone,
    );

    if (!validity) {
      throw new BadRequestException(
        'Start date and end date are required to create a pin code online.',
      );
    }

    const { startDate, endDate } = validity;

    this.logger.debug(
      'CreatePinCodeOnlineUseCase',
      `Creating pin code on Omnilock with lock ID: ${externalId}, PIN: ${pinCode}`,
    );

    try {
      const passwordAddResponse =
        await this.omnilockCreatePasswordUseCase.execute({
          ID: parseInt(externalId, 10),
          password: pinCode.toString(),
          name: `${tenant.subdomain}-user-${ownerUser.id}`,
          startDate: startDate.toString(),
          endDate: endDate.toString(),
          type: 2,
          reference: `${tenant.subdomain}-user-${ownerUser.id}`,
        });

      this.logger.debug(
        'CreatePinCodeOnlineUseCase',
        `Omnilock pin code result: ${JSON.stringify(passwordAddResponse.data)}`,
      );

      return {
        data: passwordAddResponse.data,
      };
    } catch (error) {
      const errorMessage = error || 'Unknown error';
      this.logger.error(
        'CreatePinCodeOnlineUseCase',
        'Error sending password add to Omnilock',
        error,
      );
      throw new UnprocessableEntityException(
        `Failed to create pin code. Error: ${errorMessage}`,
      );
    }
  }
}

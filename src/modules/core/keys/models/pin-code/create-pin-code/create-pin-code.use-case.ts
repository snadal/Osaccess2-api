import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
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
} from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { OmnilockCreatePasswordUseCase } from 'src/modules/integrations/omnilock/modules/passwords/use-cases/omnilock-create-password/omnilock-create-password.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { CreatePinCodeDto } from './create-pin-code.dto';

/*
  Pin Code creation flow (step-by-step):
  1) Validate input and tenant context.
  2) Load method (with permission) and resolve owner user.
  3) Load the lock slot (with lock) and validate externalId.
  4) Retrieve Omnilock credentials with doLogin true.
  5) Create password on Omnilock (password add) using method date range.
  6) Return Omnilock response payload.
*/
@Injectable({ scope: Scope.REQUEST })
export class CreatePinCodeUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockCreatePasswordUseCase: OmnilockCreatePasswordUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(createPinCodeDto: CreatePinCodeDto): Promise<any> {
    // INPUT DESTRUCTURING

    const { methodId, lockSlotId, pinCode } = createPinCodeDto;

    // INPUT VALIDATION

    if (!methodId || !lockSlotId || !pinCode) {
      throw new BadRequestException(
        'methodId, lockSlotId and pinCode are required.',
      );
    }

    // TENANT VALIDATION FROM REQUEST

    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    // METHOD VALIDATION

    let method: Method;
    try {
      const methodResponse = await this.getMethodUseCase.execute({
        id: methodId,
        includeRelations: [METHOD_ENTITY_INCLUDE_ENUM.PERMISSION],
      });
      method = methodResponse?.data;
    } catch (error) {
      this.logger.error('CreatePinCodeUseCase', 'Error getting method', error);
    }

    if (!method) {
      throw new NotFoundException('Method not found.');
    }

    // OWNER USER VALIDATION (used for password name format)

    const ownerId = method.permission?.ownerId;
    if (!ownerId) {
      throw new BadRequestException('Method ownerId is required.');
    }

    let ownerUser: User;
    try {
      const ownerUserResponse = await this.getUserUseCase.execute({
        id: ownerId,
      });
      ownerUser = ownerUserResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreatePinCodeUseCase',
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
        'CreatePinCodeUseCase',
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
    const startDate = method.validFrom?.getTime?.();
    const endDate = method.validTo?.getTime?.();

    if (!startDate || !endDate) {
      throw new BadRequestException(
        'Start date and end date are required to create a keycard data on lock.',
      );
    }

    this.logger.debug(
      'CreatePinCodeUseCase',
      `Creating pin code on Omnilock with lock ID: ${externalId}, PIN: ${pinCode}`,
    );

    try {
      const passwordAddResponse =
        await this.omnilockCreatePasswordUseCase.execute({
          ID: parseInt(externalId, 10),
          password: pinCode.toString(),
          name: `${tenant.subdomain}-user-${ownerUser.id}`,
          startDate: startDate ? startDate.toString() : undefined,
          endDate: endDate ? endDate.toString() : undefined,
          type: 2,
          reference: `${tenant.subdomain}-user-${ownerUser.id}`,
        });

      this.logger.debug(
        'CreatePinCodeUseCase',
        `Omnilock pin code result: ${JSON.stringify(passwordAddResponse.data)}`,
      );

      return {
        data: passwordAddResponse.data,
      };
    } catch (error) {
      const errorMessage = error || 'Unknown error';
      this.logger.error(
        'CreatePinCodeUseCase',
        'Error sending password add to Omnilock',
        error,
      );
      throw new UnprocessableEntityException(
        `Failed to create pin code. Error: ${errorMessage}`,
      );
    }
  }
}

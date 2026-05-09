import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnauthorizedException,
} from '@nestjs/common';
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { OmnilockUnlockLockUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-unlock-lock/omnilock-unlock-lock.use-case';
import { OmnilockLoginUseCase } from 'src/modules/integrations/omnilock/modules/signin/use-cases/omnilock-login/omnilock-login.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { GetLockSlotUseCase } from '../get-lock-slot/get-lock-slot.use-case';
import { ExecuteLockSlotRemoteOpeningDto } from './execute-lock-slot-remote-opening.dto';

/*
  Lock slot remote opening flow (step-by-step):
  1) Validate tenant context and input id.
  2) Load the lock slot with its lock and validate access.
  3) Resolve the user and Omnilock accessCredentials.
  4) Sign in to Omnilock and obtain access token.
  5) Call Omnilock unlock for the lock.
  6) Return the Omnilock response.
*/

@Injectable({ scope: Scope.REQUEST })
export class ExecuteLockSlotRemoteOpeningUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getOmnilockAccessCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockLoginUseCase: OmnilockLoginUseCase,
    private readonly omnilockUnlockLockUseCase: OmnilockUnlockLockUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
  ) {}

  async execute(
    executeLockSlotRemoteOpeningDto: ExecuteLockSlotRemoteOpeningDto,
  ): Promise<{ data: any }> {
    const { id } = executeLockSlotRemoteOpeningDto;

    // Get tenant from request
    const tenant = this.requestContext.tenant;

    if (!tenant) {
      throw new BadRequestException('Tenant not found in request.');
    }

    // Input validation
    if (!id) {
      throw new BadRequestException('ID (lockSlot id) is required.');
    }

    // Get lockSlot with lock relation included
    const lockSlotResponse = await this.getLockSlotUseCase.execute({
      id: id,
      includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
    });

    const lockSlot = lockSlotResponse.data;

    // Validate that lockSlot has an associated lock
    if (!lockSlot.lock) {
      throw new BadRequestException(
        `LockSlot with id ${id} does not have an associated lock.`,
      );
    }

    // Get lock externalId (this is Omnilock lockId)
    const lockId = lockSlot.lock.externalId;

    if (!lockId) {
      throw new BadRequestException(
        `Lock associated with LockSlot ${id} does not have an externalId.`,
      );
    }

    // Resolve user: optional userId in DTO (e.g. guest flow uses accessPolicy owner), otherwise request.user
    const requestedUserId =
      executeLockSlotRemoteOpeningDto.userId ??
      this.requestContext.currentUser?.id;

    if (!requestedUserId) {
      throw new UnauthorizedException('User not found in request.');
    }

    let userOwner: User = null;
    try {
      const userOwnerResponse = await this.getUserUseCase.execute({
        id: requestedUserId,
        includeSensitiveFields: true, // We need omnilockPassword
      });
      userOwner = userOwnerResponse.data;
    } catch (error) {
      this.logger.error(
        'POST /lock-slots/remote-opening',
        error.message,
        error.stack,
      );
      throw new NotFoundException('User not found.');
    }

    this.logger.debug(
      'ExecuteLockSlotRemoteOpeningUseCase',
      `User ${userOwner.id} has started to execute remote opening of lock slot ${id}`,
    );

    // Verify that user has Omnilock accessCredentials
    if (!userOwner.omnilockUsername || !userOwner.omnilockPassword) {
      throw new BadRequestException(
        'User does not have Omnilock access-credentials configured. omnilockUsername and omnilockPassword are required.',
      );
    }

    const userOwnerUsername = userOwner.omnilockUsername;
    const userOwnerPassword = userOwner.omnilockPassword;

    // Get Omnilock accessCredentials from tenant
    const { data: omnilockAccessCredentials } =
      await this.getOmnilockAccessCredentialsUseCase.execute({
        doLogin: false, // Get access_token
      });

    if (
      !omnilockAccessCredentials.omnilockClientId ||
      !omnilockAccessCredentials.omnilockClientSecret
    ) {
      throw new BadRequestException(
        'Failed to retrieve Omnilock access-credentials from tenant.',
      );
    }

    // Login to Omnilock with user username and password
    const tenantOmnilockServiceUrl = tenant.omnilockServiceUrl;
    if (!tenantOmnilockServiceUrl) {
      throw new BadRequestException(
        'Omnilock service URL not found in tenant.',
      );
    }

    let signinResponse: any;

    try {
      signinResponse = await this.omnilockLoginUseCase.execute({
        omnilockServiceUrl: tenantOmnilockServiceUrl,
        clientId: omnilockAccessCredentials.omnilockClientId,
        clientSecret: omnilockAccessCredentials.omnilockClientSecret,
        username: userOwnerUsername,
        password: userOwnerPassword,
      });
    } catch (error) {
      this.logger.error(
        'POST /lock-slots/remote-opening',
        `Error logging in to Omnilock: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException(
        `Error authenticating in Omnilock: ${error.message}`,
      );
    }

    if (
      !signinResponse?.data?.access_token ||
      signinResponse.data.errcode !== undefined
    ) {
      throw new BadRequestException(
        signinResponse.data?.errmsg ||
          'Error getting Omnilock authentication token.',
      );
    }

    const ownerAccessToken = signinResponse.data.access_token; // Mal, evitar usa el master

    // Call lock unlock
    try {
      const unlockResponse = await this.omnilockUnlockLockUseCase.execute({
        ID: Number(lockId),
        clientId: omnilockAccessCredentials.omnilockClientId,
        token: ownerAccessToken, // User token, not master token
      });

      this.logger.debug(
        'ExecuteLockSlotRemoteOpeningUseCase',
        `Omnilock unlock lock response: ${JSON.stringify(unlockResponse)}`,
      );

      if (unlockResponse?.data?.errcode && unlockResponse.data.errcode !== 0) {
        throw new BadRequestException(
          unlockResponse.data.errmsg || 'Error unlocking lock.',
        );
      }

      this.logger.debug(
        'ExecuteLockSlotRemoteOpeningUseCase',
        `User ${userOwner.id} has successfully unlocked with executed remote opening of lock slot ${id}`,
      );

      return { data: unlockResponse.data };
    } catch (error) {
      this.logger.error(
        'ExecuteLockSlotRemoteOpeningUseCase',
        'Error unlocking lock',
        error,
      );
      if (error.message.includes('The Lock is not connected to any Gateway')) {
        throw new BadRequestException(
          'Error unlocking lock. The lock is not connected to any gateway.',
        );
      }
      throw new UnauthorizedException('Error unlocking lock. ' + error.message);
    }
  }
}

import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';
import { OmnilockGetKeyUseCase } from 'src/modules/integrations/omnilock/modules/keys/use-cases/omnilock-get-key/omnilock-get-key.use-case';
import { OmnilockSendKeyUseCase } from 'src/modules/integrations/omnilock/modules/keys/use-cases/omnilock-send-key/omnilock-send-key.use-case';
import { OmnilockLoginUseCase } from 'src/modules/integrations/omnilock/modules/signin/use-cases/omnilock-login/omnilock-login.use-case';
import { OmnilockCreateUserUseCase } from 'src/modules/integrations/omnilock/modules/users/use-cases/omnilock-create-user/omnilock-create-user.use-case';
import { OmnilockDeleteUserUseCase } from 'src/modules/integrations/omnilock/modules/users/use-cases/omnilock-delete-user/omnilock-delete-user.use-case';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { Method } from '../../../../methods/entities/method.entity';
import { CreateMobileKeyDto } from './create-mobile-key.dto';

/*
  MOBILE KEY CREATION FLOW
  
  RULES:
  1. Always verify credentials BEFORE sending the key
  2. If credentials are invalid, delete and recreate user in Omnilock
  3. After creating user in Omnilock, ALWAYS save credentials to DB
  4. If credentials fail verification, throw error - DO NOT send key
  
  FLOW:
  A) User HAS stored credentials:
     A1. Verify credentials with login
     A2. If valid -> continue to send key
     A3. If invalid -> RESET:
         - Delete user from Omnilock
         - Clear stored credentials (set null)
         - Create new user in Omnilock
         - SAVE NEW credentials to DB
         - Verify new credentials
         - Continue to send key
  
  B) User has NO stored credentials:
     B1. Generate new username/password
     B2. Register user in Omnilock
     B3. If "user already exists" -> try login to verify
     B4. If login fails -> RESET
     B5. SAVE credentials to DB
     B6. Verify credentials
     B7. Continue to send key
*/

@Injectable({ scope: Scope.REQUEST })
export class CreateMobileKeyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly omnilockCreateUserUseCase: OmnilockCreateUserUseCase,
    private readonly omnilockDeleteUserUseCase: OmnilockDeleteUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly omnilockSendKeyUseCase: OmnilockSendKeyUseCase,
    private readonly omnilockGetKeyUseCase: OmnilockGetKeyUseCase,
    private readonly omnilockLoginUseCase: OmnilockLoginUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(createMobileKeyDto: CreateMobileKeyDto): Promise<any> {
    // INPUT DESTRUCTURING
    const { methodId, lockSlotId, userId } = createMobileKeyDto;

    // INPUT VALIDATION
    if (!methodId || !lockSlotId || !userId) {
      throw new BadRequestException(
        'methodId, lockSlotId and userId are required.',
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
      });
      method = methodResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreateMobileKeyUseCase',
        'Error getting method',
        error,
      );
    }

    if (!method) {
      throw new NotFoundException('Method not found.');
    }

    // OWNER USER VALIDATION
    let ownerUser: User;
    try {
      const ownerUserResponse = await this.getUserUseCase.execute({
        id: userId,
        includeSensitiveFields: true,
      });
      ownerUser = ownerUserResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreateMobileKeyUseCase',
        'Error getting owner user',
        error,
      );
    }

    if (!ownerUser) {
      throw new NotFoundException('Owner user not found.');
    }

    // VALIDATE OWNER USER OMINLOCK CREDENTIALS
    let ownerOmnilockUsername: string;
    let ownerOmnilockPassword: string;

    if (ownerUser?.omnilockUsername && ownerUser?.omnilockPassword) {
      // SCENARIO A: User has stored credentials - verify first
      ownerOmnilockUsername = ownerUser.omnilockUsername;
      ownerOmnilockPassword = ownerUser.omnilockPassword;

      const credentialsValid = await this.verifyCredentialsWithLogin(
        ownerOmnilockUsername,
        ownerOmnilockPassword,
      );

      if (!credentialsValid) {
        // Credentials invalid - RESET: delete, clear, recreate, save
        this.logger.warn(
          'CreateMobileKeyUseCase',
          `Stored credentials for '${ownerOmnilockUsername}' are invalid. Resetting user in Omnilock.`,
        );

        try {
          await this.omnilockDeleteUserUseCase.execute({
            username: ownerOmnilockUsername,
          });
          this.logger.debug(
            'CreateMobileKeyUseCase',
            `Deleted Omnilock user '${ownerOmnilockUsername}'.`,
          );
        } catch {
          this.logger.warn(
            'CreateMobileKeyUseCase',
            `Failed to delete Omnilock user '${ownerOmnilockUsername}'. Continuing anyway.`,
          );
        }

        await this.clearOmnilockCredentialsFromUser(ownerUser.id);

        // Create new user
        ownerOmnilockUsername = `${tenant.subdomain}-user-${ownerUser.id}`;
        ownerOmnilockPassword = this.generateOmnilockPassword();

        try {
          await this.omnilockCreateUserUseCase.execute({
            username: ownerOmnilockUsername,
            password: ownerOmnilockPassword,
          });
          this.logger.debug(
            'CreateMobileKeyUseCase',
            `Created new Omnilock user '${ownerOmnilockUsername}'.`,
          );
        } catch (createError) {
          const errorMessage =
            createError?.response?.message ||
            createError?.message ||
            createError?.error?.message ||
            '';
          const errorData =
            createError?.response?.data || createError?.data || {};
          const errcode = errorData?.errcode;

          const isUserAlreadyExists =
            errorMessage.toLowerCase().includes('user already exists') ||
            errorMessage.toLowerCase().includes('already exists') ||
            errorMessage.toLowerCase().includes('existing registered users') ||
            errcode === 30003;

          if (isUserAlreadyExists) {
            const loginResult = await this.verifyCredentialsWithLogin(
              ownerOmnilockUsername,
              ownerOmnilockPassword,
            );

            if (!loginResult) {
              throw new UnprocessableEntityException(
                `Cannot reset Omnilock user '${ownerOmnilockUsername}': user exists with different credentials. Manual reset required.`,
              );
            }

            // User exists and login works - continue to save credentials below
          } else {
            throw new UnprocessableEntityException(
              `Failed to create Omnilock user. Error: ${errorMessage || 'Unknown error'}`,
            );
          }
        }

        // SAVE new credentials to DB
        await this.saveOmnilockCredentialsToUser(
          ownerUser.id,
          ownerOmnilockUsername,
          ownerOmnilockPassword,
        );

        // Verify again
        const finalVerify = await this.verifyCredentialsWithLogin(
          ownerOmnilockUsername,
          ownerOmnilockPassword,
        );
        if (!finalVerify) {
          throw new UnprocessableEntityException(
            `Created Omnilock user but credentials don't work. Cannot proceed.`,
          );
        }
      }
    } else {
      // SCENARIO B: No stored credentials - create new user
      ownerOmnilockUsername = `${tenant.subdomain}-user-${ownerUser.id}`;
      ownerOmnilockPassword = this.generateOmnilockPassword();

      try {
        await this.omnilockCreateUserUseCase.execute({
          username: ownerOmnilockUsername,
          password: ownerOmnilockPassword,
        });
        this.logger.debug(
          'CreateMobileKeyUseCase',
          `Created new Omnilock user '${ownerOmnilockUsername}'.`,
        );
      } catch (error) {
        const errorMessage =
          error?.response?.message ||
          error?.message ||
          error?.error?.message ||
          '';
        const errorData = error?.response?.data || error?.data || {};
        const errcode = errorData?.errcode;

        const isUserAlreadyExists =
          errorMessage.toLowerCase().includes('user already exists') ||
          errorMessage.toLowerCase().includes('already exists') ||
          errorMessage.toLowerCase().includes('existing registered users') ||
          errcode === 30003;

        if (isUserAlreadyExists) {
          const loginResult = await this.verifyCredentialsWithLogin(
            ownerOmnilockUsername,
            ownerOmnilockPassword,
          );

          if (!loginResult) {
            // User exists with different credentials - try delete and recreate
            try {
              await this.omnilockDeleteUserUseCase.execute({
                username: ownerOmnilockUsername,
              });
              await this.omnilockCreateUserUseCase.execute({
                username: ownerOmnilockUsername,
                password: ownerOmnilockPassword,
              });
              this.logger.debug(
                'CreateMobileKeyUseCase',
                `Recreated Omnilock user '${ownerOmnilockUsername}' after delete.`,
              );

              // Save credentials after successful recreation
              await this.saveOmnilockCredentialsToUser(
                ownerUser.id,
                ownerOmnilockUsername,
                ownerOmnilockPassword,
              );

              // Verify the recreated user works
              const recreateVerify = await this.verifyCredentialsWithLogin(
                ownerOmnilockUsername,
                ownerOmnilockPassword,
              );
              if (!recreateVerify) {
                throw new UnprocessableEntityException(
                  `Recreated Omnilock user but credentials don't work. Cannot proceed.`,
                );
              }
            } catch {
              throw new UnprocessableEntityException(
                `Cannot recreate Omnilock user. Manual reset required.`,
              );
            }
          } else {
            // User exists and login works - save credentials
            await this.saveOmnilockCredentialsToUser(
              ownerUser.id,
              ownerOmnilockUsername,
              ownerOmnilockPassword,
            );
          }
        } else {
          throw new UnprocessableEntityException(
            `Failed to register Omnilock user. Error: ${errorMessage || 'Unknown error'}`,
          );
        }
      }

      // SAVE credentials to DB
      await this.saveOmnilockCredentialsToUser(
        ownerUser.id,
        ownerOmnilockUsername,
        ownerOmnilockPassword,
      );

      // Verify credentials
      const verifyResult = await this.verifyCredentialsWithLogin(
        ownerOmnilockUsername,
        ownerOmnilockPassword,
      );
      if (!verifyResult) {
        throw new UnprocessableEntityException(
          `Created Omnilock user but credentials don't work. Cannot proceed.`,
        );
      }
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
        'CreateMobileKeyUseCase',
        'Error getting lockSlot',
        error,
      );
    }

    if (!lockSlot || !lockSlot.isActive || !lockSlot.lockId || !lockSlot.lock) {
      throw new UnprocessableEntityException('Lock slot not valid.');
    }

    if (!lockSlot.lock.externalId) {
      throw new UnprocessableEntityException(
        'Lock externalId not valid. A lock is required to create a mobile key.',
      );
    }

    // SEND THE MOBILE KEY FOR THE LOCK EXTERNAL ID
    const externalId = lockSlot.lock.externalId;
    let keySendResult: any = null;

    try {
      const keySendResponse = await this.omnilockSendKeyUseCase.execute({
        ID: parseInt(externalId),
        user: ownerOmnilockUsername,
        startDate: method.validFrom?.getTime?.() ?? null,
        endDate: method.validTo?.getTime?.() ?? null,
        remote: true,
      });
      keySendResult = keySendResponse.data;
    } catch (error) {
      const errorMessage = error?.message || 'Unknown error';
      this.logger.error(
        'CreateMobileKeyUseCase',
        'Error sending mobile key to Omnilock',
        error,
      );
      throw new UnprocessableEntityException(
        `Failed to send mobile key for lockId ${externalId}. Error: ${errorMessage}`,
      );
    }

    this.logger.debug(
      'CreateMobileKeyUseCase',
      `Omnilock key send result: ${JSON.stringify(keySendResult)}`,
    );

    // SIGN IN AS THE OWNER USER TO FETCH THEIR ACCESS TOKEN
    let signin: any;
    try {
      const signinResponse = await this.omnilockLoginUseCase.execute({
        username: ownerOmnilockUsername,
        password: ownerOmnilockPassword,
      });
      signin = signinResponse.data;
    } catch (error) {
      this.logger.error(
        'CreateMobileKeyUseCase',
        'Error logging in to Omnilock',
        error,
      );
      throw new BadRequestException(
        `Error authenticating in Omnilock: ${error?.message || 'Unknown error'}`,
      );
    }

    if (!signin?.access_token || signin.errcode !== undefined) {
      throw new BadRequestException(
        signin?.errmsg || 'Error getting Omnilock authentication token.',
      );
    }

    const receiverAccessToken = signin.access_token;

    let keyDetailsResult: any = null;

    try {
      const keyDetailsResponse = await this.omnilockGetKeyUseCase.execute({
        token: receiverAccessToken,
        ID: parseInt(externalId, 10),
      });
      keyDetailsResult = keyDetailsResponse?.data;

      if (keyDetailsResult?.keyId !== keySendResult?.keyId) {
        this.logger.error(
          'CreateMobileKeyUseCase',
          `Mismatch between key details keyId (${keyDetailsResult?.keyId}) and key send keyId (${keySendResult?.keyId})`,
        );
        throw new InternalServerErrorException(
          `Mismatch between returned keyId (${keyDetailsResult?.keyId}) and sent keyId (${keySendResult?.keyId})`,
        );
      }
    } catch (error) {
      this.logger.error(
        'CreateMobileKeyUseCase',
        'Error getting key details',
        error,
      );
      throw new UnprocessableEntityException(
        'Key details not found for tenant.',
      );
    }

    return {
      data: keyDetailsResult,
    };
  }

  private async saveOmnilockCredentialsToUser(
    userId: number,
    username: string,
    password: string,
  ): Promise<void> {
    await this.updateUserUseCase.execute({
      id: userId,
      omnilockUsername: username,
      omnilockPassword: password,
    });
    this.logger.debug(
      'CreateMobileKeyUseCase',
      `Saved Omnilock credentials for user ${userId}.`,
    );
  }

  private async clearOmnilockCredentialsFromUser(
    userId: number,
  ): Promise<void> {
    await this.updateUserUseCase.execute({
      id: userId,
      omnilockUsername: null,
      omnilockPassword: null,
    });
    this.logger.debug(
      'CreateMobileKeyUseCase',
      `Cleared Omnilock credentials for user ${userId}.`,
    );
  }

  private async verifyCredentialsWithLogin(
    username: string,
    password: string,
  ): Promise<boolean> {
    try {
      const response = await this.omnilockLoginUseCase.execute({
        username,
        password,
      });

      return !!(
        response?.data?.access_token && response?.data?.errcode === undefined
      );
    } catch {
      return false;
    }
  }

  private generateOmnilockPassword(): string {
    return Math.floor(Math.random() * 900000 + 100000).toString();
  }
}

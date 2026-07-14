import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { UpdateUserUseCase } from 'src/modules/core/iam/users/use-cases/update-user/update-user.use-case';
import { OmnilockGetKeyUseCase } from 'src/modules/integrations/omnilock/modules/keys/use-cases/omnilock-get-key/omnilock-get-key.use-case';
import { OmnilockSendKeyUseCase } from 'src/modules/integrations/omnilock/modules/keys/use-cases/omnilock-send-key/omnilock-send-key.use-case';
import { OmnilockLoginUseCase } from 'src/modules/integrations/omnilock/modules/signin/use-cases/omnilock-login/omnilock-login.use-case';
import { OmnilockCreateUserUseCase } from 'src/modules/integrations/omnilock/modules/users/use-cases/omnilock-create-user/omnilock-create-user.use-case';
import { OmnilockDeleteUserUseCase } from 'src/modules/integrations/omnilock/modules/users/use-cases/omnilock-delete-user/omnilock-delete-user.use-case';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { toExternalServiceValidityEpochs } from 'src/shared/common/utils/tenant-timezone.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { AccessCredential } from '../../../../access-credentials/entities/access-credential.entity';
import { CreateMobileKeyDto } from './create-mobile-key.dto';

/*
  MOBILE KEY CREATION FLOW
  
  RULES:
  1. Always verify accessCredentials BEFORE sending the accessKey
  2. If accessCredentials are invalid, delete and recreate user in Omnilock
  3. After creating user in Omnilock, ALWAYS save accessCredentials to DB
  4. If accessCredentials fail verification, throw error - DO NOT send accessKey
  
  FLOW:
  A) User HAS stored accessCredentials:
     A1. Verify accessCredentials with login
     A2. If valid -> continue to send accessKey
     A3. If invalid -> RESET:
         - Delete user from Omnilock
         - Clear stored accessCredentials (set null)
         - Create new user in Omnilock
         - SAVE NEW accessCredentials to DB
         - Verify new accessCredentials
         - Continue to send accessKey
  
  B) User has NO stored accessCredentials:
     B1. Generate new username/password
     B2. Register user in Omnilock
     B3. If "user already exists" -> try login to verify
     B4. If login fails -> RESET
     B5. SAVE accessCredentials to DB
     B6. Verify accessCredentials
     B7. Continue to send accessKey
*/

@Injectable({ scope: Scope.REQUEST })
export class CreateMobileKeyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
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

  async execute(
    createMobileKeyDto: CreateMobileKeyDto,
  ): Promise<{ data: any }> {
    // INPUT DESTRUCTURING
    const { accessCredentialId, lockSlotId, userId } = createMobileKeyDto;

    // INPUT VALIDATION
    if (!accessCredentialId || !lockSlotId || !userId) {
      throw new BadRequestException(
        'access-credentialId, lockSlotId and userId are required.',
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
        });
      accessCredential = accessCredentialResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreateMobileKeyUseCase',
        'Error getting access-credential',
        error,
      );
    }

    if (!accessCredential) {
      throw new NotFoundException('AccessCredential not found.');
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

    // VALIDATE OWNER USER OMINLOCK ACCESS_CREDENTIALS
    let ownerOmnilockUsername: string;
    let ownerOmnilockPassword: string;

    if (ownerUser?.omnilockUsername && ownerUser?.omnilockPassword) {
      // SCENARIO A: User has stored accessCredentials - verify first
      ownerOmnilockUsername = ownerUser.omnilockUsername;
      ownerOmnilockPassword = ownerUser.omnilockPassword;

      const accessCredentialsValid =
        await this.verifyAccessCredentialsWithLogin(
          ownerOmnilockUsername,
          ownerOmnilockPassword,
        );

      if (!accessCredentialsValid) {
        // AccessCredentials invalid - RESET: delete, clear, recreate, save
        this.logger.warn(
          'CreateMobileKeyUseCase',
          `Stored access-credentials for '${ownerOmnilockUsername}' are invalid. Resetting user in Omnilock.`,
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

        await this.clearOmnilockAccessCredentialsFromUser(ownerUser.id);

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
            const loginResult = await this.verifyAccessCredentialsWithLogin(
              ownerOmnilockUsername,
              ownerOmnilockPassword,
            );

            if (!loginResult) {
              throw new UnprocessableEntityException(
                `Cannot reset Omnilock user '${ownerOmnilockUsername}': user exists with different access-credentials. Manual reset required.`,
              );
            }

            // User exists and login works - continue to save accessCredentials below
          } else {
            throw new UnprocessableEntityException(
              `Failed to create Omnilock user. Error: ${errorMessage || 'Unknown error'}`,
            );
          }
        }

        // SAVE new accessCredentials to DB
        await this.saveOmnilockAccessCredentialsToUser(
          ownerUser.id,
          ownerOmnilockUsername,
          ownerOmnilockPassword,
        );

        // Verify again
        const finalVerify = await this.verifyAccessCredentialsWithLogin(
          ownerOmnilockUsername,
          ownerOmnilockPassword,
        );
        if (!finalVerify) {
          throw new UnprocessableEntityException(
            `Created Omnilock user but access-credentials don't work. Cannot proceed.`,
          );
        }
      }
    } else {
      // SCENARIO B: No stored accessCredentials - create new user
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
          const loginResult = await this.verifyAccessCredentialsWithLogin(
            ownerOmnilockUsername,
            ownerOmnilockPassword,
          );

          if (!loginResult) {
            // User exists with different accessCredentials - try delete and recreate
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

              // Save accessCredentials after successful recreation
              await this.saveOmnilockAccessCredentialsToUser(
                ownerUser.id,
                ownerOmnilockUsername,
                ownerOmnilockPassword,
              );

              // Verify the recreated user works
              const recreateVerify =
                await this.verifyAccessCredentialsWithLogin(
                  ownerOmnilockUsername,
                  ownerOmnilockPassword,
                );
              if (!recreateVerify) {
                throw new UnprocessableEntityException(
                  `Recreated Omnilock user but access-credentials don't work. Cannot proceed.`,
                );
              }
            } catch {
              throw new UnprocessableEntityException(
                `Cannot recreate Omnilock user. Manual reset required.`,
              );
            }
          } else {
            // User exists and login works - save accessCredentials
            await this.saveOmnilockAccessCredentialsToUser(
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

      // SAVE accessCredentials to DB
      await this.saveOmnilockAccessCredentialsToUser(
        ownerUser.id,
        ownerOmnilockUsername,
        ownerOmnilockPassword,
      );

      // Verify accessCredentials
      const verifyResult = await this.verifyAccessCredentialsWithLogin(
        ownerOmnilockUsername,
        ownerOmnilockPassword,
      );
      if (!verifyResult) {
        throw new UnprocessableEntityException(
          `Created Omnilock user but access-credentials don't work. Cannot proceed.`,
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

    const validity = toExternalServiceValidityEpochs(
      accessCredential.validFrom,
      accessCredential.validTo,
      tenant.timeZone,
    );

    if (!validity) {
      throw new BadRequestException(
        'Start date and end date are required to create a mobile key.',
      );
    }

    try {
      const keySendResponse = await this.omnilockSendKeyUseCase.execute({
        ID: parseInt(externalId),
        user: ownerOmnilockUsername,
        startDate: validity.startDate,
        endDate: validity.endDate,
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
      `Omnilock access-key send result: ${JSON.stringify(keySendResult)}`,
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
          `Mismatch between access-key details access-keyId (${keyDetailsResult?.keyId}) and access-key send access-keyId (${keySendResult?.keyId})`,
        );
        throw new InternalServerErrorException(
          `Mismatch between returned access-keyId (${keyDetailsResult?.keyId}) and sent access-keyId (${keySendResult?.keyId})`,
        );
      }
    } catch (error) {
      this.logger.error(
        'CreateMobileKeyUseCase',
        'Error getting access-key details',
        error,
      );
      throw new UnprocessableEntityException(
        'AccessKey details not found for tenant.',
      );
    }

    return {
      data: keyDetailsResult,
    };
  }

  private async saveOmnilockAccessCredentialsToUser(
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
      `Saved Omnilock access-credentials for user ${userId}.`,
    );
  }

  private async clearOmnilockAccessCredentialsFromUser(
    userId: number,
  ): Promise<void> {
    await this.updateUserUseCase.execute({
      id: userId,
      omnilockUsername: null,
      omnilockPassword: null,
    });
    this.logger.debug(
      'CreateMobileKeyUseCase',
      `Cleared Omnilock access-credentials for user ${userId}.`,
    );
  }

  private async verifyAccessCredentialsWithLogin(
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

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
import { GetExtensionSettingsUseCase } from 'src/modules/core/extension-settings/use-cases/get-extension-settings/get-extension-settings.use-case';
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
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { Method } from '../../../../methods/entities/method.entity';
import { CreateMobileKeyDto } from './create-mobile-key.dto';

/*
  Mobile Key creation flow (step-by-step):
  1) Read tenant context and validate the Mobile Key extension flag.
  2) Load the method to validate it exists.
  3) Resolve the owner user and ensure Omnilock credentials exist.
  4) Load the target lock slot and validate lock externalId.
  5) Validate Omnilock service URL and retrieve master credentials.
  6) Send the mobile key for the lock externalId (master token).
  7) Sign in as the owner user and obtain access token.
  8) Fetch key details to obtain lockData and return it.
*/

@Injectable({ scope: Scope.REQUEST })
export class CreateMobileKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getExtensionSettingsUseCase: GetExtensionSettingsUseCase,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly omnilockCreateUserUseCase: OmnilockCreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly omnilockSendKeyUseCase: OmnilockSendKeyUseCase,
    private readonly omnilockGetKeyUseCase: OmnilockGetKeyUseCase,
    private readonly omnilockLoginUseCase: OmnilockLoginUseCase,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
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

    const tenant = this.request.tenant;

    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    // EXTENSION SETTINGS VALIDATION FROM REQUEST

    /* const extensionSettings = this.request.extensionSettings;

    if (!extensionSettings) {
      throw new BadRequestException('Extension settings not found');
    }

    if (!extensionSettings?.hasMobileKeyMethodExtension) {
      throw new BadRequestException('Mobile key method extension is not enabled.');
    }
    */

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
      // Reuse existing Omnilock credentials if present.
      ownerOmnilockUsername = ownerUser.omnilockUsername;
      ownerOmnilockPassword = ownerUser.omnilockPassword;
    } else {
      // Create Omnilock credentials for the owner user.
      // Password is generated randomly (6 digits only).
      const generateOmnilockPassword = (): string =>
        Math.floor(Math.random() * 900000 + 100000).toString();

      ownerOmnilockUsername = `${tenant.subdomain}-user-${ownerUser.id}`;
      ownerOmnilockPassword = generateOmnilockPassword();

      // Register the Omnilock user for the owner user.
      try {
        await this.omnilockCreateUserUseCase.execute({
          username: ownerOmnilockUsername,
          password: ownerOmnilockPassword,
        });
      } catch (error) {
        // Check if the error is "user already exists"
        const errorMessage =
          error?.response?.message ||
          error?.message ||
          error?.error?.message ||
          '';
        const isUserAlreadyExists =
          errorMessage.toLowerCase().includes('user already exists') ||
          errorMessage.toLowerCase().includes('already exists');

        if (isUserAlreadyExists) {
          // User already exists in Omnilock. Try to verify credentials by logging in.
          this.logger.warn(
            'CreateMobileKeyUseCase',
            `Omnilock user '${ownerOmnilockUsername}' already exists. Attempting to verify credentials.`,
          );

          try {
            // Try to login with the generated credentials to verify they work
            const signinResponse = await this.omnilockLoginUseCase.execute({
              username: ownerOmnilockUsername,
              password: ownerOmnilockPassword,
            });

            if (
              signinResponse?.data?.access_token &&
              signinResponse?.data?.errcode === undefined
            ) {
              // Login successful - credentials are valid, user exists
              this.logger.debug(
                'CreateMobileKeyUseCase',
                `Successfully verified existing Omnilock user '${ownerOmnilockUsername}' credentials.`,
              );
              // Continue with the flow - treat as if user was created successfully
            } else {
              // Login failed - user exists but password doesn't match
              this.logger.error(
                'CreateMobileKeyUseCase',
                `Omnilock user '${ownerOmnilockUsername}' exists but password verification failed. Response: ${JSON.stringify(signinResponse?.data || signinResponse)}`,
              );
              throw new UnprocessableEntityException(
                `Omnilock user '${ownerOmnilockUsername}' already exists with a different password. Cannot proceed with mobile key creation.`,
              );
            }
          } catch (loginError) {
            // Login verification failed - user exists but credentials don't match
            const loginErrorMessage =
              loginError?.response?.message ||
              loginError?.message ||
              loginError?.error?.message ||
              '';
            const isInvalidAccount =
              loginErrorMessage.toLowerCase().includes('invalid account') ||
              loginErrorMessage
                .toLowerCase()
                .includes('username or password error') ||
              loginError?.response?.status === 401;

            if (isInvalidAccount) {
              // User exists in Omnilock but with different credentials
              // This is a data inconsistency - the user was created in Omnilock
              // but we don't have the correct credentials stored
              this.logger.error(
                'CreateMobileKeyUseCase',
                `Omnilock user '${ownerOmnilockUsername}' exists but the generated password doesn't match the existing account. This indicates a data inconsistency.`,
                loginError,
              );
              throw new UnprocessableEntityException(
                `Omnilock user '${ownerOmnilockUsername}' already exists in Omnilock but with different credentials. The user account needs to be reset in Omnilock or the correct credentials need to be restored. Please contact support or reset the Omnilock user account.`,
              );
            } else {
              // Other login error
              this.logger.error(
                'CreateMobileKeyUseCase',
                `Failed to verify credentials for existing Omnilock user '${ownerOmnilockUsername}'.`,
                loginError,
              );
              throw new UnprocessableEntityException(
                `Omnilock user '${ownerOmnilockUsername}' already exists but credentials verification failed. Error: ${loginErrorMessage || 'Unknown error'}`,
              );
            }
          }
        } else {
          // Different error - log and throw
          this.logger.error(
            'CreateMobileKeyUseCase',
            'Error registering Omnilock user',
            error,
          );
          throw new UnprocessableEntityException(
            `Failed to register Omnilock user. Error: ${errorMessage || 'Unknown error'}`,
          );
        }
      }

      // Save the Omnilock credentials in the owner user.
      try {
        await this.updateUserUseCase.execute({
          id: ownerUser.id,
          omnilockUsername: ownerOmnilockUsername,
          omnilockPassword: ownerOmnilockPassword,
        });
      } catch (error) {
        this.logger.error(
          'CreateMobileKeyUseCase',
          'Error updating user with Omnilock credentials',
          error,
        );
        throw new UnprocessableEntityException(
          'Failed to persist Omnilock credentials in user.',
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
        // clientId and token are not needed because the omnilock-http-client.use-case will use the master credentials.
        ID: parseInt(externalId),
        user: ownerOmnilockUsername,
        //keyName: keySendResult.keyName,// Key id. - tenant-key-id
        startDate: method.validFrom?.getTime?.() ?? null,
        endDate: method.validTo?.getTime?.() ?? null,
        //details: method.keyResult,
        remote: true,
        //reference: key.id.toString(),// Key id. - tenant-key-id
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
      `Key send result: ${JSON.stringify(keySendResult)}`,
    );

    // SIGN IN AS THE OWNER USER TO FETCH THEIR ACCESS TOKEN

    let signin: any;
    try {
      // Sign in as the owner user to fetch their access token.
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

    let keyDetails: any = null;

    try {
      const keyDetailsResponse = await this.omnilockGetKeyUseCase.execute({
        token: receiverAccessToken,
        ID: parseInt(externalId, 10),
      });
      keyDetails = keyDetailsResponse?.data;

      // NOTA: Aqui se obtiene el lockData y keyId. El lockData obtenido es el original para el usuario no admin, este no rompe privacidad. ADMIN: "userType":"110301", USER: "userType":"110302".

      this.logger.debug(
        'CreateMobileKeyUseCase',
        `Key details response: ${JSON.stringify(keyDetails)}`,
      );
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
      data: keyDetails,
    };
  }
}

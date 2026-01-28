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
import {
  EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM,
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ExtensionSettings } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { GetExtensionSettingsUseCase } from 'src/modules/core/extension-settings/use-cases/get-extension-settings/get-extension-settings.use-case';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';
import { PutOmnilockKeySendUseCase } from 'src/modules/integrations/omnilock/key/commands/put-omnilock-key-send/put-omnilock-key-send.use-case';
import { GetOmnilockKeyListUseCase } from 'src/modules/integrations/omnilock/key/queries/get-omnilock-key-list/get-omnilock-key-list.use-case';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { GetOmnilockSigninTokenUseCase } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.use-case';
import { PostOmnilockUserRegisterUseCase } from 'src/modules/integrations/omnilock/user/commands/post-omnilock-user-register/post-omnilock-user-register.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { Method } from '../../../../methods/entities/method.entity';
import { CreateMobileKeyDto } from './create-mobile-key.dto';

/*
  Mobile Key creation flow (step-by-step):
  1) Read tenant context and validate the Mobile Key extension flag.
      2) Load the method to validate it exists.
      3) Resolve the receiver user and ensure Omnilock credentials exist.
      4) Load the target lock slot and validate lock externalId.
      5) Validate Omnilock service URL and retrieve master credentials.
      6) Sign in as the receiver user and obtain receiver access token.
      7) Obtain master tenant token to send keys.
      8) Send the mobile key for the lock externalId.
      9) Fetch receiver key list for confirmation/response.
*/

@Injectable({ scope: Scope.REQUEST })
export class CreateMobileKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getExtensionSettingsUseCase: GetExtensionSettingsUseCase,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly postOmnilockUserRegisterUseCase: PostOmnilockUserRegisterUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly putOmnilockKeySendUseCase: PutOmnilockKeySendUseCase,
    private readonly getOmnilockKeyListUseCase: GetOmnilockKeyListUseCase,
    private readonly getOmnilockSigninTokenUseCase: GetOmnilockSigninTokenUseCase,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(createMobileKeyDto: CreateMobileKeyDto): Promise<any> {
    const { methodId, lockSlotId, userId } = createMobileKeyDto;

    const tenant = this.request.tenant;

    // Tenant context is required to resolve extension settings and Omnilock URLs.
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    // Validate if the tenant has the Mobile Key extension enabled.
    let extensionSettings: ExtensionSettings = null;

    try {
      // Ensure the tenant has the Mobile Key (EKey) extension enabled.
      const responseExtensionSettings =
        await this.getExtensionSettingsUseCase.execute({
          id: tenant.id,
          fields: [
            EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM.HAS_EKEY_METHOD_EXTENSION,
          ],
        });
      extensionSettings = responseExtensionSettings?.data;
    } catch (error) {
      this.logger.error('Extension settings has no Mobile Key method', error);
      throw new UnprocessableEntityException(
        'Extension settings not found for tenant.',
      );
    }

    if (!extensionSettings?.hasEkeyMethodExtension) {
      throw new BadRequestException('Mobile key extension is not enabled.');
    }

    if (!methodId || !lockSlotId || !userId) {
      throw new BadRequestException(
        'methodId, lockSlotId and userId are required.',
      );
    }

    // VALIDATE METHOD

    let method: Method;
    try {
      // Load the method to validate it exists.
      const methodResponse = await this.getMethodUseCase.execute({
        id: methodId,
      });
      method = methodResponse?.data;
    } catch (error) {
      this.logger.error('Error getting method', error);
      throw new UnprocessableEntityException('Failed to retrieve method.');
    }

    if (!method) {
      throw new NotFoundException('Method not found.');
    }

    // VALIDATE OWNER USER

    let ownerUser: User;
    try {
      // Load the receiver user (permission owner) with sensitive fields.
      const ownerUserResponse = await this.getUserUseCase.execute({
        id: userId,
        includeSensitiveFields: true,
      });
      ownerUser = ownerUserResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreateMobileKeyUseCase: error getting owner user',
        error?.message,
        error?.stack,
      );
      throw new NotFoundException('Owner user not found.');
    }

    let receiverOmnilockUsername: string;
    let receiverOmnilockPassword: string;

    // VALIDATE OWNER USER OMINLOCK CREDENTIALS

    if (ownerUser?.omnilockUsername && ownerUser?.omnilockPassword) {
      // Reuse existing Omnilock credentials if present.
      receiverOmnilockUsername = ownerUser.omnilockUsername;
      receiverOmnilockPassword = ownerUser.omnilockPassword;
    } else {
      // Create Omnilock credentials for the owner user.
      // Password is generated randomly (6 digits only).
      const generateOmnilockPassword = (): string =>
        Math.floor(Math.random() * 900000 + 100000).toString();

      receiverOmnilockUsername = `${tenant.subdomain}-user-${ownerUser.id}`;
      receiverOmnilockPassword = generateOmnilockPassword();

      // Register the Omnilock user for the owner user.
      try {
        await this.postOmnilockUserRegisterUseCase.execute({
          username: receiverOmnilockUsername,
          password: receiverOmnilockPassword,
        });
      } catch (error) {
        this.logger.error(
          'CreateMobileKeyUseCase: error registering Omnilock user',
          error?.message,
          error?.stack,
        );
        throw new UnprocessableEntityException(
          'Failed to register Omnilock user.',
        );
      }

      // Save the Omnilock credentials in the owner user.
      try {
        await this.updateUserUseCase.execute({
          id: ownerUser.id,
          omnilockUsername: receiverOmnilockUsername,
          omnilockPassword: receiverOmnilockPassword,
        });
      } catch (error) {
        this.logger.error(
          'CreateMobileKeyUseCase: error updating user with Omnilock credentials',
          error?.message,
          error?.stack,
        );
        throw new UnprocessableEntityException(
          'Failed to persist Omnilock credentials in user.',
        );
      }
    }

    // VALIDATE LOCK SLOT

    let lockSlot: LockSlot = null;

    try {
      // Resolve the target lock slot and include its lock relation.
      const lockSlotResponse = await this.getLockSlotUseCase.execute({
        id: lockSlotId,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlot = lockSlotResponse.data;
    } catch (error) {
      this.logger.error(
        'CreateMobileKeyUseCase: error getting lockSlot',
        error?.message,
        error?.stack,
      );
      throw new UnprocessableEntityException('Failed to get lockSlot.');
    }

    if (!lockSlot?.lock?.externalId) {
      throw new UnprocessableEntityException(
        'Lock externalId not found. A lock is required to create a mobile key.',
      );
    }

    // VALIDATE OMINLOCK CREDENTIALS

    try {
      // Omnilock base URL comes from tenant configuration.
      const tenantOmnilockServiceUrl = tenant.omnilockServiceUrl;

      if (!tenantOmnilockServiceUrl) {
        throw new BadRequestException(
          'Omnilock service URL not found in tenant.',
        );
      }

      // Master credentials are used to sign/send keys.
      let masterOmnilockCredentials: any;
      try {
        masterOmnilockCredentials =
          await this.getOmnilockCredentialsUseCase.execute({
            doLogin: false,
          });

        if (
          !masterOmnilockCredentials?.clientId ||
          !masterOmnilockCredentials?.clientSecret
        ) {
          throw new BadRequestException(
            'Failed to retrieve Omnilock credentials (clientId/clientSecret).',
          );
        }
      } catch (error) {
        this.logger.error(
          'CreateMobileKeyUseCase: error getting Omnilock credentials',
          error?.message,
          error?.stack,
        );
        throw new BadRequestException(
          `Error getting Omnilock credentials: ${error?.message || 'Unknown error'}`,
        );
      }

      let signin: any;
      try {
        // Sign in as the receiver user to fetch their access token.
        const signinResponse = await this.getOmnilockSigninTokenUseCase.execute(
          {
            omnilockServiceUrl: tenantOmnilockServiceUrl,
            clientId: masterOmnilockCredentials.clientId,
            clientSecret: masterOmnilockCredentials.clientSecret,
            username: receiverOmnilockUsername,
            password: receiverOmnilockPassword,
          },
        );
        signin = signinResponse.data;
      } catch (error) {
        this.logger.error(
          'CreateMobileKeyUseCase: error logging in to Omnilock',
          error?.message,
          error?.stack,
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

      let masterTenantToken: string;
      try {
        // Master tenant token is required to send keys.
        const masterCredentials =
          await this.getOmnilockCredentialsUseCase.execute({
            doLogin: true,
          });

        if (!masterCredentials?.access_token) {
          throw new BadRequestException(
            'Failed to retrieve master tenant access token for key send.',
          );
        }

        masterTenantToken = masterCredentials.access_token;
      } catch (error) {
        this.logger.error(
          'CreateMobileKeyUseCase: error getting master tenant token for key send',
          error?.message,
          error?.stack,
        );
        throw new BadRequestException(
          `Error getting master tenant token to send mobile key: ${error?.message || 'Unknown error'}`,
        );
      }

      const externalId = lockSlot.lock.externalId;
      let keySendResult: any = null;

      try {
        keySendResult = await this.putOmnilockKeySendUseCase.execute({
          clientId: masterOmnilockCredentials.clientId,
          token: masterTenantToken,
          ID: parseInt(externalId),
          user: receiverOmnilockUsername,
        });
      } catch (error) {
        const errorMessage = error?.message || 'Unknown error';
        this.logger.error(
          'CreateMobileKeyUseCase: error sending mobile key to Omnilock',
          `Failed to send mobile key for lockId ${externalId}: ${errorMessage}`,
          error?.stack,
        );
        throw new UnprocessableEntityException(
          `Failed to send mobile key for lockId ${externalId}.`,
        );
      }

      let receiverKeyList: any = null;

      try {
        // Fetch the receiver's key list for confirmation/response.
        const keyListResponse = await this.getOmnilockKeyListUseCase.execute({
          clientId: masterOmnilockCredentials.clientId,
          token: receiverAccessToken,
        });
        receiverKeyList = keyListResponse?.data;

        this.logger.debug(
          'CreateMobileKeyUseCase: key list response',
          JSON.stringify(receiverKeyList),
        );
      } catch (error) {
        this.logger.error('Key List has no data', error);
        throw new UnprocessableEntityException(
          'Key List not found for tenant.',
        );
      }

      return {
        data: keySendResult,
      };
    } catch (error) {
      this.logger.error(
        'CreateMobileKeyUseCase: error creating mobile key',
        error?.message,
        error?.stack,
      );
      throw new UnprocessableEntityException('Failed to create mobile key.');
    }
  }
}

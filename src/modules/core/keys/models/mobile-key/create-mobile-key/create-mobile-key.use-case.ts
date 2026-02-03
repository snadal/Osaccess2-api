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
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/entity-enum.constant';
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
        await this.postOmnilockUserRegisterUseCase.execute({
          username: ownerOmnilockUsername,
          password: ownerOmnilockPassword,
        });
      } catch (error) {
        this.logger.error(
          'CreateMobileKeyUseCase',
          'Error registering Omnilock user',
          error,
        );
        throw new UnprocessableEntityException(
          'Failed to register Omnilock user.',
        );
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
        const omnilockCredentialsResponse =
          await this.getOmnilockCredentialsUseCase.execute({
            doLogin: true,
          });

        masterOmnilockCredentials = omnilockCredentialsResponse.data;
      } catch (error) {
        this.logger.error(
          'CreateMobileKeyUseCase',
          'Error getting Omnilock credentials',
          error,
        );
      }

      if (
        !masterOmnilockCredentials?.clientId ||
        !masterOmnilockCredentials?.clientSecret ||
        !masterOmnilockCredentials?.access_token
      ) {
        throw new BadRequestException(
          'Failed to retrieve master Omnilock credentials for key send.',
        );
      }

      // SEND THE MOBILE KEY FOR THE LOCK EXTERNAL ID

      const externalId = lockSlot.lock.externalId;
      let keySendResult: any = null;

      try {
        const keySendResponse = await this.putOmnilockKeySendUseCase.execute({
          clientId: masterOmnilockCredentials.clientId,
          token: masterOmnilockCredentials.access_token,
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

      // FETCH THE RECEIVER'S KEY LIST FOR CONFIRMATION/RESPONSE - OPTIONAL

      // SIGN IN AS THE OWNER USER TO FETCH THEIR ACCESS TOKEN

      let signin: any;
      try {
        // Sign in as the owner user to fetch their access token.
        const signinResponse = await this.getOmnilockSigninTokenUseCase.execute(
          {
            omnilockServiceUrl: tenantOmnilockServiceUrl,
            clientId: masterOmnilockCredentials.clientId,
            clientSecret: masterOmnilockCredentials.clientSecret,
            username: ownerOmnilockUsername,
            password: ownerOmnilockPassword,
          },
        );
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

      let receiverKeyList: any = null;

      try {
        // Fetch the receiver's key list for confirmation/response.
        const keyListResponse = await this.getOmnilockKeyListUseCase.execute({
          clientId: masterOmnilockCredentials.clientId,
          token: receiverAccessToken,
        });
        receiverKeyList = keyListResponse?.data;

        this.logger.debug(
          'CreateMobileKeyUseCase',
          `Key list response: ${JSON.stringify(receiverKeyList)}`,
        );
      } catch (error) {
        this.logger.error(
          'CreateMobileKeyUseCase',
          'Error getting key list',
          error,
        );
        throw new UnprocessableEntityException(
          'Key list not found for tenant.',
        );
      }

      return {
        data: keySendResult,
      };
    } catch (error) {
      this.logger.error(
        'CreateMobileKeyUseCase',
        'Error creating mobile key',
        error,
      );
      throw new UnprocessableEntityException(
        `Failed to create mobile key. Error: ${error?.message || 'Unknown error'}`,
      );
    }
  }
}

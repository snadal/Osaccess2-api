import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import {
  EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM,
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_INCLUDE_ENUM,
  PERMISSION_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ExtensionSettings } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { GetExtensionSettingsUseCase } from 'src/modules/core/extension-settings/use-cases/get-extension-settings/get-extension-settings.use-case';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { ListLockSlotsUseCase } from 'src/modules/core/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { CreateEKeyDto } from './create-ekey.dto';
import { Method } from '../../../entities/method.entity';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { PostOmnilockUserRegisterUseCase } from 'src/modules/integrations/omnilock/user/commands/post-omnilock-user-register/post-omnilock-user-register.use-case';
import { PutOmnilockKeySendUseCase } from 'src/modules/integrations/omnilock/key/commands/put-omnilock-key-send/put-omnilock-key-send.use-case';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';
import { GetOmnilockSigninTokenUseCase } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.use-case';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { GetOmnilockKeyListUseCase } from 'src/modules/integrations/omnilock/key/queries/get-omnilock-key-list/get-omnilock-key-list.use-case';
import { UpdateKeyUseCase } from 'src/modules/core/keys/use-cases/update-key/update-key.use-case';

@Injectable({ scope: Scope.REQUEST })
export class CreateEkeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getExtensionSettingsUseCase: GetExtensionSettingsUseCase,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly postOmnilockUserRegisterUseCase: PostOmnilockUserRegisterUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly putOmnilockKeySendUseCase: PutOmnilockKeySendUseCase,
    private readonly getOmnilockKeyListUseCase: GetOmnilockKeyListUseCase,
    private readonly getOmnilockSigninTokenUseCase: GetOmnilockSigninTokenUseCase,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly logger: ConsoleLoggerService,
  ) { }

  async execute(createEKeyDto: CreateEKeyDto): Promise<any> {
    const { methodId } = createEKeyDto;

    // Get tenant from request
    const tenant = this.request.tenant;

    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    // Validate that tenant has EKEY extension
    let extensionSettings: ExtensionSettings = null;

    try {
      const responseExtensionSettings = await this.getExtensionSettingsUseCase.execute({
        id: tenant.id,
        fields: [
          EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM.HAS_EKEY_METHOD_EXTENSION,
        ],
      });

      extensionSettings = responseExtensionSettings?.data;

    } catch (error) {
      this.logger.error('Extension settings  has note Ekey method ', error);
      throw new UnprocessableEntityException(
        'Extension settings not found for tenant..',
      );
    }

    // Validate method ID
    if (!methodId) {
      throw new BadRequestException('methodId is required.');
    }
    console.log("-------------------------  Metodo " + methodId + "-------------------------")
    let method: Method;
    try {
      const methodResponse = await this.getMethodUseCase.execute({
        id: methodId,
        includeRelations: [METHOD_ENTITY_INCLUDE_ENUM.PERMISSION],
      });
      method = methodResponse?.data;
    } catch (error) {
      this.logger.error('Error getting method', error);
      throw new UnprocessableEntityException('Failed to retrieve method.');
    }

    // Validate permission
    let masterPermission = method?.permission;

    if (!masterPermission?.id) {
      throw new NotFoundException('Permission not found.');
    }

    // Get permission with spaces and subSpaces included to obtain LockSlots
    try {
      const masterPermissionResponse = await this.getPermissionUseCase.execute({
        id: masterPermission.id,
        includeRelations: [
          PERMISSION_ENTITY_INCLUDE_ENUM.SPACES,
          PERMISSION_ENTITY_INCLUDE_ENUM.SUB_SPACES,
        ],
      });
      masterPermission = masterPermissionResponse?.data;
    } catch (error) {
      this.logger.error('Error getting permission with spaces and subSpaces', error);
      throw new UnprocessableEntityException('Failed to retrieve permission with infrastructure.');
    }

    // Get ownerId from permission
    const masterPermissionId = masterPermission?.ownerId;

    if (!masterPermissionId) {
      throw new NotFoundException('Permission ownerId not found.');
    }

    // Get master user (owner of permission) with sensitive fields
    let masterUser: User;
    try {
      const masterUserResponse = await this.getUserUseCase.execute({
        id: masterPermissionId,
        includeSensitiveFields: true,
      });
      masterUser = masterUserResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreateEkeyUseCase: error getting permission master user',
        error?.message,
        error?.stack,
      );
      throw new NotFoundException('Permission master user not found.');
    }

    // Check if user has Omnilock credentials, reuse if exists, otherwise create new user
    let receiverOmnilockUsername: string;
    let receiverOmnilockPassword: string;

    if (masterUser?.omnilockUsername && masterUser?.omnilockPassword) {
      receiverOmnilockUsername = masterUser.omnilockUsername;
      receiverOmnilockPassword = masterUser.omnilockPassword;
    } else {
      // Generate credentials for Omnilock registration
      const generateOmnilockPassword = (): string =>
        Math.floor(Math.random() * 900000 + 100000).toString();

      receiverOmnilockUsername = `user-${masterUser.id}`;
      receiverOmnilockPassword = generateOmnilockPassword();

      // Register user in Omnilock
      try {
        await this.postOmnilockUserRegisterUseCase.execute({
          username: receiverOmnilockUsername,
          password: receiverOmnilockPassword,
        });
      } catch (error) {
        this.logger.error(
          'CreateEkeyUseCase: error registering Omnilock user',
          error?.message,
          error?.stack,
        );
        throw new UnprocessableEntityException('Failed to register Omnilock user.');
      }

      // Persist credentials in database
      try {
        await this.updateUserUseCase.execute({
          id: masterUser.id,
          omnilockUsername: receiverOmnilockUsername,
          omnilockPassword: receiverOmnilockPassword,
        });
      } catch (error) {
        this.logger.error(
          'CreateEkeyUseCase: error updating user with Omnilock credentials',
          error?.message,
          error?.stack,
        );
        throw new UnprocessableEntityException(
          'Failed to persist Omnilock credentials in user.',
        );
      }
    }
    console.log("-------------------------------------------- 2 -------------------------------------------------------")

    // Get LockSlots and their Locks to extract external IDs (Omnilock lockIds)

    let lockSlots: LockSlot[] = [];

    try {
      const lockSlotResponse = await this.listLockSlotsUseCase.execute({
        spaceIds: masterPermission.spaces?.map(space => space.id) || [],
        subSpaceIds: masterPermission.subSpaces?.map(subSpace => subSpace.id) || [],
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlots = lockSlotResponse.data;

      // Filter only LockSlots that have an associated Lock
      const lockSlotsWithLock = lockSlots.filter(lockSlot => lockSlot.lock !== null);

      // Extract externalIds from Locks (these are Omnilock lockIds)
      let externalIds: string[] = null;
      try {
        externalIds = lockSlotsWithLock
          .map(lockSlot => lockSlot.lock?.externalId)
          .filter((externalId): externalId is string => externalId !== null && externalId !== undefined);
      } catch (error) {
        this.logger.error('CreateEkeyUseCase: error getting externalIds', error?.message, error?.stack);
        throw new UnprocessableEntityException('Failed to get externalIds.');
      }

      // Validate that LockSlots have Lock | EXTERNAL ID
      if (lockSlotsWithLock.length === 0 || externalIds.length === 0) {
        throw new UnprocessableEntityException('No locks found for the permission. At least one lock is required to create an eKey.');
      }
      console.log("--------------------------------------------2 -------------------------------------------------------")


      // Send eKey to user using master tenant token
      const tenantOmnilockServiceUrl = tenant.omnilockServiceUrl;

      if (!tenantOmnilockServiceUrl) {
        throw new BadRequestException(
          'Omnilock service URL not found in tenant.',
        );
      }

      // Get Omnilock credentials from master tenant
      let masterOmnilockCredentials: any;
      try {
        masterOmnilockCredentials = await this.getOmnilockCredentialsUseCase.execute({
          doLogin: false, // Only get clientId and clientSecret, not the token
        });

        if (!masterOmnilockCredentials?.clientId || !masterOmnilockCredentials?.clientSecret) {
          throw new BadRequestException(
            'Failed to retrieve Omnilock credentials (clientId/clientSecret).',
          );
        }
      } catch (error) {
        this.logger.error(
          'CreateEkeyUseCase: error getting Omnilock credentials',
          error?.message,
          error?.stack,
        );
        throw new BadRequestException(
          `Error getting Omnilock credentials: ${error?.message || 'Unknown error'}`,
        );
      }

      // Login receiver (user who will receive the ekey)
      let signin: any;
      try {
        const signinResponse = await this.getOmnilockSigninTokenUseCase.execute({
          omnilockServiceUrl: tenantOmnilockServiceUrl,
          clientId: masterOmnilockCredentials.clientId,
          clientSecret: masterOmnilockCredentials.clientSecret,
          username: receiverOmnilockUsername,
          password: receiverOmnilockPassword,
        });
        // Use case returns { data: response.data }, where response.data is the Omnilock object
        // containing { access_token: "...", errcode: ..., errmsg: "..." }
        signin = signinResponse.data;
      } catch (error) {
        this.logger.error(
          'CreateEkeyUseCase: error logging in to Omnilock',
          error?.message,
          error?.stack,
        );
        throw new BadRequestException(
          `Error authenticating in Omnilock: ${error?.message || 'Unknown error'}`,
        );
      }

      console.log("--------------------------------------------1 -------------------------------------------------------")

      // Validate response: signin is the direct Omnilock object
      // Structure: { access_token: "...", errcode: ..., errmsg: "..." }
      if (
        !signin?.access_token ||
        signin.errcode !== undefined
      ) {
        throw new BadRequestException(
          signin?.errmsg ||
          'Error getting Omnilock authentication token.',
        );
      }

      // Extract access token
      const receiverAccessToken = signin.access_token;

      // Get master tenant access_token to send ekey
      let masterTenantToken: string;
      try {
        const masterCredentials = await this.getOmnilockCredentialsUseCase.execute({
          doLogin: true, // Get master tenant access_token
        });

        if (!masterCredentials?.access_token) {
          throw new BadRequestException(
            'Failed to retrieve master tenant access token for key send.',
          );
        }

        masterTenantToken = masterCredentials.access_token;
      } catch (error) {
        this.logger.error(
          'CreateEkeyUseCase: error getting master tenant token for key send',
          error?.message,
          error?.stack,
        );
        throw new BadRequestException(
          `Error getting master tenant token to send ekey: ${error?.message || 'Unknown error'}`,
        );
      }

      // Send ekey using username and master tenant token
      // Iterate over all externalIds to send ekey to each lock
      const receiverEkeyResults: any[] = [];
      const receiverFailedKeys: { externalId: string; error: string }[] = [];

      for (const externalId of externalIds) {
        try {

          //1. Crear la key en la base de datos, || Create Key Use Case


          //2
          const userKeySend = await this.putOmnilockKeySendUseCase.execute({
            clientId: masterOmnilockCredentials.clientId,
            token: masterTenantToken, // master tenant token (access_token)
            ID: parseInt(externalId), // Lock ID in Omnilock
            user: receiverOmnilockUsername, // Omnilock username (receiver)
          });

          //3.Actualiza (update) la key con la resuesta que dio el send



          receiverEkeyResults.push({
            externalId,
            success: true,
            data: userKeySend,
          });
        } catch (error) {
          const errorMessage = error?.message || 'Unknown error';
          receiverFailedKeys.push({
            externalId,
            error: errorMessage,
          });

          this.logger.error(
            'CreateEkeyUseCase: error sending ekey to Omnilock',
            `Failed to send ekey for lockId ${externalId}: ${errorMessage}`,
            error?.stack,
          );
        }
      }

      // Validate that at least one ekey was sent successfully
      if (receiverEkeyResults.length === 0) {
        throw new UnprocessableEntityException(
          `Error sending ekeys to Omnilock. All operations failed. Errors: ${receiverFailedKeys.map(f => `${f.externalId}: ${f.error}`).join('; ')}`,
        );
      }

      // If some failed, log warning but continue
      if (receiverFailedKeys.length > 0) {
        this.logger.warn(
          'CreateEkeyUseCase',
          `${receiverFailedKeys.length} of ${externalIds.length} ekeys failed to send. ${receiverEkeyResults.length} sent successfully.`,
        );
      }

      let receiverKeyList: any = null

      try {
        const keyListResponse = await this.getOmnilockKeyListUseCase.execute({
          clientId: masterOmnilockCredentials,
          token: receiverAccessToken,
        });
        console.log(typeof (keyListResponse))

        console.log("-------------------------  Key List " + keyListResponse + "-------------------------")

        receiverKeyList = keyListResponse?.data;
        console.log("-------------------------  receivr Key List " + receiverKeyList + "-------------------------")

      } catch (error) {
        this.logger.error('key List has no data ', error);
        throw new UnprocessableEntityException(
          'Key List  not found for tenant..',
        );
      }
      ;




      // // Get key list using user token (userAccessToken)
      // // Note: According to documentation, user token is used, not master token
      // let userKeyList: any = null;
      // try {
      //   const keyListUrl = `${tenantOmnilockServiceUrl}/api/key/list?clientId=${masterOmnilockCredentials.clientId}&token=${receiverAccessToken}`;

      //   this.logger.info(
      //     'CreateEkeyUseCase: Fetching key list from Omnilock',
      //     `URL: ${keyListUrl.replace(/token=[^&]+/, 'token=***')}`,
      //   );

      //   const keyListResponse = await axios.get(keyListUrl, {
      //     headers: {
      //       'Content-Type': 'application/json',
      //       Accept: 'application/json',
      //     }
      //   });

      //   userKeyList = keyListResponse.data;

      //   this.logger.info(
      //     'CreateEkeyUseCase: Key list retrieved successfully',
      //     `Found ${userKeyList?.list?.length || 0} keys`,
      //   );
      // } catch (error) {
      //   this.logger.error(
      //     'CreateEkeyUseCase: error fetching key list from Omnilock',
      //     error?.message,
      //     error?.stack,
      //   );
      //   // Don't throw exception here, just log the error
      //   // eKey creation can continue even if listing fails
      // }




      return {
        receiverKeyList,
      };
    } catch (error) {
      this.logger.error('CreateEkeyUseCase: error creating eKey', error?.message, error?.stack);
      throw new UnprocessableEntityException('Failed to create eKey.');
    }
  }
}

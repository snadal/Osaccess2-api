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
import { ListLockSlotsUseCase } from 'src/modules/core/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { METHOD_ENTITY_INCLUDE_ENUM } from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { PERMISSION_ENTITY_INCLUDE_ENUM } from 'src/modules/core/permissions/entities/permission.entity';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';
import { PutOmnilockKeySendUseCase } from 'src/modules/integrations/omnilock/key/commands/put-omnilock-key-send/put-omnilock-key-send.use-case';
import { GetOmnilockKeyListUseCase } from 'src/modules/integrations/omnilock/key/queries/get-omnilock-key-list/get-omnilock-key-list.use-case';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { GetOmnilockSigninTokenUseCase } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.use-case';
import { PostOmnilockUserRegisterUseCase } from 'src/modules/integrations/omnilock/user/commands/post-omnilock-user-register/post-omnilock-user-register.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { Method } from '../../../entities/method.entity';
import { CreateEKeyDto } from './create-ekey.dto';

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
  ) {}

  async execute(createEKeyDto: CreateEKeyDto): Promise<any> {
    const { methodId } = createEKeyDto;

    const tenant = this.request.tenant;

    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    let extensionSettings: ExtensionSettings = null;

    try {
      const responseExtensionSettings =
        await this.getExtensionSettingsUseCase.execute({
          id: tenant.id,
          fields: [
            EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM.HAS_EKEY_METHOD_EXTENSION,
          ],
        });

      extensionSettings = responseExtensionSettings?.data;
    } catch (error) {
      this.logger.error('Extension settings has no Ekey method', error);
      throw new UnprocessableEntityException(
        'Extension settings not found for tenant.',
      );
    }

    if (!extensionSettings?.hasEkeyMethodExtension) {
      throw new BadRequestException('Ekey method extension is not enabled.');
    }

    // VALIDATE METHOD

    if (!methodId) {
      throw new BadRequestException('methodId is required.');
    }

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

    let masterPermission = method?.permission;

    if (!masterPermission?.id) {
      throw new NotFoundException('Permission not found.');
    }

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
      this.logger.error(
        'Error getting permission with spaces and subSpaces',
        error,
      );
      throw new UnprocessableEntityException(
        'Failed to retrieve permission with infrastructure.',
      );
    }

    const masterPermissionId = masterPermission?.ownerId;

    if (!masterPermissionId) {
      throw new NotFoundException('Permission ownerId not found.');
    }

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

    let receiverOmnilockUsername: string;
    let receiverOmnilockPassword: string;

    if (masterUser?.omnilockUsername && masterUser?.omnilockPassword) {
      receiverOmnilockUsername = masterUser.omnilockUsername;
      receiverOmnilockPassword = masterUser.omnilockPassword;
    } else {
      const generateOmnilockPassword = (): string =>
        Math.floor(Math.random() * 900000 + 100000).toString();

      receiverOmnilockUsername = `user-${masterUser.id}`;
      receiverOmnilockPassword = generateOmnilockPassword();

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
        throw new UnprocessableEntityException(
          'Failed to register Omnilock user.',
        );
      }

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

    let lockSlots: LockSlot[] = [];

    try {
      const lockSlotResponse = await this.listLockSlotsUseCase.execute({
        spaceIds: masterPermission.spaces?.map(space => space.id) || [],
        subSpaceIds:
          masterPermission.subSpaces?.map(subSpace => subSpace.id) || [],
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlots = lockSlotResponse.data;

      const lockSlotsWithLock = lockSlots.filter(
        lockSlot => lockSlot.lock !== null,
      );

      let externalIds: string[] = null;
      try {
        externalIds = lockSlotsWithLock
          .map(lockSlot => lockSlot.lock?.externalId)
          .filter(
            (externalId): externalId is string =>
              externalId !== null && externalId !== undefined,
          );
      } catch (error) {
        this.logger.error(
          'CreateEkeyUseCase: error getting externalIds',
          error?.message,
          error?.stack,
        );
        throw new UnprocessableEntityException('Failed to get externalIds.');
      }

      if (lockSlotsWithLock.length === 0 || externalIds.length === 0) {
        throw new UnprocessableEntityException(
          'No locks found for the permission. At least one lock is required to create an eKey.',
        );
      }

      const tenantOmnilockServiceUrl = tenant.omnilockServiceUrl;

      if (!tenantOmnilockServiceUrl) {
        throw new BadRequestException(
          'Omnilock service URL not found in tenant.',
        );
      }

      let masterOmnilockCredentials: any;
      try {
        const { data } = await this.getOmnilockCredentialsUseCase.execute({
          doLogin: false,
        });
        masterOmnilockCredentials = data;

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
          'CreateEkeyUseCase: error getting Omnilock credentials',
          error?.message,
          error?.stack,
        );
        throw new BadRequestException(
          `Error getting Omnilock credentials: ${error?.message || 'Unknown error'}`,
        );
      }

      let signin: any;
      try {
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
          'CreateEkeyUseCase: error logging in to Omnilock',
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
        const { data: masterCredentials } =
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
          'CreateEkeyUseCase: error getting master tenant token for key send',
          error?.message,
          error?.stack,
        );
        throw new BadRequestException(
          `Error getting master tenant token to send ekey: ${error?.message || 'Unknown error'}`,
        );
      }

      const receiverEkeyResults: any[] = [];
      const receiverFailedKeys: Array<{ externalId: string; error: string }> =
        [];

      for (const externalId of externalIds) {
        try {
          const userKeySend = await this.putOmnilockKeySendUseCase.execute({
            clientId: masterOmnilockCredentials.clientId,
            token: masterTenantToken,
            ID: parseInt(externalId),
            user: receiverOmnilockUsername,
          });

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

      if (receiverEkeyResults.length === 0) {
        throw new UnprocessableEntityException(
          `Error sending ekeys to Omnilock. All operations failed. Errors: ${receiverFailedKeys.map(f => `${f.externalId}: ${f.error}`).join('; ')}`,
        );
      }

      if (receiverFailedKeys.length > 0) {
        this.logger.warn(
          'CreateEkeyUseCase',
          `${receiverFailedKeys.length} of ${externalIds.length} ekeys failed to send. ${receiverEkeyResults.length} sent successfully.`,
        );
      }

      let receiverKeyList: any = null;

      try {
        const keyListResponse = await this.getOmnilockKeyListUseCase.execute({
          clientId: masterOmnilockCredentials.clientId,
          token: receiverAccessToken,
        });
        receiverKeyList = keyListResponse?.data;
      } catch (error) {
        this.logger.error('Key List has no data', error);
        throw new UnprocessableEntityException(
          'Key List not found for tenant.',
        );
      }

      return {
        receiverKeyList,
      };
    } catch (error) {
      this.logger.error(
        'CreateEkeyUseCase: error creating eKey',
        error?.message,
        error?.stack,
      );
      throw new UnprocessableEntityException('Failed to create eKey.');
    }
  }
}

import { Injectable, Scope } from '@nestjs/common';
import {
  ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { credentialPinKeysAreReady } from 'src/modules/core/access/access-credentials/shared/access-credential-pin-email.util';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { SendAccessCredentialPinEmailUseCase } from 'src/modules/core/access/access-credentials/use-cases/send-access-credential-pin-email/send-access-credential-pin-email.use-case';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { CreatePinCodeOfflineUseCase } from 'src/modules/core/access/access-keys/models/pin-code-offline/create-pin-code-offline/create-pin-code-offline.use-case';
import {
  buildOfflineFallbackAccessKeyFields,
  isPinOnlineOfflineFallbackKey,
} from 'src/modules/core/access/access-keys/shared/pin-online-offline-fallback.util';
import { ReconcilePinOnlineCredentialTypeService } from 'src/modules/core/access/access-keys/shared/reconcile-pin-online-credential-type.service';
import { ListAccessKeysUseCase } from 'src/modules/core/access/access-keys/use-cases/list-access-keys/list-access-keys.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class AccessKeyPinOnlinePostUpdateService {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly createPinCodeOfflineUseCase: CreatePinCodeOfflineUseCase,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly listAccessKeysUseCase: ListAccessKeysUseCase,
    private readonly sendAccessCredentialPinEmailUseCase: SendAccessCredentialPinEmailUseCase,
    private readonly reconcilePinOnlineCredentialTypeService: ReconcilePinOnlineCredentialTypeService,
  ) {}

  async handlePinOnlineKeyUpdate(accessKeyId: number): Promise<void> {
    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);

    let accessKey: AccessKey;
    try {
      accessKey = await keyRepository.findOne({
        where: { id: accessKeyId },
      });
    } catch (error) {
      this.logger.warn(
        'AccessKeyPinOnlinePostUpdateService',
        `Could not load access-key ${accessKeyId}: ${(error as Error).message}`,
      );
      return;
    }

    if (
      !accessKey ||
      (accessKey.type !== ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE &&
        !isPinOnlineOfflineFallbackKey(accessKey))
    ) {
      return;
    }

    const needsOfflineFallback =
      accessKey.type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE &&
      (!accessKey.value || accessKey.value === '') &&
      (accessKey.isFailed === true || !!accessKey.error);

    if (needsOfflineFallback) {
      await this.applyOfflineFallback(accessKey);
      accessKey = await keyRepository.findOne({ where: { id: accessKeyId } });
      if (!accessKey) {
        return;
      }
    }

    await this.reconcilePinOnlineCredentialTypeService.execute(
      accessKey.accessCredentialId,
    );
    await this.trySendCredentialPinEmail(accessKey.accessCredentialId);
  }

  private async applyOfflineFallback(accessKey: AccessKey): Promise<void> {
    try {
      const offlinePinCodeResponse =
        await this.createPinCodeOfflineUseCase.execute({
          accessCredentialId: accessKey.accessCredentialId,
          lockSlotId: accessKey.lockSlotId,
        });

      const keyRepository: Repository<AccessKey> =
        await this.repositoryService.getRepository(AccessKey);

      await RepositoryUtils.save({
        repository: keyRepository,
        entity: {
          ...accessKey,
          ...buildOfflineFallbackAccessKeyFields(
            accessKey,
            offlinePinCodeResponse.data.pinCode,
            accessKey.error || 'queue provisioning failed',
          ),
        },
        operation: 'updating',
        logger: this.logger,
      });

      this.logger.info(
        'AccessKeyPinOnlinePostUpdateService',
        `Offline PIN fallback applied for access-key ${accessKey.id}`,
      );
    } catch (error) {
      this.logger.error(
        'AccessKeyPinOnlinePostUpdateService',
        `Offline PIN fallback failed for access-key ${accessKey.id}: ${(error as Error).message}`,
        (error as Error).stack,
      );
    }
  }

  private async trySendCredentialPinEmail(
    accessCredentialId: number,
  ): Promise<void> {
    try {
      const credentialResponse = await this.getAccessCredentialUseCase.execute({
        id: accessCredentialId,
        includeRelations: [
          ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_POLICY,
          ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_KEYS,
          ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.SPACES,
        ],
      });
      const accessCredential = credentialResponse.data;
      const keysResponse = await this.listAccessKeysUseCase.execute({
        accessCredentialIds: [accessCredentialId],
        limit: -1,
      });
      const keys = keysResponse.data ?? accessCredential.keys ?? [];

      if (!credentialPinKeysAreReady(keys, accessCredential.type)) {
        return;
      }

      await this.sendAccessCredentialPinEmailUseCase.execute({
        accessCredential,
        accessPolicy: accessCredential.accessPolicy,
        keys,
      });
    } catch (error) {
      this.logger.error(
        'AccessKeyPinOnlinePostUpdateService',
        `Failed PIN email dispatch for access-credential ${accessCredentialId}: ${(error as Error).message}`,
        (error as Error).stack,
      );
    }
  }
}

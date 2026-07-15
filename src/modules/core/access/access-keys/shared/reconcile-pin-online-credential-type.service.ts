import { Injectable, Scope } from '@nestjs/common';
import {
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { ListAccessKeysUseCase } from '../use-cases/list-access-keys/list-access-keys.use-case';
import { resolvePinOnlineCredentialTypeAfterKeys } from './pin-online-offline-fallback.util';

/**
 * Updates AccessCredential.type after PIN online provisioning when every key
 * fell back to offline (promote to PIN_CODE_OFFLINE). Mixed keys leave the
 * credential as PIN_CODE_ONLINE.
 */
@Injectable({ scope: Scope.REQUEST })
export class ReconcilePinOnlineCredentialTypeService {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly listAccessKeysUseCase: ListAccessKeysUseCase,
  ) {}

  async execute(accessCredentialId: number): Promise<void> {
    try {
      const credentialResponse = await this.getAccessCredentialUseCase.execute({
        id: accessCredentialId,
      });
      const accessCredential = credentialResponse.data;
      if (
        !accessCredential ||
        accessCredential.type !==
          ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE
      ) {
        return;
      }

      const keysResponse = await this.listAccessKeysUseCase.execute({
        accessCredentialIds: [accessCredentialId],
        limit: -1,
      });
      const keys = keysResponse.data ?? [];
      const resolvedType = resolvePinOnlineCredentialTypeAfterKeys(
        accessCredential.type,
        keys,
      );

      if (resolvedType === accessCredential.type) {
        return;
      }

      const credentialRepository: Repository<AccessCredential> =
        await this.repositoryService.getRepository(AccessCredential);

      await RepositoryUtils.save({
        repository: credentialRepository,
        entity: {
          ...accessCredential,
          type: resolvedType,
        },
        operation: 'updating',
        logger: this.logger,
      });
    } catch (error) {
      this.logger.warn(
        'ReconcilePinOnlineCredentialTypeService',
        `Could not reconcile PIN credential type for access-credential ${accessCredentialId}: ${(error as Error).message}`,
      );
    }
  }
}

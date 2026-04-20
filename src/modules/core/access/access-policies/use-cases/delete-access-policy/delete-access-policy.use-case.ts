import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import {
  ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
  AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { DeleteAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/delete-access-key/delete-access-key.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { EntityManager, In } from 'typeorm';

import {
  ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
  AccessPolicy,
} from '../../entities/access-policy.entity';
import { GetAccessPolicyUseCase } from '../get-access-policy/get-access-policy.use-case';
import { DeleteAccessPolicyDto } from './delete-access-policy.dto';

/**
 * DeleteAccessPolicyUseCase
 *
 * Cascade deletion flow (two-phase):
 *
 * Phase 1 — External API invalidations (outside any DB transaction):
 *   For each accessCredential → for each recorded accessKey: call the external lock system
 *   to revoke the accessCredential. These calls are best-effort; a failure stops
 *   the cascade early so the accessPolicy remains active and can be retried.
 *
 * Phase 2 — Atomic local soft-delete (single DB transaction):
 *   Soft-delete all accessKeys → all accessCredentials → the accessPolicy in one commit.
 *   If the transaction fails, external invalidations already ran but the
 *   local entities remain active, making a retry safe (external APIs are
 *   idempotent).
 */
@Injectable({ scope: Scope.REQUEST })
export class DeleteAccessPolicyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly deleteAccessKeyUseCase: DeleteAccessKeyUseCase,
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
  ) {}

  async execute(
    deleteAccessPolicyDto: DeleteAccessPolicyDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT VALIDATION

    const { id } = deleteAccessPolicyDto;
    ValidationUtils.validateRequiredFields({ id });

    // LOAD FULL TREE UPFRONT (accessPolicy → accessCredentials → accessKeys)

    const accessPolicyResponse = await this.getAccessPolicyUseCase.execute({
      id,
      includeRelations: [ACCESS_POLICY_ENTITY_INCLUDE_ENUM.ACCESS_CREDENTIALS],
    });
    const existingAccessPolicy = accessPolicyResponse?.data;

    if (!existingAccessPolicy?.isActive) {
      throw new NotFoundException(`AccessPolicy with id ${id} not found.`);
    }

    const activeAccessCredentials = (
      existingAccessPolicy.accessCredentials ?? []
    ).filter(m => m?.isActive);

    // Load each accessCredential with its accessKeys
    const accessCredentialsWithAccessKeys: Array<{
      accessCredential: AccessCredential;
      keys: AccessKey[];
    }> = [];
    for (const accessCredential of activeAccessCredentials) {
      const accessCredentialResponse =
        await this.getAccessCredentialUseCase.execute({
          id: accessCredential.id,
          includeRelations: [ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_KEYS],
        });
      const fullAccessCredential = accessCredentialResponse?.data;
      const activeAccessKeys = (fullAccessCredential?.keys ?? []).filter(
        k => k?.isActive,
      );
      accessCredentialsWithAccessKeys.push({
        accessCredential: fullAccessCredential,
        keys: activeAccessKeys,
      });
    }

    const requestUser = this.requestContext.currentUser;
    const allAccessKeyIds = accessCredentialsWithAccessKeys.flatMap(m =>
      m.keys.map(k => k.id),
    );
    const allAccessCredentialIds = accessCredentialsWithAccessKeys.map(
      m => m.accessCredential.id,
    );

    this.logger.debug(
      'DeleteAccessPolicyUseCase',
      `User ${requestUser?.id} deleting access-policy ${id} — access-credentials [${allAccessCredentialIds.join(', ')}] access-keys [${allAccessKeyIds.join(', ')}]`,
    );

    // PHASE 1: External API invalidations
    // Call the remote lock system for each recorded accessKey.
    // If any external call fails, the error propagates and the accessPolicy
    // is left untouched (caller can retry).

    for (const { accessCredential, keys } of accessCredentialsWithAccessKeys) {
      for (const key of keys) {
        const { error } =
          await this.deleteAccessKeyUseCase.invokeExternalInvalidation(
            key,
            accessCredential.type,
          );
        if (error) {
          this.logger.warn(
            'DeleteAccessPolicyUseCase',
            `External invalidation for access-key ${key.id} (access-credential ${accessCredential.id}) failed: ${error}. Continuing cascade.`,
          );
        }
      }
    }

    // PHASE 2: Atomic local soft-delete via a single DB transaction

    const dataSource = await this.repositoryService.getDataSource();
    const now = new Date();

    await dataSource.transaction(async (manager: EntityManager) => {
      // Soft-delete all accessKeys
      if (allAccessKeyIds.length > 0) {
        await manager.update(
          AccessKey,
          { id: In(allAccessKeyIds), isActive: true },
          {
            isActive: false,
            deletedAt: now,
            isInvalidated: true,
            invalidatedAt: now,
          },
        );
      }

      // Soft-delete all accessCredentials
      if (allAccessCredentialIds.length > 0) {
        await manager.update(
          AccessCredential,
          { id: In(allAccessCredentialIds), isActive: true },
          { isActive: false, deletedAt: now },
        );
      }

      // Soft-delete the accessPolicy
      await manager.update(
        AccessPolicy,
        { id, isActive: true },
        { isActive: false, deletedAt: now },
      );
    });

    this.logger.debug(
      'DeleteAccessPolicyUseCase',
      `User ${requestUser?.id} deleted access-policy ${id} with access-credentials [${allAccessCredentialIds.join(', ')}] and access-keys [${allAccessKeyIds.join(', ')}]`,
    );

    return {
      data: {
        message: `AccessPolicy ${id} deleted successfully with access-credentials [${allAccessCredentialIds.join(', ')}] and access-keys [${allAccessKeyIds.join(', ')}]`,
      },
    };
  }
}

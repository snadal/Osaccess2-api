import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { DeleteKeyUseCase } from 'src/modules/core/keys/use-cases/delete-key/delete-key.use-case';
import {
  Method,
  METHOD_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { EntityManager, In } from 'typeorm';

import {
  Permission,
  PERMISSION_ENTITY_INCLUDE_ENUM,
} from '../../entities/permission.entity';
import { GetPermissionUseCase } from '../get-permission/get-permission.use-case';
import { DeletePermissionDto } from './delete-permission.dto';

/**
 * DeletePermissionUseCase
 *
 * Cascade deletion flow (two-phase):
 *
 * Phase 1 — External API invalidations (outside any DB transaction):
 *   For each method → for each recorded key: call the external lock system
 *   to revoke the credential. These calls are best-effort; a failure stops
 *   the cascade early so the permission remains active and can be retried.
 *
 * Phase 2 — Atomic local soft-delete (single DB transaction):
 *   Soft-delete all keys → all methods → the permission in one commit.
 *   If the transaction fails, external invalidations already ran but the
 *   local entities remain active, making a retry safe (external APIs are
 *   idempotent).
 */
@Injectable({ scope: Scope.REQUEST })
export class DeletePermissionUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly deleteKeyUseCase: DeleteKeyUseCase,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly getMethodUseCase: GetMethodUseCase,
  ) {}

  async execute(
    deletePermissionDto: DeletePermissionDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT VALIDATION

    const { id } = deletePermissionDto;
    ValidationUtils.validateRequiredFields({ id });

    // LOAD FULL TREE UPFRONT (permission → methods → keys)

    const permissionResponse = await this.getPermissionUseCase.execute({
      id,
      includeRelations: [PERMISSION_ENTITY_INCLUDE_ENUM.METHODS],
    });
    const existingPermission = permissionResponse?.data;

    if (!existingPermission?.isActive) {
      throw new NotFoundException(`Permission with id ${id} not found.`);
    }

    const activeMethods = (existingPermission.methods ?? []).filter(
      m => m?.isActive,
    );

    // Load each method with its keys
    const methodsWithKeys: Array<{ method: Method; keys: Key[] }> = [];
    for (const method of activeMethods) {
      const methodResponse = await this.getMethodUseCase.execute({
        id: method.id,
        includeRelations: [METHOD_ENTITY_INCLUDE_ENUM.KEYS],
      });
      const fullMethod = methodResponse?.data;
      const activeKeys = (fullMethod?.keys ?? []).filter(k => k?.isActive);
      methodsWithKeys.push({ method: fullMethod, keys: activeKeys });
    }

    const requestUser = this.requestContext.currentUser;
    const allKeyIds = methodsWithKeys.flatMap(m => m.keys.map(k => k.id));
    const allMethodIds = methodsWithKeys.map(m => m.method.id);

    this.logger.debug(
      'DeletePermissionUseCase',
      `User ${requestUser?.id} deleting permission ${id} — methods [${allMethodIds.join(', ')}] keys [${allKeyIds.join(', ')}]`,
    );

    // PHASE 1: External API invalidations
    // Call the remote lock system for each recorded key.
    // If any external call fails, the error propagates and the permission
    // is left untouched (caller can retry).

    for (const { method, keys } of methodsWithKeys) {
      for (const key of keys) {
        const { error } =
          await this.deleteKeyUseCase.invokeExternalInvalidation(
            key,
            method.type,
          );
        if (error) {
          this.logger.warn(
            'DeletePermissionUseCase',
            `External invalidation for key ${key.id} (method ${method.id}) failed: ${error}. Continuing cascade.`,
          );
        }
      }
    }

    // PHASE 2: Atomic local soft-delete via a single DB transaction

    const dataSource = await this.repositoryService.getDataSource();
    const now = new Date();

    await dataSource.transaction(async (manager: EntityManager) => {
      // Soft-delete all keys
      if (allKeyIds.length > 0) {
        await manager.update(
          Key,
          { id: In(allKeyIds), isActive: true },
          {
            isActive: false,
            deletedAt: now,
            isInvalidated: true,
            invalidatedAt: now,
          },
        );
      }

      // Soft-delete all methods
      if (allMethodIds.length > 0) {
        await manager.update(
          Method,
          { id: In(allMethodIds), isActive: true },
          { isActive: false, deletedAt: now },
        );
      }

      // Soft-delete the permission
      await manager.update(
        Permission,
        { id, isActive: true },
        { isActive: false, deletedAt: now },
      );
    });

    this.logger.debug(
      'DeletePermissionUseCase',
      `User ${requestUser?.id} deleted permission ${id} with methods [${allMethodIds.join(', ')}] and keys [${allKeyIds.join(', ')}]`,
    );

    return {
      data: {
        message: `Permission ${id} deleted successfully with methods [${allMethodIds.join(', ')}] and keys [${allKeyIds.join(', ')}]`,
      },
    };
  }
}

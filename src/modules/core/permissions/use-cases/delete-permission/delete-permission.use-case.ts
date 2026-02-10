import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { DeleteMethodUseCase } from 'src/modules/core/methods/use-cases/delete-method/delete-method.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import {
  Permission,
  PERMISSION_ENTITY_INCLUDE_ENUM,
} from '../../entities/permission.entity';
import { GetPermissionUseCase } from '../get-permission/get-permission.use-case';
import { DeletePermissionDto } from './delete-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeletePermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly deleteMethodUseCase: DeleteMethodUseCase,
    private readonly getPermissionUseCase: GetPermissionUseCase,
  ) {}

  async execute(
    deletePermissionDto: DeletePermissionDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deletePermissionDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const permissionRepository: Repository<Permission> =
      await this.repositoryService.getRepository(Permission);

    // FIND EXISTING MODEL WITH METHODS RELATION

    const permissionResponse = await this.getPermissionUseCase.execute({
      id,
      includeRelations: [PERMISSION_ENTITY_INCLUDE_ENUM.METHODS],
    });
    const existingPermission = permissionResponse?.data;

    if (!existingPermission?.isActive) {
      throw new NotFoundException(`Permission with id ${id} not found.`);
    }

    // DELETE ALL METHODS FOR THIS PERMISSION

    const permissionMethods = (existingPermission?.methods ?? []).filter(
      method => method?.isActive,
    );

    const requestUser = (this.request as any)?.user;
    this.logger.debug(
      'DeletePermissionUseCase',
      `User ${requestUser?.id} has started to delete permission ${id} with methods [${permissionMethods.map(method => method.id).join(', ')}]`,
    );

    for (const method of permissionMethods) {
      await this.deleteMethodUseCase.execute({ id: method.id });
    }

    // SOFT DELETE MODEL

    existingPermission.isActive = false;
    existingPermission.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: permissionRepository,
      entity: existingPermission,
      operation: 'deleting',
      logger: this.logger,
    });

    this.logger.debug(
      'DeletePermissionUseCase',
      `User ${requestUser?.id} has deleted successfully permission ${id} with methods [${permissionMethods.map(method => method.id).join(', ')}]`,
    );

    // RESPONSE

    return {
      data: {
        message: `Permission ${id} deleted successfully with methods [${permissionMethods.map(method => method.id).join(', ')}]`,
      },
    };
  }
}

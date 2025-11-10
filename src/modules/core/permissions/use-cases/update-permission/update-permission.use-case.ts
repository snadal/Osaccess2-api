import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Permission } from '../../entities/permission.entity';
import { GetPermissionUseCase } from '../get-permission/get-permission.use-case';
import { UpdatePermissionDto } from './update-permission.dto';

@Injectable()
export class UpdatePermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getPermissionUseCase: GetPermissionUseCase,
  ) {}

  async execute(
    updatePermissionDto: UpdatePermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    // INPUT DESTRUCTURE

    const { id, ...updateData } = updatePermissionDto;

    // INPUT VALIDATION

    if (!id) {
      throw new BadRequestException(
        'No identifier was provided. Please provide id.',
      );
    }

    // GET EXISTING PERMISSION

    let existingPermission: Permission;
    try {
      const response = await this.getPermissionUseCase.execute({ id });
      existingPermission = response.data;
    } catch (error) {
      this.logger.warn('PUT /permissions', error.message);
      throw new NotFoundException('Permission not found.');
    }

    // VALIDATE ISACTIVE STATE

    if (updateData.isActive !== undefined) {
      if (updateData.isActive === existingPermission.isActive) {
        throw new BadRequestException(
          `Permission is already ${updateData.isActive ? 'active' : 'inactive'}.`,
        );
      }
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    if (Object.keys(updateData).length === 0) {
      return {
        data: existingPermission,
      };
    }

    // REPOSITORY

    const permissionRepository: Repository<Permission> =
      await this.repositoryService.getRepository(Permission);

    // UPDATE

    const updatedPermission = await RepositoryUtils.save({
      repository: permissionRepository,
      entity: {
        ...existingPermission,
        ...updateData,
      } as Permission,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: updatedPermission };
  }
}

import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { UpdatePermissionDto } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable()
export class UpdatePermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getPermissionUseCase: GetPermissionUseCase,
  ) {}

  async execute(
    updatePermissionDto: UpdatePermissionDto,
  ): Promise<{ data: Permission }> {
    // INPUT DESTRUCTURE

    const { id, ...updateData } = updatePermissionDto;

    // INPUT VALIDATION
    if (!id) {
      throw new BadRequestException(
        `No identifier was provided. Please provide id.`,
      );
    }

    // GET EXISTING PERMISSION

    let existingPermission: Permission;
    try {
      const response = await this.getPermissionUseCase.execute({ id });
      existingPermission = response.data;
    } catch (error) {
      this.logger.warn('PUT /permissions', error.message);
      throw new NotFoundException(`Permission not found.`);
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
      throw new BadRequestException(`No data was provided for updating.`);
    }

    // REPOSITORY

    const permissionRepository: Repository<Permission> =
      await this.repositoryService.getRepository(Permission);

    // UPDATE

    const updatedPermission = await permissionRepository.save({
      ...existingPermission,
      ...updateData,
    } as Permission);

    // RESPONSE

    return { data: updatedPermission };
  }
}

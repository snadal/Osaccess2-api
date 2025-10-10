import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { PutPermissionDto } from 'src/modules/core/permission/commands/put-permission/put-permission.dto';
import { Permission } from 'src/modules/core/permission/entities/permission.entity';
import { GetPermissionUseCase } from 'src/modules/core/permission/queries/get-permission/get-permission.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable()
export class PutPermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getPermissionUseCase: GetPermissionUseCase,
  ) {}

  async execute(
    putPermissionDto: PutPermissionDto,
  ): Promise<{ data: Permission }> {
    // INPUT DESTRUCTURE

    const { id, ...updateData } = putPermissionDto;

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

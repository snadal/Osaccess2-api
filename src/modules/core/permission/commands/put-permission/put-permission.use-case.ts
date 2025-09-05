import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Permission } from '../../entities/permission.entity';
import { GetPermissionUseCase } from '../../queries/get-permission/get-permission.use-case';
import { PutPermissionDto } from './put-permission.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable()
export class PutPermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putPermissionDto: PutPermissionDto): Promise<Permission> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putPermissionDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id ${this.request.requestId}`,
        );
      }

      // GET EXISTING PERMISSION

      let existingPermission: Permission;
      try {
        existingPermission = await this.getPermissionUseCase.execute({ id });
      } catch (error) {
        this.logger.warn('PUT /permissions', error.message);
        throw new NotFoundException(
          `Permission with ID ${id} not found. ${this.request.requestId} `,
        );
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(
          `No data was provided for updating. ${this.request.requestId}`,
        );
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

      return updatedPermission;
    } catch (error) {
      throw error;
    }
  }
}

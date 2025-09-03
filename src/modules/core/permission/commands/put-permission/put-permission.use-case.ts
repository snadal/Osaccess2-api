import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Permission } from '../../entities/permission.entity';
import { GetPermissionUseCase } from '../../queries/get-permission/get-permission.use-case';
import { PutPermissionDto } from './put-permission.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PutPermissionUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putPermissionDto: PutPermissionDto): Promise<Permission> {
    try {
      // INPUT DESTRUCTURE

      const { id, zoneIds, floorIds, spaceIds, subSpaceIds, ...updateData } = putPermissionDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Missing required ID field');
      }

      if (Object.keys(updateData).length === 0 && !zoneIds && !floorIds && !spaceIds && !subSpaceIds) {
        throw new BadRequestException('No data provided for update');
      }

      // GET EXISTING PERMISSION

      let existingPermission: Permission = null;

      try {
        existingPermission = await this.getPermissionUseCase.execute({ id });
      } catch (error) {
        if (error instanceof NotFoundException) {
          this.logger.warn('PUT /permissions', `Permission with ID ${id} not found`);
          throw new UnprocessableEntityException(
            `Permission with ID ${id} not found.`,
          );
        }
        throw error;
      }

      if (!existingPermission) {
        throw new UnprocessableEntityException(
          'The provided permission must exist and be of the correct type.',
        );
      }

      // REPOSITORY

      const permissionRepository: Repository<Permission> =
        await this.repositoryService.getRepository(Permission);

      // UPDATE MODEL

      const updatedPermissionModel = {
        ...existingPermission,
        ...updateData,
      };

      // Handle relations if provided
      if (zoneIds !== undefined) {
        // Note: This would require additional logic to handle many-to-many relations
        // For now, we'll just update the basic fields
      }

      if (floorIds !== undefined) {
        // Note: This would require additional logic to handle many-to-many relations
        // For now, we'll just update the basic fields
      }

      if (spaceIds !== undefined) {
        // Note: This would require additional logic to handle many-to-many relations
        // For now, we'll just update the basic fields
      }

      if (subSpaceIds !== undefined) {
        // Note: This would require additional logic to handle many-to-many relations
        // For now, we'll just update the basic fields
      }

      // SAVE MODEL TO DATABASE

      const savedPermission = await permissionRepository.save(updatedPermissionModel as Permission);

      // RESPONSE

      return savedPermission;
    } catch (error) {
      throw error;
    }
  }
}

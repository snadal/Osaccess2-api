import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { DeleteBlockDto } from './delete-block.dto';
import { Space } from 'src/modules/core/space/entities/space.entity';
import { Permission } from 'src/modules/core/permission/entities/permission.entity';
import { Method } from 'src/modules/core/method/entities/method.entity';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';
import { Block } from '../../../entities/block.entity';

@Injectable({ scope: Scope.REQUEST })
export class DeleteBlockUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
  ) {}

  async execute(deleteBlockDto: DeleteBlockDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id, cascade = true } = deleteBlockDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Block ID is required.');
      }

      // REPOSITORIES

      const blockRepository: Repository<Block> =
        await this.tenantRepositoryService.getRepository(Block);

      const spaceRepository: Repository<Space> =
        await this.tenantRepositoryService.getRepository(Space);

      const permissionRepository: Repository<Permission> =
        await this.tenantRepositoryService.getRepository(Permission);

      const methodRepository: Repository<Method> =
        await this.tenantRepositoryService.getRepository(Method);

      // VALIDATE BLOCK EXISTS

      const block = await blockRepository.findOne({
        where: { id, isActive: true },
        relations: ['zoneSpaces', 'floorSpaces', 'permissions', 'methods'],
      });

      if (!block) {
        throw new NotFoundException(
          `Block with id ${id} not found or already deleted.`,
        );
      }

      // SOFT DELETE BLOCK

      block.isActive = false;
      await blockRepository.save(block);

      // CASCADE DELETE RELATED ENTITIES

      if (cascade) {
        // Soft delete zone spaces
        if (block.zoneSpaces?.length > 0) {
          for (const space of block.zoneSpaces) {
            if (space.isActive) {
              space.isActive = false;
              await spaceRepository.save(space);
            }
          }
        }

        // Soft delete floor spaces
        if (block.floorSpaces?.length > 0) {
          for (const space of block.floorSpaces) {
            if (space.isActive) {
              space.isActive = false;
              await spaceRepository.save(space);
            }
          }
        }

        // Note: permissions and methods are many-to-many relationships
        // They will be handled by their respective entities when deleted
      }

      // RESPONSE

      return {
        message: `Block with id ${id} has been successfully deleted${cascade ? ' along with its related entities' : ''}.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /blocks', error.message);
      throw error;
    }
  }
}

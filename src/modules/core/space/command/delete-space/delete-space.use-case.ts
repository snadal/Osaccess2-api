import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { DeleteSpaceDto } from './delete-space.dto';
import { Space } from '../../entities/space.entity';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class DeleteSpaceUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
  ) {}

  async execute(id: number, deleteSpaceDto: DeleteSpaceDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { cascade = true } = deleteSpaceDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Space ID is required.');
      }

      // REPOSITORIES

      const spaceRepository: Repository<Space> =
        await this.tenantRepositoryService.getRepository(Space);

      const subSpaceRepository: Repository<SubSpace> =
        await this.tenantRepositoryService.getRepository(SubSpace);

      // VALIDATE SPACE EXISTS

      const space = await spaceRepository.findOne({
        where: { id, isActive: true },
        relations: ['subSpaces'],
      });

      if (!space) {
        throw new NotFoundException(
          `Space with id ${id} not found or already deleted.`,
        );
      }

      // SOFT DELETE SPACE

      space.isActive = false;
      await spaceRepository.save(space);

      // CASCADE DELETE RELATED ENTITIES

      if (cascade) {
        // Soft delete sub spaces
        if (space.subSpaces?.length > 0) {
          for (const subSpace of space.subSpaces) {
            if (subSpace.isActive) {
              subSpace.isActive = false;
              await subSpaceRepository.save(subSpace);
            }
          }
        }
      }

      // RESPONSE

      return {
        message: `Space with id ${id} has been successfully deleted${cascade ? ' along with its related entities' : ''}.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /spaces', error.message);
      throw error;
    }
  }
} 
import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { DeleteSpaceDto } from './delete-space.dto';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';
import { Space } from '../../entities/space.entity';
import { SPACE_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetSpaceUseCase } from '../../queries/get-space/get-space.use-case';

@Injectable({ scope: Scope.REQUEST })
export class DeleteSpaceUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
    private readonly getSpaceUseCase: GetSpaceUseCase,
  ) {}

  async execute(deleteSpaceDto: DeleteSpaceDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id, cascade = true } = deleteSpaceDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Space ID is required.');
      }

      // REPOSITORIES

      const spaceRepository: Repository<Space> =
        await this.tenantRepositoryService.getRepository(Space);

      // VALIDATE SPACE EXISTS

      const space = await this.getSpaceUseCase.execute({
        id,
        include: [SPACE_ENTITY_INCLUDE_ENUM.SUB_SPACES],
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

      if (cascade && space.subSpaces && space.subSpaces.length > 0) {
        // Soft delete sub spaces
        const subSpaceRepository: Repository<SubSpace> =
          await this.tenantRepositoryService.getRepository(SubSpace);

        for (const subSpace of space.subSpaces) {
          if (subSpace.isActive) {
            subSpace.isActive = false;
            await subSpaceRepository.save(subSpace);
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

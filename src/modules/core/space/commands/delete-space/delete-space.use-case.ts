import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { DeleteSpaceDto } from './delete-space.dto';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { Space } from '../../entities/space.entity';
import { SPACE_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetSpaceUseCase } from '../../queries/get-space/get-space.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class DeleteSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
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
        await this.repositoryService.getRepository(Space);

      // VALIDATE SPACE EXISTS

      const response = await this.getSpaceUseCase.execute({
        id,
        include: [SPACE_ENTITY_INCLUDE_ENUM.SUB_SPACES],
      });
      const space = response.data;

      if (!space) {
        throw new NotFoundException(
          `Space with id ${id} not found or already deleted.`,
        );
      }

      space.isActive = false;
      await spaceRepository.save(space);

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

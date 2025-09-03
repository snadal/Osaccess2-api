import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Space } from '../../entities/space.entity';
import { GetSpaceUseCase } from '../../queries/get-space/get-space.use-case';
import { PutSpaceDto } from './put-space.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PutSpaceUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getSpaceUseCase: GetSpaceUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putSpaceDto: PutSpaceDto): Promise<Space> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putSpaceDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Missing required ID field');
      }

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException('No data provided for update');
      }

      // GET EXISTING SPACE

      let existingSpace: Space = null;

      try {
        existingSpace = await this.getSpaceUseCase.execute({ id });
      } catch (error) {
        if (error instanceof NotFoundException) {
          this.logger.warn('PUT /spaces', `Space with ID ${id} not found`);
          throw new UnprocessableEntityException(
            `Space with ID ${id} not found.`,
          );
        }
        throw error;
      }

      if (!existingSpace) {
        throw new UnprocessableEntityException(
          'The provided space must exist and be of the correct type.',
        );
      }

      // REPOSITORY

      const spaceRepository: Repository<Space> =
        await this.repositoryService.getRepository(Space);

      // UPDATE MODEL

      const updatedSpaceModel = {
        ...existingSpace,
        ...updateData,
      };

      // SAVE MODEL TO DATABASE

      const savedSpace = await spaceRepository.save(updatedSpaceModel as Space);

      // RESPONSE

      return savedSpace;
    } catch (error) {
      throw error;
    }
  }
}

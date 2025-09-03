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
import { SubSpace } from '../../entities/sub-space.entity';
import { GetSubSpaceUseCase } from '../../queries/get-sub-space/get-sub-space.use-case';
import { PutSubSpaceDto } from './put-sub-space.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PutSubSpaceUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getSubSpaceUseCase: GetSubSpaceUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putSubSpaceDto: PutSubSpaceDto): Promise<SubSpace> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putSubSpaceDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Missing required ID field');
      }

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException('No data provided for update');
      }

      // GET EXISTING SUB-SPACE

      let existingSubSpace: SubSpace = null;

      try {
        existingSubSpace = await this.getSubSpaceUseCase.execute({ id });
      } catch (error) {
        if (error instanceof NotFoundException) {
          this.logger.warn('PUT /sub-spaces', `SubSpace with ID ${id} not found`);
          throw new UnprocessableEntityException(
            `SubSpace with ID ${id} not found.`,
          );
        }
        throw error;
      }

      if (!existingSubSpace) {
        throw new UnprocessableEntityException(
          'The provided sub-space must exist and be of the correct type.',
        );
      }

      // CONFLICT VALIDATION

      if (updateData.name && updateData.name !== existingSubSpace.name) {
        try {
          await this.getSubSpaceUseCase.execute({ name: updateData.name });
          throw new ConflictException(
            `SubSpace with name ${updateData.name} already exists.`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('PUT /sub-spaces', error.message);
            throw new UnprocessableEntityException(
              `SubSpace with name ${updateData.name} already exists.`,
            );
          }
        }
      }

      // REPOSITORY

      const subSpaceRepository: Repository<SubSpace> =
        await this.repositoryService.getRepository(SubSpace);

      // UPDATE MODEL

      const updatedSubSpaceModel = {
        ...existingSubSpace,
        ...updateData,
      };

      // SAVE MODEL TO DATABASE

      const savedSubSpace = await subSpaceRepository.save(updatedSubSpaceModel as SubSpace);

      // RESPONSE

      return savedSubSpace;
    } catch (error) {
      throw error;
    }
  }
}

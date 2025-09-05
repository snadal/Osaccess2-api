import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Space } from '../../entities/space.entity';
import { GetSpaceUseCase } from '../../queries/get-space/get-space.use-case';
import { PutSpaceDto } from './put-space.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable()
export class PutSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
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
        throw new BadRequestException(
          `No identifier was provided. Please provide id ${this.request.requestId}`,
        );
      }

      // GET EXISTING SPACE

      let existingSpace: Space;
      try {
        existingSpace = await this.getSpaceUseCase.execute({ id });
      } catch (error) {
        this.logger.warn('PUT /spaces', error.message);
        throw new NotFoundException(
          `Space with ID ${id} not found. ${this.request.requestId} `,
        );
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(
          `No data was provided for updating. ${this.request.requestId}`,
        );
      }

      // REPOSITORY

      const spaceRepository: Repository<Space> =
        await this.repositoryService.getRepository(Space);

      // UPDATE

      const updatedSpace = await spaceRepository.save({
        ...existingSpace,
        ...updateData,
      } as Space);

      // RESPONSE

      return updatedSpace;
    } catch (error) {
      throw error;
    }
  }
}

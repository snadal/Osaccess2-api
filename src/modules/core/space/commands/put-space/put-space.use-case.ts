import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';
import { Space } from '../../entities/space.entity';
import { GetSpaceUseCase } from '../../queries/get-space/get-space.use-case';
import { PutSpaceDto } from './put-space.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class PutSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getSpaceUseCase: GetSpaceUseCase,
  ) {}

  async execute(putSpaceDto: PutSpaceDto): Promise<{ data: Space }> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putSpaceDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id.`,
        );
      }

      // GET EXISTING SPACE

      let existingSpace: Space;
      try {
        const response = await this.getSpaceUseCase.execute({ id });
        existingSpace = response.data;
      } catch (error) {
        this.logger.warn('PUT /spaces', error.message);
        throw new NotFoundException(`Space not found.`);
      }

      // VALIDATE ISACTIVE STATE

      if (updateData.isActive !== undefined) {
        if (updateData.isActive === existingSpace.isActive) {
          throw new BadRequestException(
            `Space is already ${updateData.isActive ? 'active' : 'inactive'}.`,
          );
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(`No data was provided for updating. `);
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

      return { data: updatedSpace };
    } catch (error) {
      throw error;
    }
  }
}

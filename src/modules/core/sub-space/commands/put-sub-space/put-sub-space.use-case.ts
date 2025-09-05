import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { SubSpace } from '../../entities/sub-space.entity';
import { GetSubSpaceUseCase } from '../../queries/get-sub-space/get-sub-space.use-case';
import { PutSubSpaceDto } from './put-sub-space.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable()
export class PutSubSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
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
        throw new BadRequestException(
          `No identifier was provided. Please provide id ${this.request.requestId}`,
        );
      }

      // GET EXISTING SUB-SPACE

      let existingSubSpace: SubSpace;
      try {
        existingSubSpace = await this.getSubSpaceUseCase.execute({ id });
      } catch (error) {
        this.logger.warn('PUT /sub-spaces', error.message);
        throw new NotFoundException(
          `SubSpace with ID ${id} not found. ${this.request.requestId} `,
        );
      }

      // NAME CONFLICT VALIDATION

      if (updateData.name && updateData.name !== existingSubSpace.name) {
        try {
          await this.getSubSpaceUseCase.execute({ name: updateData.name });
          throw new ConflictException(
            `SubSpace with name ${updateData.name} already exists. ${this.request.requestId}`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('PUT /sub-spaces', error.message);
            throw new ConflictException(
              `SubSpace with name ${updateData.name} already exists. ${this.request.requestId}`,
            );
          }
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(
          `No data was provided for updating. ${this.request.requestId}`,
        );
      }

      // REPOSITORY

      const subSpaceRepository: Repository<SubSpace> =
        await this.repositoryService.getRepository(SubSpace);

      // UPDATE

      const updatedSubSpace = await subSpaceRepository.save({
        ...existingSubSpace,
        ...updateData,
      } as SubSpace);

      // RESPONSE

      return updatedSubSpace;
    } catch (error) {
      throw error;
    }
  }
}

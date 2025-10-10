import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';
import { SubSpace } from '../../entities/sub-space.entity';
import { GetSubSpaceUseCase } from '../../queries/get-sub-space/get-sub-space.use-case';
import { PutSubSpaceDto } from './put-sub-space.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class PutSubSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getSubSpaceUseCase: GetSubSpaceUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putSubSpaceDto: PutSubSpaceDto): Promise<{ data: SubSpace }> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putSubSpaceDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id.`,
        );
      }

      // GET EXISTING SUB-SPACE

      let existingSubSpace: { data: SubSpace };
      try {
        existingSubSpace = await this.getSubSpaceUseCase.execute({ id });
      } catch (error) {
        this.logger.warn('PUT /sub-spaces', error.message);
        throw new NotFoundException(`Sub space not found.`);
      }

      // VALIDATE ISACTIVE STATE

      if (updateData.isActive !== undefined) {
        if (updateData.isActive === existingSubSpace.data.isActive) {
          throw new BadRequestException(
            `Sub space is already ${updateData.isActive ? 'active' : 'inactive'}.`,
          );
        }
      }

      // NAME CONFLICT VALIDATION

      if (updateData.name && updateData.name !== existingSubSpace.data.name) {
        try {
          await this.getSubSpaceUseCase.execute({ name: updateData.name });
          throw new ConflictException(
            `SubSpace with name ${updateData.name} already exists.`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('PUT /sub-spaces', error.message);
            throw new ConflictException(
              `SubSpace with name ${updateData.name} already exists.`,
            );
          }
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(`No data was provided for updating.`);
      }

      // REPOSITORY

      const subSpaceRepository: Repository<SubSpace> =
        await this.repositoryService.getRepository(SubSpace);

      // UPDATE

      const updatedSubSpace = await subSpaceRepository.save({
        ...existingSubSpace.data,
        ...updateData,
      } as SubSpace);

      // RESPONSE

      return {
        data: updatedSubSpace,
      };
    } catch (error) {
      throw error;
    }
  }
}

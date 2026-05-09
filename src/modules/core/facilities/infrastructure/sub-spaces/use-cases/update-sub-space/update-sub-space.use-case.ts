import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { GetSpaceUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/get-space/get-space.use-case';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { GetSubSpaceUseCase } from '../get-sub-space/get-sub-space.use-case';
import { UpdateSubSpaceDto } from './update-sub-space.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateSubSpaceUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getSubSpaceUseCase: GetSubSpaceUseCase,
    private readonly getSpaceUseCase: GetSpaceUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateSubSpaceDto: UpdateSubSpaceDto,
  ): Promise<CommonSingleResponseDto<SubSpace>> {
    // INPUT DESTRUCTURE

    const { id } = updateSubSpaceDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING SUB-SPACE

    let existingSubSpace: SubSpace;
    try {
      const response = await this.getSubSpaceUseCase.execute({ id });
      existingSubSpace = response.data;
    } catch (error) {
      this.logger.warn('PUT /sub-spaces', error.message);
      throw new NotFoundException(`Sub space not found.`);
    }

    // NAME CONFLICT VALIDATION

    if (
      updateSubSpaceDto.name &&
      updateSubSpaceDto.name !== existingSubSpace.name
    ) {
      try {
        await this.getSubSpaceUseCase.execute({ name: updateSubSpaceDto.name });
        throw new ConflictException(
          `SubSpace with name ${updateSubSpaceDto.name} already exists.`,
        );
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('PUT /sub-spaces', error.message);
          throw new ConflictException(
            `SubSpace with name ${updateSubSpaceDto.name} already exists.`,
          );
        }
      }
    }

    // SPACE VALIDATION
    if (updateSubSpaceDto.spaceId) {
      try {
        await this.getSpaceUseCase.execute({ id: updateSubSpaceDto.spaceId });
      } catch (error) {
        this.logger.warn('PUT /sub-spaces', error.message);
        throw new BadRequestException(
          `The provided space must exist and be of the correct type.`,
        );
      }
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    const { id: _, spaceId, ...updateData } = updateSubSpaceDto;
    if (Object.keys(updateData).length === 0 && spaceId === undefined) {
      return {
        data: existingSubSpace,
      };
    }

    // REPOSITORY

    const subSpaceRepository: Repository<SubSpace> =
      await this.repositoryService.getRepository(SubSpace);

    // UPDATE SIMPLE FIELDS
    if (Object.keys(updateData).length > 0) {
      await RepositoryUtils.update({
        repository: subSpaceRepository,
        criteria: id,
        partialEntity: updateData,
        operation: 'updating',
        logger: this.logger,
      });
    }

    // UPDATE SPACE RELATION
    if (spaceId !== undefined) {
      if (spaceId === null) {
        await subSpaceRepository
          .createQueryBuilder()
          .relation(SubSpace, 'space')
          .of(id)
          .set(null);
      } else {
        await subSpaceRepository
          .createQueryBuilder()
          .relation(SubSpace, 'space')
          .of(id)
          .set(spaceId);
      }
    }

    // GET UPDATED SUB-SPACE
    const updatedSubSpaceResponse = await this.getSubSpaceUseCase.execute({
      id,
    });
    const updated = updatedSubSpaceResponse.data;

    // RESPONSE

    return {
      data: updated,
    };
  }
}

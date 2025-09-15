import {
  Injectable,
  Scope,
  BadRequestException,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { GetFloorUseCase } from '../../queries/get-floor/get-floor.use-case';
import { DeleteFloorDto } from './delete-floor.dto';
import { Floor } from '../../entities/floor.entity';
import { Repository } from 'typeorm';
import { FLOOR_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class DeleteFloorUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getFloorUseCase: GetFloorUseCase,
  ) {}

  async execute(deleteFloorDto: DeleteFloorDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteFloorDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Floor ID is required');
      }

      // SEARCH

      const response = await this.getFloorUseCase.execute({
        id,
        include: [FLOOR_ENTITY_INCLUDE_ENUM.SPACES],
      });

      const floor = response.data;

      if (!floor) {
        throw new NotFoundException(
          `Floor with id ${id} not found or already deleted.`,
        );
      }

      // REPOSITORY

      const floorRepository: Repository<Floor> =
        await this.repositoryService.getRepository(Floor);

      floor.isActive = false;

      // SAVE

      await floorRepository.save(floor);

      // RESPONSE

      return {
        message: `Floor with id ${id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /floor', error.message);
      throw error;
    }
  }
}

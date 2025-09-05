import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Floor } from '../../entities/floor.entity';
import { PutFloorDto } from './put-floor.dto';
import { GetFloorUseCase } from '../../queries/get-floor/get-floor.use-case';
import { GetFloorListUseCase } from '../../queries/get-floor-list/get-floor-list.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable()
export class PutFloorUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getFloorUseCase: GetFloorUseCase,
    private readonly getFloorListUseCase: GetFloorListUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putFloorDto: PutFloorDto): Promise<Floor> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putFloorDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id ${this.request.requestId}`,
        );
      }

      // GET EXISTING FLOOR

      let existingFloor: Floor;
      try {
        existingFloor = await this.getFloorUseCase.execute({ id });
      } catch (error) {
        this.logger.warn('PUT /floors', error.message);
        throw new NotFoundException(
          `Floor with ID ${id} not found. ${this.request.requestId} `,
        );
      }

      // NAME CONFLICT VALIDATION

      if (updateData.name && updateData.name !== existingFloor.name) {
        const existingFloorName = await this.getFloorListUseCase.execute({
          name: updateData.name,
        });

        if (existingFloorName.data.length > 0) {
          throw new ConflictException(
            `Floor with name "${updateData.name}" already exists. ${this.request.requestId}`,
          );
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(
          `No data was provided for updating. ${this.request.requestId}`,
        );
      }

      // REPOSITORY

      const floorRepository: Repository<Floor> =
        await this.repositoryService.getRepository(Floor);

      // UPDATE

      const updatedFloor = await floorRepository.save({
        ...existingFloor,
        ...updateData,
      } as Floor);

      // RESPONSE

      return updatedFloor;
    } catch (error) {
      throw error;
    }
  }
}

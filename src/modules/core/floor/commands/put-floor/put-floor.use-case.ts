import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';
import { Floor } from '../../entities/floor.entity';
import { PutFloorDto } from './put-floor.dto';
import { GetFloorUseCase } from '../../queries/get-floor/get-floor.use-case';
import { GetFloorListUseCase } from '../../queries/get-floor-list/get-floor-list.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class PutFloorUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getFloorUseCase: GetFloorUseCase,
    private readonly getFloorListUseCase: GetFloorListUseCase,
  ) {}

  async execute(putFloorDto: PutFloorDto): Promise<{ data: Floor }> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putFloorDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id.`,
        );
      }

      // GET EXISTING FLOOR

      let existingFloor: Floor | null = null;
      try {
        const response = await this.getFloorUseCase.execute({ id });
        existingFloor = response.data;
      } catch (error) {
        this.logger.warn('PUT /floors', error.message);
        throw new NotFoundException(`Floor not found.`);
      }

      // VALIDATE ISACTIVE STATE

      if (updateData.isActive !== undefined) {
        if (updateData.isActive === existingFloor.isActive) {
          throw new BadRequestException(
            `Floor is already ${updateData.isActive ? 'active' : 'inactive'}.`,
          );
        }
      }

      // NAME CONFLICT VALIDATION

      if (updateData.name && updateData.name !== existingFloor.name) {
        const response = await this.getFloorListUseCase.execute({
          name: updateData.name,
        });

        const existingFloorByName = response.data;

        if (existingFloorByName.length > 0) {
          throw new ConflictException(
            `Floor with name "${updateData.name}" already exists.`,
          );
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(`No data was provided for updating.`);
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

      return { data: updatedFloor };
    } catch (error) {
      throw error;
    }
  }
}

import {
  Injectable,
  ConflictException,
  Scope,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Floor } from '../../entities/floor.entity';
import { PutFloorDto } from './put-floor.dto';
import { GetFloorUseCase } from '../../queries/get-floor/get-floor.use-case';
import { GetFloorListUseCase } from '../../queries/get-floor-list/get-floor-list.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class PutFloorUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getFloorUseCase: GetFloorUseCase,
    private readonly getFloorListUseCase: GetFloorListUseCase,
  ) {}

  async execute(putFloorDto: PutFloorDto): Promise<Floor> {
    try {
      // INPUT DESTRUCTURE

      const { id, name, ...rest } = putFloorDto;

      // INPUT VALIDATION

      if (!id && !name) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id or name. requestId: ${this.request.requestId}`,
        );
      }

      // GET FLOOR

      const existingFloor = await this.getFloorUseCase.execute({
        id,
        name,
      });

      // CONFLICT VALIDATION

      if (name && name !== existingFloor.name) {
        const existingFloorName = await this.getFloorListUseCase.execute({
          name,
        });

        if (existingFloorName.data.length > 0) {
          throw new ConflictException(
            `Another floor with name "${name}" already exists. requestId: ${this.request.requestId}`,
          );
        }
      }

      // REPOSITORY

      const floorRepository: Repository<Floor> =
        await this.repositoryService.getRepository(Floor);

      // UPDATE

      const updatedFloor = await floorRepository.save({
        ...existingFloor,
        ...rest,
      });

      // RESPONSE

      return updatedFloor;
    } catch (error) {
      throw error;
    }
  }
}

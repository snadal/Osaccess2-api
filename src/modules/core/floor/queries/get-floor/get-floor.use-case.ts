import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { GetFloorDto } from './get-floor.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Floor } from '../../entities/floor.entity';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class GetFloorUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(getFloorDto: GetFloorDto): Promise<{ data: Floor }> {
    try {
      // INPUT DESTRUCTURE

      const { id, isActive, name, fields, include } = getFloorDto;

      // INPUT VALIDATION

      if (!id && !name) {
        throw new BadRequestException(`Id or name is required.`);
      }

      // REPOSITORY

      const floorRepository: Repository<Floor> =
        await this.repositoryService.getRepository(Floor);

      // QUERY BUILDER

      const queryBuilder = floorRepository.createQueryBuilder('Floor');

      // FILTERS

      if (id) {
        queryBuilder.where('Floor.id = :id', { id });
      }

      if (name) {
        queryBuilder.orWhere('Floor.name = :name', { name });
      }

      if (isActive) {
        queryBuilder.andWhere('Floor.isActive = :isActive', { isActive });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Floor.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Floor.id')) {
          queryBuilder.addSelect('Floor.id');
        }
      } else {
        queryBuilder.select('Floor');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Floor.${relation}`, relation);
        }
      }

      // QUERY EXECUTION

      const floor = await queryBuilder.getOne();

      if (!floor) {
        throw new NotFoundException(
          `Floor not found. Please provide a valid identifier.`,
        );
      }

      // RESPONSE

      return {
        data: floor,
      };
    } catch (error) {
      throw error;
    }
  }
}

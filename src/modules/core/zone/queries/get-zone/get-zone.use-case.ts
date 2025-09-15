import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { GetZoneDto } from './get-zone.dto';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Zone } from '../../entities/zone.entity';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class GetZoneUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(getZoneDto: GetZoneDto): Promise<{ data: Zone }> {
    try {
      // INPUT DESTRUCTURE

      const { id, name, isActive, fields, include } = getZoneDto;

      // INPUT VALIDATION

      if (!id && !name) {
        throw new BadRequestException(`Missing required fields.`);
      }

      // REPOSITORY

      const zoneRepository: Repository<Zone> =
        await this.repositoryService.getRepository(Zone);

      // QUERY BUILDER

      const queryBuilder = zoneRepository.createQueryBuilder('Zone');

      // FILTERS

      if (id) {
        queryBuilder.where('Zone.id = :id', { id });
      }

      if (name) {
        queryBuilder.orWhere('Zone.name = :name', { name });
      }

      if (isActive) {
        queryBuilder.andWhere('Zone.isActive = :isActive', { isActive });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Zone.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Zone.id')) {
          queryBuilder.addSelect('Zone.id');
        }
      } else {
        queryBuilder.select('Zone');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Zone.${relation}`, relation);
        }
      }

      // QUERY EXECUTION

      const zone = await queryBuilder.getOne();

      if (!zone) {
        throw new NotFoundException(
          `Zone not found. Please provide a valid identifier. `,
        );
      }

      // RESPONSE

      return {
        data: zone,
      };
    } catch (error) {
      throw error;
    }
  }
}

import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { GetGatewaySlotDto } from './get-gateway-slot.dto';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class GetGatewaySlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getGatewaySlotDto: GetGatewaySlotDto,
  ): Promise<{ data: GatewaySlot }> {
    try {
      // INPUT DESTRUCTURE
      const {
        id,
        name,
        isActive = true,
        fields,
        include,
        sort = COMMON_PAGINATION_SORT_ENUM.ID,
      } = getGatewaySlotDto;

      // INPUT VALIDATION
      if (!id && !name) {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id or name.',
        );
      }

      // REPOSITORY
      const gatewaySlotRepository: Repository<GatewaySlot> =
        await this.repositoryService.getRepository(GatewaySlot);

      // QUERY BUILDER
      const queryBuilder =
        gatewaySlotRepository.createQueryBuilder('gatewaySlot');

      // FILTERS
      if (id) {
        queryBuilder.where('gatewaySlot.id = :id', { id });
      }
      if (name) {
        queryBuilder.orWhere('gatewaySlot.name = :name', { name });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('gatewaySlot.isActive = :isActive', { isActive });
      }

      // FIELDS
      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `gatewaySlot.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('gatewaySlot.id')) {
          queryBuilder.addSelect('gatewaySlot.id');
        }

        if (
          !selectedFields.includes(`gatewaySlot.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`gatewaySlot.${sort}`);
        }
      } else {
        queryBuilder.select('gatewaySlot');
      }

      // RELATIONS
      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`gatewaySlot.${relation}`, relation);
        }
      }

      // QUERY EXECUTION
      const gatewaySlot = await queryBuilder.getOne();

      if (!gatewaySlot) {
        throw new NotFoundException(
          `GatewaySlot not found. Please provide a valid identifier.`,
        );
      }

      // RESPONSE
      return { data: gatewaySlot };
    } catch (error) {
      throw error;
    }
  }
}

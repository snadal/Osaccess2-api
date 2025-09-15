import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Gateway } from '../../entities/gateway.entity';
import { GetGatewayDto } from './get-gateway.dto';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class GetGatewayUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(getGatewayDto: GetGatewayDto): Promise<{ data: Gateway }> {
    try {
      // INPUT DESTRUCTURE

      const {
        id,
        macAddress,
        name,
        isActive = true,
        fields,
        include,
        sort = COMMON_PAGINATION_SORT_ENUM.ID,
      } = getGatewayDto;

      // INPUT VALIDATION

      if (!id && !macAddress && !name) {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id, macAddress, or name.',
        );
      }

      // REPOSITORY

      const gatewayRepository: Repository<Gateway> =
        await this.repositoryService.getRepository(Gateway);

      // QUERY BUILDER

      const queryBuilder = gatewayRepository.createQueryBuilder('gateway');

      // FILTERS

      if (id) {
        queryBuilder.where('gateway.id = :id', { id });
      }
      if (macAddress) {
        queryBuilder.orWhere('gateway.macAddress = :macAddress', {
          macAddress,
        });
      }
      if (name) {
        queryBuilder.orWhere('gateway.name = :name', { name });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('gateway.isActive = :isActive', { isActive });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `gateway.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('gateway.id')) {
          queryBuilder.addSelect('gateway.id');
        }

        if (
          !selectedFields.includes(`gateway.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`gateway.${sort}`);
        }
      } else {
        queryBuilder.select('gateway');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`gateway.${relation}`, relation);
        }
      }

      // QUERY EXECUTION

      const gateway = await queryBuilder.getOne();

      if (!gateway) {
        throw new NotFoundException(
          `Gateway not found. Please provide a valid identifier.`,
        );
      }

      // RESPONSE

      return { data: gateway };
    } catch (error) {
      throw error;
    }
  }
}

import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GatewaySlot } from 'src/modules/core/gateway-slots/entities/gateway-slot.entity';
import { GetGatewaySlotDto } from 'src/modules/core/gateway-slots/use-cases/get-gateway-slot/get-gateway-slot.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetGatewaySlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getGatewaySlotDto: GetGatewaySlotDto,
  ): Promise<CommonSingleResponseDto<GatewaySlot>> {
    // INPUT DESTRUCTURING
    const { id, name, includeDeleted, fields, includeRelations } =
      getGatewaySlotDto;

    // INPUT VALIDATION
    // At least one of id or name must be provided
    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY
    const gatewaySlotRepository: Repository<GatewaySlot> =
      await this.repositoryService.getRepository(GatewaySlot);

    // BUILD QUERY
    const queryBuilder =
      gatewaySlotRepository.createQueryBuilder('gatewaySlot');

    // WHERE CONDITIONS
    if (id) {
      queryBuilder.where('gatewaySlot.id = :id', { id });
    } else if (name) {
      queryBuilder.where('gatewaySlot.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'gatewaySlot',
      includeDeleted,
    });

    // FIELD SELECTION
    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: gatewaySlotRepository,
      alias: 'gatewaySlot',
      fields,
    });

    // INCLUDE RELATIONS
    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: gatewaySlotRepository,
      alias: 'gatewaySlot',
      relations: includeRelations,
    });

    // QUERY EXECUTION
    const gatewaySlot =
      await RepositoryUtils.getEntityByQueryBuilder<GatewaySlot>({
        queryBuilder,
        logger: this.logger,
      });

    if (!gatewaySlot) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `GatewaySlot with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE
    return { data: gatewaySlot };
  }
}

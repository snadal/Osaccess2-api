import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Gateway } from 'src/modules/core/gateways/entities/gateway.entity';
import { DeleteGatewayDto } from 'src/modules/core/gateways/use-cases/delete-gateway/delete-gateway.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class DeleteGatewayUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteGatewayDto: DeleteGatewayDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING
    const { id } = deleteGatewayDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY
    const gatewayRepository: Repository<Gateway> =
      await this.repositoryService.getRepository(Gateway);

    // FIND EXISTING MODEL (only active gateways)
    const existingGateway = await gatewayRepository.findOne({
      where: { id, isActive: true },
    });

    if (!existingGateway) {
      throw new NotFoundException(`Gateway with id ${id} not found.`);
    }

    // SOFT DELETE MODEL
    existingGateway.isActive = false;
    existingGateway.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: gatewayRepository,
      entity: existingGateway,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE
    return { data: { message: 'Gateway deleted successfully' } };
  }
}

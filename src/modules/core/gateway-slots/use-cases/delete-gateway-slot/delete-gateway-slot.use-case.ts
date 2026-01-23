import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GatewaySlot } from 'src/modules/core/gateway-slots/entities/gateway-slot.entity';
import { DeleteGatewaySlotDto } from 'src/modules/core/gateway-slots/use-cases/delete-gateway-slot/delete-gateway-slot.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class DeleteGatewaySlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteGatewaySlotDto: DeleteGatewaySlotDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING
    const { id } = deleteGatewaySlotDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY
    const gatewaySlotRepository: Repository<GatewaySlot> =
      await this.repositoryService.getRepository(GatewaySlot);

    // FIND EXISTING MODEL (only active gateway slots)
    const existingGatewaySlot = await gatewaySlotRepository.findOne({
      where: { id, isActive: true },
    });

    if (!existingGatewaySlot) {
      throw new NotFoundException(`Gateway slot with id ${id} not found.`);
    }

    // SOFT DELETE MODEL
    existingGatewaySlot.isActive = false;
    existingGatewaySlot.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: gatewaySlotRepository,
      entity: existingGatewaySlot,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE
    return { data: { message: 'Gateway slot deleted successfully' } };
  }
}

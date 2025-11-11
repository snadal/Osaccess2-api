import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { DeleteGatewaySlotDto } from 'src/modules/core/gateway-slots/use-cases/delete-gateway-slot/delete-gateway-slot.dto';
import { UpdateGatewaySlotUseCase } from 'src/modules/core/gateway-slots/use-cases/update-gateway-slot/update-gateway-slot.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class DeleteGatewaySlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly updateGatewaySlotUseCase: UpdateGatewaySlotUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteGatewaySlotDto: DeleteGatewaySlotDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING
    const { id } = deleteGatewaySlotDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({ id });

    // Prepare update DTO for soft delete
    const updateDto = {
      id,
      isActive: false,
    };

    // Use updateGatewaySlotUseCase to perform the soft delete
    await this.updateGatewaySlotUseCase.execute(updateDto);

    // RESPONSE
    return { data: { message: 'Gateway slot deleted successfully' } };
  }
}

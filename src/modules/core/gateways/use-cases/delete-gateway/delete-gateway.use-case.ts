import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { DeleteGatewayDto } from 'src/modules/core/gateways/use-cases/delete-gateway/delete-gateway.dto';
import { UpdateGatewayUseCase } from 'src/modules/core/gateways/use-cases/update-gateway/update-gateway.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class DeleteGatewayUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly updateGatewayUseCase: UpdateGatewayUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteGatewayDto: DeleteGatewayDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING
    const { id } = deleteGatewayDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({ id });

    // Prepare update DTO for soft delete
    const updateDto = {
      id,
      isActive: false,
    };

    // Use updateGatewayUseCase to perform the soft delete
    await this.updateGatewayUseCase.execute(updateDto);

    // RESPONSE
    return { data: { message: 'Gateway deleted successfully' } };
  }
}

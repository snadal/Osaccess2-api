import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GatewaySlot } from 'src/modules/core/gateway-slots/entities/gateway-slot.entity';
import { CreateGatewaySlotDto } from 'src/modules/core/gateway-slots/use-cases/create-gateway-slot/create-gateway-slot.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class CreateGatewaySlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    createGatewaySlotDto: CreateGatewaySlotDto,
  ): Promise<CommonSingleResponseDto<GatewaySlot>> {
    // INPUT DESTRUCTURING
    const { name, ...rest } = createGatewaySlotDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({
      name,
    });

    // REPOSITORY
    const gatewaySlotRepository: Repository<GatewaySlot> =
      await this.repositoryService.getRepository(GatewaySlot);

    // CONFLICT VALIDATION
    await RepositoryUtils.checkConflictByFieldName({
      repository: gatewaySlotRepository,
      value: name,
      fieldName: 'name',
      logger: this.logger,
    });

    // CREATE MODEL
    const createdGatewaySlotModel = gatewaySlotRepository.create({
      name,
      ...rest,
    });

    // SAVE NEW MODEL TO DATABASE
    const savedGatewaySlot = await RepositoryUtils.save({
      repository: gatewaySlotRepository,
      entity: createdGatewaySlotModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE
    return { data: savedGatewaySlot };
  }
}

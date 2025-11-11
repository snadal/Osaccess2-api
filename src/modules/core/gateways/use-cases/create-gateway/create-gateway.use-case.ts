import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GatewaySlot } from 'src/modules/core/gateway-slots/entities/gateway-slot.entity';
import { GetGatewaySlotUseCase } from 'src/modules/core/gateway-slots/use-cases/get-gateway-slot/get-gateway-slot.use-case';
import { Gateway } from 'src/modules/core/gateways/entities/gateway.entity';
import { CreateGatewayDto } from 'src/modules/core/gateways/use-cases/create-gateway/create-gateway.dto';
import { GetGatewayUseCase } from 'src/modules/core/gateways/use-cases/get-gateway/get-gateway.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class CreateGatewayUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getGatewaySlotUseCase: GetGatewaySlotUseCase,
    private readonly getGatewayUseCase: GetGatewayUseCase,
  ) {}

  async execute(
    createGatewayDto: CreateGatewayDto,
  ): Promise<CommonSingleResponseDto<Gateway>> {
    // INPUT DESTRUCTURING
    const { macAddress, gatewaySlotId } = createGatewayDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({
      macAddress,
      gatewaySlotId,
    });

    // REPOSITORY
    const gatewayRepository: Repository<Gateway> =
      await this.repositoryService.getRepository(Gateway);

    // CONFLICT VALIDATION BY FIELD
    await RepositoryUtils.checkConflictByFieldName({
      repository: gatewayRepository,
      value: macAddress,
      fieldName: 'macAddress',
      logger: this.logger,
    });

    // RELATIONS VALIDATION
    let gatewaySlot: GatewaySlot;
    try {
      const gatewaySlotResponse = await this.getGatewaySlotUseCase.execute({
        id: gatewaySlotId,
      });
      gatewaySlot = gatewaySlotResponse.data;
    } catch (error) {
      this.logger.warn('POST /gateways', error.message);
      throw new NotFoundException(
        `GatewaySlot with id ${gatewaySlotId} not found.`,
      );
    }

    // CONFLICT VALIDATION
    if (gatewaySlot.gateway) {
      throw new ConflictException(
        `GatewaySlot with id ${gatewaySlotId} is already associated with a gateway.`,
      );
    }

    // CREATE MODEL
    const createdGatewayModel = gatewayRepository.create({
      macAddress,
      gatewaySlot: gatewaySlot,
    });

    // SAVE NEW MODEL TO DATABASE
    const savedGateway = await RepositoryUtils.save({
      repository: gatewayRepository,
      entity: createdGatewayModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE
    return { data: savedGateway };
  }
}

import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GatewaySlot } from 'src/modules/core/gateway-slots/entities/gateway-slot.entity';
import { GetGatewaySlotUseCase } from 'src/modules/core/gateway-slots/use-cases/get-gateway-slot/get-gateway-slot.use-case';
import { UpdateGatewaySlotDto } from 'src/modules/core/gateway-slots/use-cases/update-gateway-slot/update-gateway-slot.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable()
export class UpdateGatewaySlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getGatewaySlotUseCase: GetGatewaySlotUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateGatewaySlotDto: UpdateGatewaySlotDto,
  ): Promise<CommonSingleResponseDto<GatewaySlot>> {
    // INPUT DESTRUCTURE
    const { id } = updateGatewaySlotDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING GATEWAY-SLOT
    let existingGatewaySlot: GatewaySlot;
    try {
      const response = await this.getGatewaySlotUseCase.execute({ id });
      existingGatewaySlot = response.data;
    } catch (error) {
      this.logger.warn('PUT /gateway-slots', error.message);
      throw new NotFoundException(`Gateway slot not found.`);
    }

    // VALIDATE ISACTIVE STATE
    if (
      updateGatewaySlotDto.isActive !== undefined &&
      existingGatewaySlot.isActive === updateGatewaySlotDto.isActive
    ) {
      throw new BadRequestException(
        `Gateway slot is already ${updateGatewaySlotDto.isActive ? 'active' : 'inactive'}.`,
      );
    }

    // NAME CONFLICT VALIDATION
    if (
      updateGatewaySlotDto.name &&
      updateGatewaySlotDto.name !== existingGatewaySlot.name
    ) {
      try {
        await RepositoryUtils.checkConflictByFieldName({
          repository: await this.repositoryService.getRepository(GatewaySlot),
          value: updateGatewaySlotDto.name,
          fieldName: 'name',
          logger: this.logger,
        });
      } catch (error) {
        if (error instanceof ConflictException) {
          throw new ConflictException(
            `GatewaySlot with name ${updateGatewaySlotDto.name} already exists.`,
          );
        }
        throw error;
      }
    }

    // CHECK THAT THERE IS DATA TO UPDATE
    const { id: _, ...updateData } = updateGatewaySlotDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingGatewaySlot,
      };
    }

    // REPOSITORY
    const gatewaySlotRepository: Repository<GatewaySlot> =
      await this.repositoryService.getRepository(GatewaySlot);

    // UPDATE
    const updatedGatewaySlot = await RepositoryUtils.save({
      repository: gatewaySlotRepository,
      entity: {
        ...existingGatewaySlot,
        ...updateGatewaySlotDto,
      } as GatewaySlot,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE
    return {
      data: updatedGatewaySlot,
    };
  }
}

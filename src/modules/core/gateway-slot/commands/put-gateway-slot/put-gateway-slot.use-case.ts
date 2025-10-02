import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';
import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { GetGatewaySlotUseCase } from '../../queries/get-gateway-slot/get-gateway-slot.use-case';
import { PutGatewaySlotDto } from './put-gateway-slot.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class PutGatewaySlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getGatewaySlotUseCase: GetGatewaySlotUseCase,
  ) {}

  async execute(
    putGatewaySlotDto: PutGatewaySlotDto,
  ): Promise<{ data: GatewaySlot }> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putGatewaySlotDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id.`,
        );
      }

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

      if (updateData.isActive !== undefined) {
        if (updateData.isActive === existingGatewaySlot.isActive) {
          throw new BadRequestException(
            `Gateway slot is already ${updateData.isActive ? 'active' : 'inactive'}.`,
          );
        }
      }

      // NAME CONFLICT VALIDATION

      if (updateData.name && updateData.name !== existingGatewaySlot.name) {
        try {
          const response = await this.getGatewaySlotUseCase.execute({
            name: updateData.name,
          });
          const existingGatewaySlotByName = response.data;

          if (existingGatewaySlotByName) {
            throw new ConflictException(
              `GatewaySlot with name ${updateData.name} already exists.`,
            );
          }
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('PUT /gateway-slots', error.message);
            throw new ConflictException(
              `GatewaySlot with name ${updateData.name} already exists.`,
            );
          }
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(`No data was provided for updating.`);
      }

      // REPOSITORY

      const gatewaySlotRepository: Repository<GatewaySlot> =
        await this.repositoryService.getRepository(GatewaySlot);

      // UPDATE

      const updatedGatewaySlot = await gatewaySlotRepository.save({
        ...existingGatewaySlot,
        ...updateData,
      } as GatewaySlot);

      // RESPONSE

      return { data: updatedGatewaySlot };
    } catch (error) {
      throw error;
    }
  }
}

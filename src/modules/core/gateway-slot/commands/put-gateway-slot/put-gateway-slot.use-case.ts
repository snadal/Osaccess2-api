import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { GetGatewaySlotUseCase } from '../../queries/get-gateway-slot/get-gateway-slot.use-case';
import { PutGatewaySlotDto } from './put-gateway-slot.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable()
export class PutGatewaySlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getGatewaySlotUseCase: GetGatewaySlotUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putGatewaySlotDto: PutGatewaySlotDto): Promise<GatewaySlot> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putGatewaySlotDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id ${this.request.requestId}`,
        );
      }

      // GET EXISTING GATEWAY-SLOT

      let existingGatewaySlot: GatewaySlot;
      try {
        existingGatewaySlot = await this.getGatewaySlotUseCase.execute({ id });
      } catch (error) {
        this.logger.warn('PUT /gateway-slots', error.message);
        throw new NotFoundException(
          `GatewaySlot with ID ${id} not found. ${this.request.requestId} `,
        );
      }

      // NAME CONFLICT VALIDATION

      if (updateData.name && updateData.name !== existingGatewaySlot.name) {
        try {
          await this.getGatewaySlotUseCase.execute({ name: updateData.name });
          throw new ConflictException(
            `GatewaySlot with name ${updateData.name} already exists. ${this.request.requestId}`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('PUT /gateway-slots', error.message);
            throw new ConflictException(
              `GatewaySlot with name ${updateData.name} already exists. ${this.request.requestId}`,
            );
          }
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(
          `No data was provided for updating. ${this.request.requestId}`,
        );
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

      return updatedGatewaySlot;
    } catch (error) {
      throw error;
    }
  }
}

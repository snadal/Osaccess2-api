import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { DeleteGatewaySlotDto } from './delete-gateway-slot.dto';
import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { GetGatewaySlotUseCase } from '../../queries/get-gateway-slot/get-gateway-slot.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class DeleteGatewaySlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getGatewaySlotUseCase: GetGatewaySlotUseCase,
  ) {}

  async execute(
    deleteGatewaySlotDto: DeleteGatewaySlotDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteGatewaySlotDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Gateway slot ID is required.');
      }

      // REPOSITORIES

      const gatewaySlotRepository: Repository<GatewaySlot> =
        await this.repositoryService.getRepository(GatewaySlot);

      // VALIDATE GATEWAY SLOT EXISTS

      const response = await this.getGatewaySlotUseCase.execute({
        id,
      });

      const gatewaySlot = response.data;

      if (!gatewaySlot) {
        throw new NotFoundException(
          `GatewaySlot with id ${id} not found or already deleted.`,
        );
      }

      // UPDATE

      gatewaySlot.isActive = false;

      // SAVE

      await gatewaySlotRepository.save(gatewaySlot);

      // RESPONSE

      return {
        message: `GatewaySlot with id ${id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /gateway-slots', error.message);
      throw error;
    }
  }
}

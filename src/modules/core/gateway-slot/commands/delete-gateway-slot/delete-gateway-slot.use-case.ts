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
import { Gateway } from 'src/modules/core/gateway/entities/gateway.entity';
import { GetGatewaySlotUseCase } from '../../queries/get-gateway-slot/get-gateway-slot.use-case';
import { GATEWAY_SLOT_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class DeleteGatewaySlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getGatewaySlotUseCase: GetGatewaySlotUseCase,
  ) {}

  async execute(
    deleteGatewaySlotDto: DeleteGatewaySlotDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id, cascade = true } = deleteGatewaySlotDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Gateway slot ID is required.');
      }

      // REPOSITORIES

      const gatewaySlotRepository: Repository<GatewaySlot> =
        await this.repositoryService.getRepository(GatewaySlot);

      const gatewayRepository: Repository<Gateway> =
        await this.repositoryService.getRepository(Gateway);

      // VALIDATE GATEWAY SLOT EXISTS

      const gatewaySlot = await this.getGatewaySlotUseCase.execute({
        id,
        include: [GATEWAY_SLOT_ENTITY_INCLUDE_ENUM.GATATEWAY],
      });

      if (!gatewaySlot) {
        throw new NotFoundException(
          `GatewaySlot with id ${id} not found or already deleted. ${this.request.requestId}`,
        );
      }

      // SOFT DELETE GATEWAY SLOT

      gatewaySlot.isActive = false;
      await gatewaySlotRepository.save(gatewaySlot);

      // CASCADE DELETE RELATED ENTITIES

      if (cascade && gatewaySlot.gateway) {
        // Soft delete the associated gateway
        const gateway = await gatewayRepository.findOne({
          where: { id: gatewaySlot.gateway.id, isActive: true },
        });

        if (gateway) {
          gateway.isActive = false;
          await gatewayRepository.save(gateway);
        }
      }

      // RESPONSE

      return {
        message: `GatewaySlot with id ${id} has been successfully deleted${cascade ? ' along with its related entities' : ''}.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /gateway-slots', error.message);
      throw error;
    }
  }
}

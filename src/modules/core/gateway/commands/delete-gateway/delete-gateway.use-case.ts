import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { DeleteGatewayDto } from './delete-gateway.dto';
import { Gateway } from '../../entities/gateway.entity';
import { GatewaySlot } from 'src/modules/core/gateway-slot/entities/gateway-slot.entity';
import { GetGatewayUseCase } from '../../queries/get-geteway/get-gateway.use-case';
import { GATEWAY_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class DeleteGatewayUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getGatewayUseCase: GetGatewayUseCase,
  ) {}

  async execute(
    deleteGatewayDto: DeleteGatewayDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id, cascade = true } = deleteGatewayDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `Gateway ID is required. ${this.request.requestId}`,
        );
      }

      // REPOSITORIES

      const gatewayRepository: Repository<Gateway> =
        await this.repositoryService.getRepository(Gateway);

      const gatewaySlotRepository: Repository<GatewaySlot> =
        await this.repositoryService.getRepository(GatewaySlot);

      // VALIDATE GATEWAY EXISTS

      const gateway = await this.getGatewayUseCase.execute({
        id,
        include: [GATEWAY_ENTITY_INCLUDE_ENUM.GATATEWAY_SLOT],
      });

      if (!gateway) {
        throw new NotFoundException(
          `Gateway with id ${id} not found or already deleted. ${this.request.requestId}`,
        );
      }

      // SOFT DELETE GATEWAY

      gateway.isActive = false;
      await gatewayRepository.save(gateway);

      // CASCADE DELETE RELATED ENTITIES

      if (cascade && gateway.gatewaySlot) {
        // Soft delete the associated gateway slot
        const gatewaySlot = await gatewaySlotRepository.findOne({
          where: { id: gateway.gatewaySlot.id, isActive: true },
        });

        if (gatewaySlot) {
          gatewaySlot.isActive = false;
          await gatewaySlotRepository.save(gatewaySlot);
        }
      }

      // RESPONSE

      return {
        message: `Gateway with id ${id} has been successfully deleted${cascade ? ' along with its related entities' : ''}.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /gateways', error.message);
      throw error;
    }
  }
}

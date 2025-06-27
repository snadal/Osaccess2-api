import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { DeleteGatewayDto } from './delete-gateway.dto';
import { Gateway } from '../../entities/gateway.entity';
import { GatewaySlot } from 'src/modules/core/gateway-slot/entities/gateway-slot.entity';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';
import { GetGatewayUseCase } from '../../queries/get-geteway/get-gateway.use-case';
import { GATEWAY_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class DeleteGatewayUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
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
        throw new BadRequestException('Gateway ID is required.');
      }

      // REPOSITORIES

      const gatewayRepository: Repository<Gateway> =
        await this.tenantRepositoryService.getRepository(Gateway);

      const gatewaySlotRepository: Repository<GatewaySlot> =
        await this.tenantRepositoryService.getRepository(GatewaySlot);

      // VALIDATE GATEWAY EXISTS

      const gateway = await this.getGatewayUseCase.execute({
        id,
        include: [GATEWAY_ENTITY_INCLUDE_ENUM.GATATEWAY_SLOT],
      });

      if (!gateway) {
        throw new NotFoundException(
          `Gateway with id ${id} not found or already deleted.`,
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

import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { DeleteGatewaySlotDto } from './delete-gateway-slot.dto';
import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { Gateway } from 'src/modules/core/gateway/entities/gateway.entity';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';
import { GetGatewaySlotUseCase } from '../../queries/get-gateway-slot/get-gateway-slot.use-case';
import { GATEWAY_SLOT_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class DeleteGatewaySlotUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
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
        await this.tenantRepositoryService.getRepository(GatewaySlot);

      const gatewayRepository: Repository<Gateway> =
        await this.tenantRepositoryService.getRepository(Gateway);

      // VALIDATE GATEWAY SLOT EXISTS

      const gatewaySlot = await this.getGatewaySlotUseCase.execute({
        id,
        include: [GATEWAY_SLOT_ENTITY_INCLUDE_ENUM.GATATEWAY],
      });

      if (!gatewaySlot) {
        throw new NotFoundException(
          `GatewaySlot with id ${id} not found or already deleted.`,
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

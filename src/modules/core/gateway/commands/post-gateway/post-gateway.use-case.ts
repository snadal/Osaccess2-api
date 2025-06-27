import {
  Injectable,
  Scope,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { PostGatewayDto } from './post-gateway.dto';
import { Gateway } from '../../entities/gateway.entity';
import { GatewaySlot } from 'src/modules/core/gateway-slot/entities/gateway-slot.entity';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PostGatewayUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
  ) {}

  async execute(postGatewayDto: PostGatewayDto): Promise<Gateway> {
    try {
      // INPUT DESTRUCTURE
      const { macAddress, gatewaySlotId } = postGatewayDto;

      // INPUT VALIDATION
      if (!macAddress) {
        throw new BadRequestException('MAC address is required.');
      }

      if (!gatewaySlotId) {
        throw new BadRequestException('Gateway slot ID is required.');
      }

      // REPOSITORIES
      const gatewayRepository: Repository<Gateway> =
        await this.tenantRepositoryService.getRepository(Gateway);

      const gatewaySlotRepository: Repository<GatewaySlot> =
        await this.tenantRepositoryService.getRepository(GatewaySlot); // NOTA : Eliminar  permanente.

      // VALIDATE GATEWAY SLOT EXISTS
      const gatewaySlot = await gatewaySlotRepository.findOne({
        // NOTA : usar el use case de get gatewayslot
        where: { id: gatewaySlotId },
      });

      if (!gatewaySlot) {
        throw new NotFoundException(
          `GatewaySlot with id ${gatewaySlotId} not found.`,
        );
      }

      // CHECK IF GATEWAY SLOT IS ALREADY ASSOCIATED WITH A GATEWAY
      if (gatewaySlot.gateway) {
        throw new ConflictException(
          `GatewaySlot with id ${gatewaySlotId} is already associated with a gateway.`,
        );
      }

      // CHECK IF MAC ADDRESS ALREADY EXISTS
      const existingGateway = await gatewayRepository.findOne({
        // NOTA : // NOTA : usar el use case de get gateway
        where: { macAddress },
      });

      if (existingGateway) {
        throw new ConflictException(
          `Gateway with MAC address ${macAddress} already exists.`,
        );
      }

      // CREATE GATEWAY MODEL
      const createGatewayModel = gatewayRepository.create({
        // created geteway  model // NOTA : hacer createdGatewayModel
        macAddress,
        gatewaySlot: gatewaySlot,
      });

      // SAVE TO DATABASE
      const savedGateway = await gatewayRepository.save(createGatewayModel);

      // RESPONSE
      return savedGateway;
    } catch (error) {
      this.logger.warn('POST /gateways', error.message);
      throw error;
    }
  }
}


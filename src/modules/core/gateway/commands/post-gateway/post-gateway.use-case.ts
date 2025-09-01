import {
  Injectable,
  Scope,
  BadRequestException,
  NotFoundException,
  ConflictException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { PostGatewayDto } from './post-gateway.dto';
import { Gateway } from '../../entities/gateway.entity';
import { GatewaySlot } from 'src/modules/core/gateway-slot/entities/gateway-slot.entity';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class PostGatewayUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(postGatewayDto: PostGatewayDto): Promise<Gateway> {
    try {
      // INPUT DESTRUCTURE
      const { macAddress, gatewaySlotId } = postGatewayDto;

      // INPUT VALIDATION
      if (!macAddress) {
        throw new BadRequestException(
          `MAC address is required. ${this.request.requestId}`,
        );
      }

      if (!gatewaySlotId) {
        throw new BadRequestException(
          `Gateway slot ID is required.${this.request.requestId}`,
        );
      }

      // REPOSITORIES
      const gatewayRepository: Repository<Gateway> =
        await this.repositoryService.getRepository(Gateway);

      // NOTA : usar el use case de get gatewayslot
      const gatewaySlotRepository: Repository<GatewaySlot> =
        await this.repositoryService.getRepository(GatewaySlot);

      // VALIDATE GATEWAY SLOT EXISTS
      const gatewaySlot = await gatewaySlotRepository.findOne({
        where: { id: gatewaySlotId },
      });

      if (!gatewaySlot) {
        throw new NotFoundException(
          `GatewaySlot with id ${gatewaySlotId} not found. ${this.request.requestId}`,
        );
      }

      // CHECK IF GATEWAY SLOT IS ALREADY ASSOCIATED WITH A GATEWAY
      if (gatewaySlot.gateway) {
        throw new ConflictException(
          `GatewaySlot with id ${gatewaySlotId} is already associated with a gateway. ${this.request.requestId}`,
        );
      }

      // CHECK IF MAC ADDRESS ALREADY EXISTS
      const existingGateway = await gatewayRepository.findOne({
        // NOTA : // NOTA : usar el use case de get gateway
        where: { macAddress },
      });

      if (existingGateway) {
        throw new ConflictException(
          `Gateway with MAC address ${macAddress} already exists. ${this.request.requestId}`,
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

import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { PostGatewayDto } from 'src/modules/core/gateway/commands/post-gateway/post-gateway.dto';
import { Gateway } from 'src/modules/core/gateway/entities/gateway.entity';
import { GetGatewayUseCase } from 'src/modules/core/gateway/queries/get-gateway/get-gateway.use-case';
import { GatewaySlot } from 'src/modules/core/gateway-slot/entities/gateway-slot.entity';
import { GetGatewaySlotUseCase } from 'src/modules/core/gateway-slot/queries/get-gateway-slot/get-gateway-slot.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class PostGatewayUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getGatewaySlotUseCase: GetGatewaySlotUseCase,
    private readonly getGatewayUseCase: GetGatewayUseCase,
  ) {}

  async execute(postGatewayDto: PostGatewayDto): Promise<{ data: Gateway }> {
    try {
      // INPUT DESTRUCTURE
      const { macAddress, gatewaySlotId } = postGatewayDto;

      // INPUT VALIDATION
      if (!macAddress) {
        throw new BadRequestException(`MAC address is required.`);
      }
      if (!gatewaySlotId) {
        throw new BadRequestException(`Gateway slot ID is required.`);
      }

      // CONFLICT VALIDATION

      const response = await this.getGatewayUseCase.execute({
        macAddress,
      });

      const existingGateway = response.data;
      if (existingGateway) {
        throw new ConflictException(
          `Gateway with MAC address ${macAddress} already exists.`,
        );
      }

      // RELATIONS VALIDATION

      let gatewaySlot: GatewaySlot | null = null;

      try {
        const gatewaySlotResponse = await this.getGatewaySlotUseCase.execute({
          id: gatewaySlotId,
        });
        gatewaySlot = gatewaySlotResponse.data;
      } catch (error) {
        if (error instanceof NotFoundException) {
          throw new NotFoundException(
            `GatewaySlot with id ${gatewaySlotId} not found.`,
          );
        }
      }
      if (!gatewaySlot) {
        throw new NotFoundException(
          `GatewaySlot with id ${gatewaySlotId} not found.`,
        );
      }

      // CONFLICT VALIDATION
      if (gatewaySlot.gateway) {
        throw new ConflictException(
          `GatewaySlot with id ${gatewaySlotId} is already associated with a gateway. `,
        );
      }

      // REPOSITORY

      const gatewayRepository: Repository<Gateway> =
        await this.repositoryService.getRepository(Gateway);

      // CREATE MODEL

      const createGatewayModel = gatewayRepository.create({
        macAddress,
        gatewaySlot: gatewaySlot,
      });

      // SAVE TO DATABASE

      const savedGateway = await gatewayRepository.save(createGatewayModel);

      // RESPONSE

      return { data: savedGateway };
    } catch (error) {
      this.logger.warn('POST /gateways', error.message);
      throw error;
    }
  }
}

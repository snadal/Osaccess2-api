import {
  ConflictException,
  Inject,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { PostGatewaySlotDto } from 'src/modules/core/gateway-slot/commands/post-gateway-slot/post-gateway-slot.dto';
import { GatewaySlot } from 'src/modules/core/gateway-slot/entities/gateway-slot.entity';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class PostGatewaySlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    postGatewaySlotDto: PostGatewaySlotDto,
  ): Promise<{ data: GatewaySlot }> {
    try {
      // INPUT DESTRUCTURE
      const { name, description } = postGatewaySlotDto;

      // INPUT VALIDATION
      if (!name) {
        throw new UnprocessableEntityException(
          'Missing required fields. Please provide name.',
        );
      }

      // CONFLICT VALIDATION - Check if gateway slot with same name already exists
      const gatewaySlotRepository: Repository<GatewaySlot> =
        await this.repositoryService.getRepository(GatewaySlot);

      const existingGatewaySlot = await gatewaySlotRepository.findOne({
        where: { name },
      });
      if (existingGatewaySlot) {
        throw new ConflictException(
          `GatewaySlot with name ${name} already exists.`,
        );
      }

      // CREATE MODEL
      const createdGatewaySlotModel = gatewaySlotRepository.create({
        name,
        description,
      });

      // SAVE MODEL TO DATABASE
      const savedGatewaySlot = await gatewaySlotRepository.save(
        createdGatewaySlotModel,
      );

      // RESPONSE
      return { data: savedGatewaySlot };
    } catch (error) {
      this.logger.warn('POST /gateway-slots', error.message);
      throw error;
    }
  }
}

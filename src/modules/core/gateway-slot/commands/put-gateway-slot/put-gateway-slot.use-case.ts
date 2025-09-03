import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { GetGatewaySlotUseCase } from '../../queries/get-gateway-slot/get-gateway-slot.use-case';
import { PutGatewaySlotDto } from './put-gateway-slot.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PutGatewaySlotUseCase {
  constructor(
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
        throw new BadRequestException('Missing required ID field');
      }

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException('No data provided for update');
      }

      // GET EXISTING GATEWAY-SLOT

      let existingGatewaySlot: GatewaySlot = null;

      try {
        existingGatewaySlot = await this.getGatewaySlotUseCase.execute({ id });
      } catch (error) {
        if (error instanceof NotFoundException) {
          this.logger.warn('PUT /gateway-slots', `GatewaySlot with ID ${id} not found`);
          throw new UnprocessableEntityException(
            `GatewaySlot with ID ${id} not found.`,
          );
        }
        throw error;
      }

      if (!existingGatewaySlot) {
        throw new UnprocessableEntityException(
          'The provided gateway-slot must exist and be of the correct type.',
        );
      }

      // CONFLICT VALIDATION

      if (updateData.name && updateData.name !== existingGatewaySlot.name) {
        try {
          await this.getGatewaySlotUseCase.execute({ name: updateData.name });
          throw new ConflictException(
            `GatewaySlot with name ${updateData.name} already exists.`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('PUT /gateway-slots', error.message);
            throw new UnprocessableEntityException(
              `GatewaySlot with name ${updateData.name} already exists.`,
            );
          }
        }
      }

      // REPOSITORY

      const gatewaySlotRepository: Repository<GatewaySlot> =
        await this.repositoryService.getRepository(GatewaySlot);

      // UPDATE MODEL

      const updatedGatewaySlotModel = {
        ...existingGatewaySlot,
        ...updateData,
      };

      // SAVE MODEL TO DATABASE

      const savedGatewaySlot = await gatewaySlotRepository.save(updatedGatewaySlotModel as GatewaySlot);

      // RESPONSE

      return savedGatewaySlot;
    } catch (error) {
      throw error;
    }
  }
}

import {
  Injectable,
  ConflictException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { PostGatewaySlotDto } from './post-gateway-slot.dto';
import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PostGatewaySlotUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
  ) {}

  async execute(postGatewaySlotDto: PostGatewaySlotDto): Promise<GatewaySlot> {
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
        await this.tenantRepositoryService.getRepository(GatewaySlot);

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
      return savedGatewaySlot;
    } catch (error) {
      this.logger.warn('POST /gateway-slots', error.message);
      throw error;
    }
  }
}

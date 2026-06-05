import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';
import { GatewayOmnilockSyncService } from 'src/modules/core/facilities/devices/gateways/services/gateway-omnilock-sync.service';
import { GetGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/get-gateway/get-gateway.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { SyncGatewayOmnilockDto } from './sync-gateway-omnilock.dto';

@Injectable({ scope: Scope.REQUEST })
export class SyncGatewayOmnilockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getGatewayUseCase: GetGatewayUseCase,
    private readonly gatewayOmnilockSyncService: GatewayOmnilockSyncService,
  ) {}

  async execute(
    syncGatewayOmnilockDto: SyncGatewayOmnilockDto,
  ): Promise<{ data: Gateway }> {
    const { id } = syncGatewayOmnilockDto;

    if (!id) {
      throw new BadRequestException(
        'Gateway id must be provided to sync Omnilock status.',
      );
    }

    let existingGateway: Gateway;
    try {
      const response = await this.getGatewayUseCase.execute({ id });
      existingGateway = response.data;
    } catch (error) {
      this.logger.warn('POST /gateways/:id/sync-omnilock', error.message);
      throw new NotFoundException('Gateway not found.');
    }

    const updatedGateway = await this.gatewayOmnilockSyncService.syncGateway(
      existingGateway,
    );

    return { data: updatedGateway };
  }
}

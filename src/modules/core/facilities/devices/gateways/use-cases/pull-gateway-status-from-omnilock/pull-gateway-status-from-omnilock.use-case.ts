import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';
import { GatewayOmnilockPullStatusService } from 'src/modules/core/facilities/devices/gateways/services/gateway-omnilock-pull-status.service';
import { GetGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/get-gateway/get-gateway.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { PullGatewayStatusFromOmnilockDto } from './pull-gateway-status-from-omnilock.dto';

@Injectable({ scope: Scope.REQUEST })
export class PullGatewayStatusFromOmnilockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getGatewayUseCase: GetGatewayUseCase,
    private readonly gatewayOmnilockPullStatusService: GatewayOmnilockPullStatusService,
  ) {}

  async execute(
    pullGatewayStatusFromOmnilockDto: PullGatewayStatusFromOmnilockDto,
  ): Promise<{ data: Gateway }> {
    const { id } = pullGatewayStatusFromOmnilockDto;

    if (!id) {
      throw new BadRequestException(
        'Gateway id must be provided to pull Omnilock status.',
      );
    }

    let existingGateway: Gateway;
    try {
      const response = await this.getGatewayUseCase.execute({ id });
      existingGateway = response.data;
    } catch (error) {
      this.logger.warn(
        'POST /gateways/:id/pull-status-from-omnilock',
        error.message,
      );
      throw new NotFoundException('Gateway not found.');
    }

    const updatedGateway =
      await this.gatewayOmnilockPullStatusService.pullStatus(existingGateway);

    return { data: updatedGateway };
  }
}

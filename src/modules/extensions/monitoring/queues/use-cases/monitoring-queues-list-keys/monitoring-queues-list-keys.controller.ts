import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { MonitoringQueuesListKeysDto } from './monitoring-queues-list-keys.dto';
import { MonitoringQueuesListKeysUseCase } from './monitoring-queues-list-keys.use-case';

@SwaggerDecorator('Extensions - Monitoring')
@Controller()
export class MonitoringQueuesListKeysController {
  constructor(
    private readonly monitoringQueuesListKeysUseCase: MonitoringQueuesListKeysUseCase,
  ) {}

  @Get('extensions/monitoring/queues/keys')
  @Version('1')
  @ApiOperation({
    summary: 'List monitoring queues keys with jobs',
  })
  async listKeys(
    @Query() dto: MonitoringQueuesListKeysDto,
  ): Promise<CommonListResponseDto<Key>> {
    return await this.monitoringQueuesListKeysUseCase.execute(dto);
  }
}

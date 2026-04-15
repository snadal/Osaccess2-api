import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { MonitoringQueuesListAccessKeysDto } from './monitoring-queues-list-access-keys.dto';
import { MonitoringQueuesListAccessKeysUseCase } from './monitoring-queues-list-access-keys.use-case';

@SwaggerDecorator('Extensions - Monitoring')
@Controller()
export class MonitoringQueuesListAccessKeysController {
  constructor(
    private readonly monitoringQueuesListAccessKeysUseCase: MonitoringQueuesListAccessKeysUseCase,
  ) {}

  @Get('extensions/monitoring/queues/access-keys')
  @Version('1')
  @ApiOperation({
    summary:
      'List monitoring queues access-keys with access-provisioning-tasks',
  })
  async listAccessKeys(
    @Query() dto: MonitoringQueuesListAccessKeysDto,
  ): Promise<CommonListResponseDto<AccessKey>> {
    return await this.monitoringQueuesListAccessKeysUseCase.execute(dto);
  }
}

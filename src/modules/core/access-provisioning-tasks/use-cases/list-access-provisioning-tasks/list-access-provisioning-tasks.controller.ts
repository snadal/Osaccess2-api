import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { AccessProvisioningTask } from '../../entities/access-provisioning-task.entity';
import { ListAccessProvisioningTasksDto } from './list-access-provisioning-tasks.dto';
import { ListAccessProvisioningTasksUseCase } from './list-access-provisioning-tasks.use-case';

@SwaggerDecorator('Core - AccessProvisioningTasks')
@Controller()
export class ListAccessProvisioningTasksController {
  constructor(
    private readonly listAccessProvisioningTasksUseCase: ListAccessProvisioningTasksUseCase,
  ) {}

  @Get('access-provisioning-tasks')
  @Version('1')
  @ApiOperation({
    summary: 'Get access-provisioning-task list',
  })
  async listAccessProvisioningTasks(
    @Query() listAccessProvisioningTasksDto: ListAccessProvisioningTasksDto,
  ): Promise<CommonListResponseDto<AccessProvisioningTask>> {
    return this.listAccessProvisioningTasksUseCase.execute(
      listAccessProvisioningTasksDto,
    );
  }
}

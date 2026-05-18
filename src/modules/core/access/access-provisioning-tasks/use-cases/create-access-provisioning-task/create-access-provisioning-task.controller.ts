import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessProvisioningTask } from '../../entities/access-provisioning-task.entity';
import { CreateAccessProvisioningTaskDto } from './create-access-provisioning-task.dto';
import { CreateAccessProvisioningTaskUseCase } from './create-access-provisioning-task.use-case';

@SwaggerDecorator('Core - AccessProvisioningTasks')
@Controller()
export class CreateAccessProvisioningTaskController {
  constructor(
    private readonly createAccessProvisioningTaskUseCase: CreateAccessProvisioningTaskUseCase,
  ) {}

  @Post('access-provisioning-tasks')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create access-provisioning-task',
  })
  async createAccessProvisioningTask(
    @Body() createAccessProvisioningTaskDto: CreateAccessProvisioningTaskDto,
  ): Promise<CommonSingleResponseDto<AccessProvisioningTask>> {
    return await this.createAccessProvisioningTaskUseCase.execute(
      createAccessProvisioningTaskDto,
    );
  }
}

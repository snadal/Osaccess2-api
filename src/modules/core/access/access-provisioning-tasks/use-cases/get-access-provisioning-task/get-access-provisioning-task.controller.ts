import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessProvisioningTask } from '../../entities/access-provisioning-task.entity';
import { GetAccessProvisioningTaskDto } from './get-access-provisioning-task.dto';
import { GetAccessProvisioningTaskUseCase } from './get-access-provisioning-task.use-case';

@SwaggerDecorator('Core - AccessProvisioningTasks')
@Controller()
export class GetAccessProvisioningTaskController {
  constructor(
    private readonly getAccessProvisioningTaskUseCase: GetAccessProvisioningTaskUseCase,
  ) {}

  @Get('access-provisioning-tasks/:id')
  @Version('1')
  @ApiOperation({ summary: 'Get access-provisioning-task by ID' })
  async getAccessProvisioningTaskById(
    @Param('id') id: number,
    @Query() getAccessProvisioningTaskDto: GetAccessProvisioningTaskDto,
  ): Promise<CommonSingleResponseDto<AccessProvisioningTask>> {
    getAccessProvisioningTaskDto.id = Number(id);
    return await this.getAccessProvisioningTaskUseCase.execute(
      getAccessProvisioningTaskDto,
    );
  }
}

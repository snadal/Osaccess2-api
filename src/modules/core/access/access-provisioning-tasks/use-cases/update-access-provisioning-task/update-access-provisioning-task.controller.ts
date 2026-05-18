import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessProvisioningTask } from '../../entities/access-provisioning-task.entity';
import { UpdateAccessProvisioningTaskDto } from './update-access-provisioning-task.dto';
import { UpdateAccessProvisioningTaskUseCase } from './update-access-provisioning-task.use-case';

@SwaggerDecorator('Core - AccessProvisioningTasks')
@Controller()
export class UpdateAccessProvisioningTaskController {
  constructor(
    private readonly updateAccessProvisioningTaskUseCase: UpdateAccessProvisioningTaskUseCase,
  ) {}

  @Put('access-provisioning-tasks/:id')
  @Version('1')
  @RequireRights('staff.users.update')
  @ApiOperation({
    summary: 'Update access-provisioning-task by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateAccessProvisioningTaskById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAccessProvisioningTaskDto: UpdateAccessProvisioningTaskDto,
  ): Promise<CommonSingleResponseDto<AccessProvisioningTask>> {
    updateAccessProvisioningTaskDto.id = id;
    return await this.updateAccessProvisioningTaskUseCase.execute(
      updateAccessProvisioningTaskDto,
    );
  }
}

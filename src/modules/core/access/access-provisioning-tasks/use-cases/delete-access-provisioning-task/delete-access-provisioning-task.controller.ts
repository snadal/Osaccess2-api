import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteAccessProvisioningTaskUseCase } from './delete-access-provisioning-task.use-case';

@SwaggerDecorator('Core - AccessProvisioningTasks')
@Controller()
export class DeleteAccessProvisioningTaskController {
  constructor(
    private readonly deleteAccessProvisioningTaskUseCase: DeleteAccessProvisioningTaskUseCase,
  ) {}

  @Delete('access-provisioning-tasks/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete access-provisioning-task by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessProvisioningTask(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteAccessProvisioningTaskDto = { id };
    return await this.deleteAccessProvisioningTaskUseCase.execute(
      deleteAccessProvisioningTaskDto,
    );
  }
}

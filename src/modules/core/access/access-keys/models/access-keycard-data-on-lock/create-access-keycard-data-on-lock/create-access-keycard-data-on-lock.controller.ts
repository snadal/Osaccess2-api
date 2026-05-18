import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CreateAccessKeycardDataOnLockDto } from './create-access-keycard-data-on-lock.dto';
import { CreateAccessKeycardDataOnLockUseCase } from './create-access-keycard-data-on-lock.use-case';

@SwaggerDecorator('Core - AccessKeys - AccessKeycard Data On Lock')
@Controller()
export class CreateAccessKeycardDataOnLockController {
  constructor(
    private readonly createAccessKeycardDataOnLockUseCase: CreateAccessKeycardDataOnLockUseCase,
  ) {}

  @Post('access-keys/access-keycard-data-on-lock')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create AccessKeycard Data On Lock',
    description:
      'Registers access-keycard data on an Omnilock lock via the Omnilock integration',
  })
  async createAccessKeycardDataOnLock(
    @Body() createAccessKeycardDataOnLockDto: CreateAccessKeycardDataOnLockDto,
  ): Promise<any> {
    return await this.createAccessKeycardDataOnLockUseCase.execute(
      createAccessKeycardDataOnLockDto,
    );
  }
}

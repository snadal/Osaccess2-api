import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CreateKeycardOnlineDto } from './create-keycard-online.dto';
import { CreateKeycardOnlineUseCase } from './create-keycard-online.use-case';

@SwaggerDecorator('Core - AccessKeys - Keycard Online')
@Controller()
export class CreateKeycardOnlineController {
  constructor(
    private readonly createKeycardOnlineUseCase: CreateKeycardOnlineUseCase,
  ) {}

  @Post('access-keys/keycard-online')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create Keycard Online',
    description:
      'Registers keycard data on an Omnilock lock via the Omnilock integration',
  })
  async createKeycardOnline(
    @Body() createKeycardOnlineDto: CreateKeycardOnlineDto,
  ): Promise<any> {
    return await this.createKeycardOnlineUseCase.execute(
      createKeycardOnlineDto,
    );
  }
}

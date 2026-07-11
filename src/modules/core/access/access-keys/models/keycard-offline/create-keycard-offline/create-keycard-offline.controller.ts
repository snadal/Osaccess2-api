import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CreateKeycardOfflineDto } from './create-keycard-offline.dto';
import { CreateKeycardOfflineUseCase } from './create-keycard-offline.use-case';

@SwaggerDecorator('Core - AccessKeys - Keycard Offline')
@Controller()
export class CreateKeycardOfflineController {
  constructor(
    private readonly createKeycardOfflineUseCase: CreateKeycardOfflineUseCase,
  ) {}

  @Post('access-keys/keycard-offline')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create Keycard Offline',
    description:
      'Generates UPSM params to write keycard data on a physical IC card',
  })
  async createKeycardOffline(
    @Body() createKeycardOfflineDto: CreateKeycardOfflineDto,
  ): Promise<any> {
    return await this.createKeycardOfflineUseCase.execute(
      createKeycardOfflineDto,
    );
  }
}

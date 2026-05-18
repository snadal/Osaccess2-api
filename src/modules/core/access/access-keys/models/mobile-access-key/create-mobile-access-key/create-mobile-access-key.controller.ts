import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CreateMobileAccessKeyDto } from './create-mobile-access-key.dto';
import { CreateMobileAccessKeyUseCase } from './create-mobile-access-key.use-case';

@SwaggerDecorator('Core - AccessKeys - Mobile AccessKeys')
@Controller()
export class CreateMobileAccessKeyController {
  constructor(
    private readonly createMobileAccessKeyUseCase: CreateMobileAccessKeyUseCase,
  ) {}

  @Post('access-keys/mobile-access-keys')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create a new Mobile AccessKey',
    description:
      'Creates a new Mobile AccessKey for the tenant after validating the extension settings',
  })
  async createMobileAccessKey(
    @Body() createMobileAccessKeyDto: CreateMobileAccessKeyDto,
  ): Promise<any> {
    return await this.createMobileAccessKeyUseCase.execute(
      createMobileAccessKeyDto,
    );
  }
}

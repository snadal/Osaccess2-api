import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CreateMobileKeyDto } from './create-mobile-key.dto';
import { CreateMobileKeyUseCase } from './create-mobile-key.use-case';

@SwaggerDecorator('Core - AccessKeys - Mobile Keys')
@Controller()
export class CreateMobileKeyController {
  constructor(
    private readonly createMobileKeyUseCase: CreateMobileKeyUseCase,
  ) {}

  @Post('access-keys/mobile-key')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create a new Mobile Key',
    description:
      'Creates a new Mobile Key for the tenant after validating the extension settings',
  })
  async createMobileKey(
    @Body() createMobileKeyDto: CreateMobileKeyDto,
  ): Promise<any> {
    return await this.createMobileKeyUseCase.execute(createMobileKeyDto);
  }
}

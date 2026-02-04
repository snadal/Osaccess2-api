import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CreateMobileKeyDto } from './create-mobile-key.dto';
import { CreateMobileKeyUseCase } from './create-mobile-key.use-case';

@SwaggerDecorator('Core - Keys - Mobile Keys')
@Controller()
export class CreateMobileKeyController {
  constructor(
    private readonly createMobileKeyUseCase: CreateMobileKeyUseCase,
  ) {}

  @Post('keys/mobile-keys')
  @Version('1')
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

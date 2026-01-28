import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CreateMobileKeyDto } from './create-mobile-key.dto';
import { CreateMobileKeyUseCase } from './create-mobile-key.use-case';

@SwaggerDecorator('Core - Keys - Mobile Keys')
@Controller()
export class CreateMobileKeyController {
  constructor(
    private readonly createMobileKeyUseCase: CreateMobileKeyUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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

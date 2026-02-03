import { Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockKeyDto } from './get-omnilock-key.dto';
import { GetOmnilockKeyUseCase } from './get-omnilock-key.use-case';

@SwaggerDecorator('Integrations - Omnilock - Key')
@Controller()
export class GetOmnilockKeyController {
  constructor(private readonly getOmnilockKeyUseCase: GetOmnilockKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('integrations/omnilock/key')
  @Version('1')
  async getOmnilockKey(
    @Query() getOmnilockKeyDto: GetOmnilockKeyDto,
  ): Promise<any> {
    return await this.getOmnilockKeyUseCase.execute(getOmnilockKeyDto);
  }
}

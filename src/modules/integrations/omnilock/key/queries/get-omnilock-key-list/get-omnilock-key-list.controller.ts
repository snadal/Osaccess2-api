import { Body, Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockKeyListDto } from './get-omnilock-key-list.dto';
import { GetOmnilockKeyListUseCase } from './get-omnilock-key-list.use-case';
console.log(
  '-------------------------  clientId ' + '-------------------------',
);

@SwaggerDecorator('Integrations - Omnilock - Key')
@Controller()
export class GetOmnilockKeyListController {
  constructor(
    private readonly getOmnilockKeyListUseCase: GetOmnilockKeyListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('integrations/omnilock/keys')
  @Version('1')
  async getOmnilockKeyList(
    @Query() getOmnilockKeyListDto: GetOmnilockKeyListDto,
  ): Promise<any> {
    console.log(
      '-------------------------  clientId ' + '-------------------------',
    );

    return await this.getOmnilockKeyListUseCase.execute(getOmnilockKeyListDto);
  }
}

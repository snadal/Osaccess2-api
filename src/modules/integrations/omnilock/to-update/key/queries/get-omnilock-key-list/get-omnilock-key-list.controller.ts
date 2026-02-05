import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockKeyListDto } from './get-omnilock-key-list.dto';
import { GetOmnilockKeyListUseCase } from './get-omnilock-key-list.use-case';

@SwaggerDecorator('Integrations - Omnilock - Key')
@Controller()
export class GetOmnilockKeyListController {
  constructor(
    private readonly getOmnilockKeyListUseCase: GetOmnilockKeyListUseCase,
  ) {}

  @Get('integrations/omnilock/keys')
  @Version('1')
  async getOmnilockKeyList(
    @Query() getOmnilockKeyListDto: GetOmnilockKeyListDto,
  ): Promise<any> {
    return await this.getOmnilockKeyListUseCase.execute(getOmnilockKeyListDto);
  }
}

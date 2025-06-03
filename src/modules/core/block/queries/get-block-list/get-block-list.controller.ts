import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetBlockListDto } from './get-block-list.dto';
import { GetBlockListUseCase } from './get-block-list.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Blocks')
@Controller()
export class GetBlockListController {
  constructor(private readonly getBlockListUseCase: GetBlockListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('blocks')
  async getBlockList(@Query() getBlockListDto: GetBlockListDto): Promise<any> {
    return await this.getBlockListUseCase.execute(getBlockListDto);
  }
}

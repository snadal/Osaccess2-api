import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetMethodListUseCase } from './get-method-list.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { GetMethodListDto } from './get-method-list.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Methods')
@Controller()
export class GetMethodListController {
  constructor(private readonly getMethodListUseCase: GetMethodListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('methods')
  async getMethodList(
    @Query() getMethodListDto: GetMethodListDto,
  ): Promise<any> {
    return await this.getMethodListUseCase.execute(getMethodListDto);
  }
}

import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetMethodListDto } from 'src/modules/core/method/queries/get-method-list/get-method-list.dto';
import { GetMethodListUseCase } from 'src/modules/core/method/queries/get-method-list/get-method-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Methods')
@Controller()
export class GetMethodListController {
  constructor(private readonly getMethodListUseCase: GetMethodListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/methods')
  async getMethodList(
    @Query() getMethodListDto: GetMethodListDto,
  ): Promise<any> {
    return await this.getMethodListUseCase.execute(getMethodListDto);
  }
}

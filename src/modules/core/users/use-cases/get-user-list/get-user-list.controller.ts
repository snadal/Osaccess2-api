import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetUserListDto } from 'src/modules/core/user/queries/get-user-list/get-user-list.dto';
import { GetUserListUseCase } from 'src/modules/core/user/queries/get-user-list/get-user-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

/**
 * Future mixed endpoint routes:
 * GET users/extension/hotel
 */

@SwaggerDecorator('Core - Users')
@Controller()
export class GetUserListController {
  constructor(private readonly getUserListUseCase: GetUserListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/users')
  async getUserList(@Query() getUserListDto: GetUserListDto): Promise<any> {
    return this.getUserListUseCase.execute(getUserListDto);
  }
}

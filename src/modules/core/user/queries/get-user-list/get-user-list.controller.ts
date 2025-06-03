import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetUserListUseCase } from './get-user-list.use-case';
import { GetUserListDto } from './get-user-list.dto';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

/**
 * Future mixed endpoint routes:
 * GET users/extension/hotel
 */

@SwaggerDecorator('Core - Users')
@Controller()
export class GetUserListController {
  constructor(private readonly getUserListUseCase: GetUserListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('users')
  async getUserList(@Query() getUserListDto: GetUserListDto) {
    return this.getUserListUseCase.execute(getUserListDto);
  }
}

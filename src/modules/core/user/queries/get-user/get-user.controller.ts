import { Controller, Get, Param, Query, Request } from '@nestjs/common';
import { GetUserDto } from './get-user.dto';
import { GetUserUseCase } from './get-user.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Users')
@Controller()
export class GetUserController {
  constructor(private readonly getUserUseCase: GetUserUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/users/me')
  async getMe(
    @Request() req: any,
    @Query() getUserDto: GetUserDto,
  ): Promise<any> {
    getUserDto.id = req.user.id;
    return this.getUserUseCase.execute(getUserDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/users/email/:email')
  async getUserByEmail(
    @Param('email') email: string,
    @Query() getUserDto: GetUserDto,
  ): Promise<any> {
    getUserDto.email = email;
    return this.getUserUseCase.execute(getUserDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/users/:id')
  async getUserById(
    @Param('id') id: number,
    @Query() getUserDto: GetUserDto,
  ): Promise<any> {
    getUserDto.id = id;
    return this.getUserUseCase.execute(getUserDto);
  }
}

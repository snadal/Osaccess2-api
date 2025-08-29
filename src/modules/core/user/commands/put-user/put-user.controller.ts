import { Body, Controller, Param, Put } from '@nestjs/common';
import { PutUserUseCase } from './put-user.use-case';
import { PutUserDto } from './put-user.dto';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Users')
@Controller()
export class PutUserController {
  constructor(
    private readonly putUserUseCase: PutUserUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/users/email/:email')
  async putUserByEmail(
    @Param('email') email: string,
    @Body() putUserDto: PutUserDto,
  ): Promise<any> {
    putUserDto.email = email;
    return this.putUserUseCase.execute(putUserDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/users/:id')
  async putUserById(
    @Param('id') id: string,
    @Body() putUserDto: PutUserDto,
  ) {
    putUserDto.id = parseInt(id);
    return this.putUserUseCase.execute(putUserDto);
  }
}

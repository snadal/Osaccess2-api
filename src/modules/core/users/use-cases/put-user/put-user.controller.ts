import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
} from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutUserDto } from 'src/modules/core/user/commands/put-user/put-user.dto';
import { PutUserUseCase } from 'src/modules/core/user/commands/put-user/put-user.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Users')
@Controller()
export class PutUserController {
  constructor(private readonly putUserUseCase: PutUserUseCase) {}
  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/users/:id')
  @HttpCode(HttpStatus.OK)
  async putUserById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putUserDto: PutUserDto,
  ): Promise<any> {
    putUserDto.id = id;
    return await this.putUserUseCase.execute(putUserDto);
  }
}

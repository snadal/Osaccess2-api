import {
  Body,
  Controller,
  Param,
  Put,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PutUserUseCase } from './put-user.use-case';
import { PutUserDto } from './put-user.dto';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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

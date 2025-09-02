import {
  Body,
  Controller,
  Param,
  Put,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { PutUserUseCase } from './put-user.use-case';
import { PutUserDto } from './put-user.dto';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { User } from '../../entities/user.entity';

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
  ): Promise<User> {
    putUserDto.id = id;
    return this.putUserUseCase.execute(putUserDto);
  }
}

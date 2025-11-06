import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { User } from '../../entities/user.entity';
import { CreateUserDto } from './create-user.dto';
import { CreateUserUseCase } from './create-user.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
export class CreateUserController {
  constructor(private readonly createUserUseCase: CreateUserUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('users')
  @Version('1')
  @ApiOperation({
    summary: 'Create a new user',
  })
  async createUser(
    @Body() createUserDto: CreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.createUserUseCase.execute(createUserDto);
  }
}

import { Body, Controller, Post, UseGuards, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Right, RightGuard } from 'src/modules/core/system-permissions';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { User } from '../../entities/user.entity';
import { CreateUserDto } from './create-user.dto';
import { CreateUserUseCase } from './create-user.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
@UseGuards(RightGuard)
export class CreateUserController {
  constructor(private readonly createUserUseCase: CreateUserUseCase) {}

  @Right('users.create')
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

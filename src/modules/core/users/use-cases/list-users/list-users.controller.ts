import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { User } from '../../entities/user.entity';
import { ListUsersDto } from './list-users.dto';
import { ListUsersUseCase } from './list-users.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
export class ListUsersController {
  constructor(private readonly listUsersUseCase: ListUsersUseCase) {}

  @Get('users')
  @Version('1')
  @ApiOperation({
    summary: 'List users',
  })
  async listUsers(
    @Query() listUsersDto: ListUsersDto,
  ): Promise<CommonListResponseDto<User>> {
    return await this.listUsersUseCase.execute(listUsersDto);
  }
}

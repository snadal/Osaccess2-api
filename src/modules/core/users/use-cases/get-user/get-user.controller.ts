import {
  Controller,
  Get,
  Param,
  Query,
  Request,
  UseGuards,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Right, RightGuard } from 'src/modules/core/system-permissions';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { User } from '../../entities/user.entity';
import { GetUserDto } from './get-user.dto';
import { GetUserUseCase } from './get-user.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
@UseGuards(RightGuard)
export class GetUserController {
  constructor(private readonly getUserUseCase: GetUserUseCase) {}

  @Right('users.list')
  @Get('users/me')
  @Version('1')
  @ApiOperation({
    summary: 'Get user me',
  })
  async getUserMe(
    @Request() req: any,
    @Query() getUserDto: GetUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    getUserDto.id = req.user.id;
    return await this.getUserUseCase.execute(getUserDto);
  }

  @Right('users.list')
  @Get('users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get user by ID',
  })
  async getUserById(
    @Param('id') id: number,
    @Query() getUserDto: GetUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    getUserDto.id = Number(id);
    return await this.getUserUseCase.execute(getUserDto);
  }
}

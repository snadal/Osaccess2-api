import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  UseGuards,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Right, RightGuard } from 'src/modules/core/system-permissions';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { User } from '../../entities/user.entity';
import { UpdateUserDto } from './update-user.dto';
import { UpdateUserUseCase } from './update-user.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
@UseGuards(RightGuard)
export class UpdateUserController {
  constructor(private readonly updateUserUseCase: UpdateUserUseCase) {}

  @Right('users.update')
  @Put('users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update user by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateUserById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    updateUserDto.id = id;
    return await this.updateUserUseCase.execute(updateUserDto);
  }
}

import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { User } from '../../entities/user.entity';
import { ChangeUserPasswordDto } from './change-user-password.dto';
import { ChangeUserPasswordUseCase } from './change-user-password.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
export class ChangeUserPasswordController {
  constructor(
    private readonly changeUserPasswordUseCase: ChangeUserPasswordUseCase,
  ) {}

  @Put('users/:id/password')
  @Version('1')
  @RequireRights('staff.users.update')
  @ApiOperation({
    summary: 'Change user password',
    description:
      'Changes the password for a user. Requires the current password for verification.',
  })
  @HttpCode(HttpStatus.OK)
  async changeUserPassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() changeUserPasswordDto: ChangeUserPasswordDto,
  ): Promise<CommonSingleResponseDto<User>> {
    changeUserPasswordDto.id = id;
    return await this.changeUserPasswordUseCase.execute(changeUserPasswordDto);
  }
}

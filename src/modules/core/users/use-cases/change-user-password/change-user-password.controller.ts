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
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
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

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('users/:id/password')
  @Version('1')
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

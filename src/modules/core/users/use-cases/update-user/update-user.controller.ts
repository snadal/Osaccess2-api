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
import { User } from 'src/modules/core/users/entities/user.entity';
import { UpdateUserDto } from 'src/modules/core/users/use-cases/update-user/update-user.dto';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Core - Users')
@Controller()
export class UpdateUserController {
  constructor(private readonly updateUserUseCase: UpdateUserUseCase) {}
  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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

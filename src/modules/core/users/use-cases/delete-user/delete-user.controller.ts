import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteUserDto } from './delete-user.dto';
import { DeleteUserUseCase } from './delete-user.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
export class DeleteUserController {
  constructor(private readonly deleteUserUseCase: DeleteUserUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete user by ID',
  })
  @HttpCode(HttpStatus.OK)
  async deleteUserById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteUserDto: DeleteUserDto = { id };
    return await this.deleteUserUseCase.execute(deleteUserDto);
  }
}

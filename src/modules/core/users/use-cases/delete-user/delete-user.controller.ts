import {
  Controller,
  Delete,
  HttpCode,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { DeleteUserDto } from 'src/modules/core/users/use-cases/delete-user/delete-user.dto';
import { DeleteUserUseCase } from 'src/modules/core/users/use-cases/delete-user/delete-user.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Core - Users')
@Controller()
export class DeleteUserController {
  constructor(private readonly deleteUserUseCase: DeleteUserUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('users/:id')
  @Version('1')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Delete user by ID',
  })
  async deleteUserById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteUserDto: DeleteUserDto = { id };
    return await this.deleteUserUseCase.execute(deleteUserDto);
  }
}

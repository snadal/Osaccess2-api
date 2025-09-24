import { Controller, Delete, Param, Body, ParseIntPipe } from '@nestjs/common';
import { DeleteUserDto } from './delete-user.dto';
import { DeleteUserUseCase } from './delete-user.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Users')
@Controller()
export class DeleteUserController {
  constructor(private readonly deleteUserUseCase: DeleteUserUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/users/:id')
  async deleteUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() deleteUserDto: DeleteUserDto,
  ): Promise<{ message: string }> {
    deleteUserDto.id = id;
    return await this.deleteUserUseCase.execute(deleteUserDto);
  }
}

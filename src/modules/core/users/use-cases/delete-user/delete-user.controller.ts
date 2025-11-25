import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  UseGuards,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Right, RightGuard } from 'src/modules/core/system-permissions';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteUserDto } from './delete-user.dto';
import { DeleteUserUseCase } from './delete-user.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
@UseGuards(RightGuard)
export class DeleteUserController {
  constructor(private readonly deleteUserUseCase: DeleteUserUseCase) {}

  @Right('users.delete')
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

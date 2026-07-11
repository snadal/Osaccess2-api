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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteKeycardOnlineDto } from './delete-keycard-online.dto';
import { DeleteKeycardOnlineUseCase } from './delete-keycard-online.use-case';

@SwaggerDecorator('Core - AccessKeys - Keycard Online')
@Controller()
export class DeleteKeycardOnlineController {
  constructor(
    private readonly deleteKeycardOnlineUseCase: DeleteKeycardOnlineUseCase,
  ) {}

  @Delete('access-keys/keycard-online/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete keycard online by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteKeycardOnline(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteKeycardOnlineDto: DeleteKeycardOnlineDto = {
      id,
    };
    return await this.deleteKeycardOnlineUseCase.execute(
      deleteKeycardOnlineDto,
    );
  }
}

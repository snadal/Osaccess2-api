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

import { DeleteKeycardOfflineDto } from './delete-keycard-offline.dto';
import { DeleteKeycardOfflineUseCase } from './delete-keycard-offline.use-case';

@SwaggerDecorator('Core - AccessKeys - Keycard Offline')
@Controller()
export class DeleteKeycardOfflineController {
  constructor(
    private readonly deleteKeycardOfflineUseCase: DeleteKeycardOfflineUseCase,
  ) {}

  @Delete('access-keys/keycard-offline/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete keycard offline by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteKeycardOffline(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteKeycardOfflineDto: DeleteKeycardOfflineDto = {
      id,
    };
    return await this.deleteKeycardOfflineUseCase.execute(
      deleteKeycardOfflineDto,
    );
  }
}

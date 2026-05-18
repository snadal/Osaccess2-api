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

import { DeleteMobileAccessKeyDto } from './delete-mobile-access-key.dto';
import { DeleteMobileAccessKeyUseCase } from './delete-mobile-access-key.use-case';

@SwaggerDecorator('Core - AccessKeys - Mobile AccessKeys')
@Controller()
export class DeleteMobileAccessKeyController {
  constructor(
    private readonly deleteMobileAccessKeyUseCase: DeleteMobileAccessKeyUseCase,
  ) {}

  @Delete('access-keys/mobile-access-keys/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete mobile access-key by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteMobileAccessKey(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteMobileAccessKeyDto: DeleteMobileAccessKeyDto = { id };
    return await this.deleteMobileAccessKeyUseCase.execute(
      deleteMobileAccessKeyDto,
    );
  }
}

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

import { DeleteMobileKeyDto } from './delete-mobile-key.dto';
import { DeleteMobileKeyUseCase } from './delete-mobile-key.use-case';

@SwaggerDecorator('Core - AccessKeys - Mobile Keys')
@Controller()
export class DeleteMobileKeyController {
  constructor(
    private readonly deleteMobileKeyUseCase: DeleteMobileKeyUseCase,
  ) {}

  @Delete('access-keys/mobile-key/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete mobile key by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteMobileKey(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteMobileKeyDto: DeleteMobileKeyDto = { id };
    return await this.deleteMobileKeyUseCase.execute(deleteMobileKeyDto);
  }
}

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

import { DeleteMobileKeyDto } from './delete-mobile-key.dto';
import { DeleteMobileKeyUseCase } from './delete-mobile-key.use-case';

@SwaggerDecorator('Core - Keys - Mobile Keys')
@Controller()
export class DeleteMobileKeyController {
  constructor(
    private readonly deleteMobileKeyUseCase: DeleteMobileKeyUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('keys/mobile-keys/:id')
  @Version('1')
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

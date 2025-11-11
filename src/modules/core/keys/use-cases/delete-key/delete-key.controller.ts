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

import { DeleteKeyDto } from './delete-key.dto';
import { DeleteKeyUseCase } from './delete-key.use-case';

@SwaggerDecorator('Core - Keys')
@Controller()
export class DeleteKeyController {
  constructor(private readonly deleteKeyUseCase: DeleteKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete key by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteKey(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteKeyDto: DeleteKeyDto = { id };
    return await this.deleteKeyUseCase.execute(deleteKeyDto);
  }
}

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

import { DeleteApiKeyUseCase } from './delete-api-key.use-case';

@SwaggerDecorator('Core - ApiKeys')
@Controller()
export class DeleteApiKeyController {
  constructor(private readonly deleteApiKeyUseCase: DeleteApiKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('api-keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete api key by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteApiKey(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteApiKeyDto = { id };
    return await this.deleteApiKeyUseCase.execute(deleteApiKeyDto);
  }
}

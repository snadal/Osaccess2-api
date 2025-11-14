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

import { DeleteExtensionSettingsDto } from './delete-extension-settings.dto';
import { DeleteExtensionSettingsUseCase } from './delete-extension-settings.use-case';

@SwaggerDecorator('Core - Extension Settings')
@Controller()
export class DeleteExtensionSettingsController {
  constructor(
    private readonly deleteExtensionSettingsUseCase: DeleteExtensionSettingsUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ADMIN)
  @Delete('extension-settings/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete extension settings by ID',
  })
  @HttpCode(HttpStatus.OK)
  async deleteExtensionSettingsById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteExtensionSettingsDto: DeleteExtensionSettingsDto = { id };
    return await this.deleteExtensionSettingsUseCase.execute(
      deleteExtensionSettingsDto,
    );
  }
}

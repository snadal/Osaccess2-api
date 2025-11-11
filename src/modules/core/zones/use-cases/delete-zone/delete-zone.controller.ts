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

import { DeleteZoneUseCase } from './delete-zone.use-case';

@SwaggerDecorator('Core - Zones')
@Controller()
export class DeleteZoneController {
  constructor(private readonly deleteZoneUseCase: DeleteZoneUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('zones/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete zone by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteZone(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteZoneDto = { id };
    return await this.deleteZoneUseCase.execute(deleteZoneDto);
  }
}

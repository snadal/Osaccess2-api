import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementUpdateKeyDto } from './staff-management-update-key.dto';
import { StaffManagementUpdateKeyUseCase } from './staff-management-update-key.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementUpdateKeyController {
  constructor(
    private readonly staffManagementUpdateKeyUseCase: StaffManagementUpdateKeyUseCase,
  ) {}

  @Put('extensions/staff-management/keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management key by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementUpdateKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    dto.id = id;
    return await this.staffManagementUpdateKeyUseCase.execute(dto);
  }
}

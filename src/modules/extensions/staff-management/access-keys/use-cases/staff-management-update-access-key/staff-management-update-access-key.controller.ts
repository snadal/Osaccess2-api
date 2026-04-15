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
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementUpdateAccessKeyDto } from './staff-management-update-access-key.dto';
import { StaffManagementUpdateAccessKeyUseCase } from './staff-management-update-access-key.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementUpdateAccessKeyController {
  constructor(
    private readonly staffManagementUpdateAccessKeyUseCase: StaffManagementUpdateAccessKeyUseCase,
  ) {}

  @Put('extensions/staff-management/access-keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management access-key by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementUpdateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    dto.id = id;
    return await this.staffManagementUpdateAccessKeyUseCase.execute(dto);
  }
}

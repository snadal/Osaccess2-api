import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGetAccessKeyDto } from './staff-management-get-access-key.dto';
import { StaffManagementGetAccessKeyUseCase } from './staff-management-get-access-key.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGetAccessKeyController {
  constructor(
    private readonly staffManagementGetAccessKeyUseCase: StaffManagementGetAccessKeyUseCase,
  ) {}

  @Get('extensions/staff-management/access-keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management access-key by id',
  })
  async getAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<StaffManagementGetAccessKeyDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    return await this.staffManagementGetAccessKeyUseCase.execute({
      ...query,
      id,
    });
  }
}

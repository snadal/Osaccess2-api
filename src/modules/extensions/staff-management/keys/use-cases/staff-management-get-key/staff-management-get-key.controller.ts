import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGetKeyDto } from './staff-management-get-key.dto';
import { StaffManagementGetKeyUseCase } from './staff-management-get-key.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGetKeyController {
  constructor(
    private readonly staffManagementGetKeyUseCase: StaffManagementGetKeyUseCase,
  ) {}

  @Get('extensions/staff-management/keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management key by id',
  })
  async getKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<StaffManagementGetKeyDto, 'id'>,
  ): Promise<CommonSingleResponseDto<Key>> {
    return await this.staffManagementGetKeyUseCase.execute({
      ...query,
      id,
    });
  }
}

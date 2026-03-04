import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffManagementListKeysDto } from './staff-management-list-keys.dto';
import { StaffManagementListKeysUseCase } from './staff-management-list-keys.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListKeysController {
  constructor(
    private readonly staffManagementListKeysUseCase: StaffManagementListKeysUseCase,
  ) {}

  @Get('extensions/staff-management/keys')
  @Version('1')
  @ApiOperation({
    summary: 'List staff management keys',
  })
  async listKeys(
    @Query() dto: StaffManagementListKeysDto,
  ): Promise<CommonListResponseDto<Key>> {
    return await this.staffManagementListKeysUseCase.execute(dto);
  }
}

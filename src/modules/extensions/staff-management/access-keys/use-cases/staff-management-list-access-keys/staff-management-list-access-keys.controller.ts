import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffManagementListAccessKeysDto } from './staff-management-list-access-keys.dto';
import { StaffManagementListAccessKeysUseCase } from './staff-management-list-access-keys.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListAccessKeysController {
  constructor(
    private readonly staffManagementListAccessKeysUseCase: StaffManagementListAccessKeysUseCase,
  ) {}

  @Get('extensions/staff-management/access-keys')
  @Version('1')
  @ApiOperation({
    summary: 'List staff management access-keys',
  })
  async listAccessKeys(
    @Query() dto: StaffManagementListAccessKeysDto,
  ): Promise<CommonListResponseDto<AccessKey>> {
    return await this.staffManagementListAccessKeysUseCase.execute(dto);
  }
}

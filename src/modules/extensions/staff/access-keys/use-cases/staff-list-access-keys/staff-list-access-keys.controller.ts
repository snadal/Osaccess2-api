import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffListAccessKeysDto } from './staff-list-access-keys.dto';
import { StaffListAccessKeysUseCase } from './staff-list-access-keys.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffListAccessKeysController {
  constructor(
    private readonly staffListAccessKeysUseCase: StaffListAccessKeysUseCase,
  ) {}

  @Get('extensions/staff/access-keys')
  @Version('1')
  @ApiOperation({
    summary: 'List staff management access-keys',
  })
  async listAccessKeys(
    @Query() dto: StaffListAccessKeysDto,
  ): Promise<CommonListResponseDto<AccessKey>> {
    return await this.staffListAccessKeysUseCase.execute(dto);
  }
}

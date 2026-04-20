import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementUpdateAccessCredentialDto } from './staff-management-update-access-credential.dto';
import { StaffManagementUpdateAccessCredentialUseCase } from './staff-management-update-access-credential.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementUpdateAccessCredentialController {
  constructor(
    private readonly staffManagementUpdateAccessCredentialUseCase: StaffManagementUpdateAccessCredentialUseCase,
  ) {}

  @Put('extensions/staff-management/access-credentials/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management access-credential by id',
  })
  async updateAccessCredentialById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementUpdateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    dto.id = id;
    return await this.staffManagementUpdateAccessCredentialUseCase.execute(dto);
  }
}

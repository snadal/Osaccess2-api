import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGetAccessCredentialDto } from './staff-management-get-access-credential.dto';
import { StaffManagementGetAccessCredentialUseCase } from './staff-management-get-access-credential.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGetAccessCredentialController {
  constructor(
    private readonly staffManagementGetAccessCredentialUseCase: StaffManagementGetAccessCredentialUseCase,
  ) {}

  @Get('extensions/staff-management/access-credentials/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management access-credential by id',
  })
  async getAccessCredentialById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<StaffManagementGetAccessCredentialDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    return await this.staffManagementGetAccessCredentialUseCase.execute({
      ...query,
      id,
    });
  }
}

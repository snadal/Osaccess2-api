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
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementUpdateAccessPolicyDto } from './staff-management-update-access-policy.dto';
import { StaffManagementUpdateAccessPolicyUseCase } from './staff-management-update-access-policy.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementUpdateAccessPolicyController {
  constructor(
    private readonly staffManagementUpdateAccessPolicyUseCase: StaffManagementUpdateAccessPolicyUseCase,
  ) {}

  @Put('extensions/staff-management/access-policies/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management access-policy by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementUpdateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return this.staffManagementUpdateAccessPolicyUseCase.execute({
      ...(dto as any),
      id,
    });
  }
}

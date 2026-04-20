import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGetAccessPolicyDto } from './staff-management-get-access-policy.dto';
import { StaffManagementGetAccessPolicyUseCase } from './staff-management-get-access-policy.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGetAccessPolicyController {
  constructor(
    private readonly staffManagementGetAccessPolicyUseCase: StaffManagementGetAccessPolicyUseCase,
  ) {}

  @Get('extensions/staff-management/access-policies/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management access-policy by id',
  })
  async getAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<StaffManagementGetAccessPolicyDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return this.staffManagementGetAccessPolicyUseCase.execute({
      ...(query as any),
      id,
    });
  }
}

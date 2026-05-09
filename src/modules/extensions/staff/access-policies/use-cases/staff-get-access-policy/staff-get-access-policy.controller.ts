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

import { StaffGetAccessPolicyDto } from './staff-get-access-policy.dto';
import { StaffGetAccessPolicyUseCase } from './staff-get-access-policy.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffGetAccessPolicyController {
  constructor(
    private readonly staffGetAccessPolicyUseCase: StaffGetAccessPolicyUseCase,
  ) {}

  @Get('extensions/staff/access-policies/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management access-policy by id',
  })
  async getAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<StaffGetAccessPolicyDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return this.staffGetAccessPolicyUseCase.execute({
      ...(query as any),
      id,
    });
  }
}

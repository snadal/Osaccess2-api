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

import { StaffUpdateAccessPolicyDto } from './staff-update-access-policy.dto';
import { StaffUpdateAccessPolicyUseCase } from './staff-update-access-policy.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffUpdateAccessPolicyController {
  constructor(
    private readonly staffUpdateAccessPolicyUseCase: StaffUpdateAccessPolicyUseCase,
  ) {}

  @Put('extensions/staff/access-policies/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management access-policy by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffUpdateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return this.staffUpdateAccessPolicyUseCase.execute({
      ...(dto as any),
      id,
    });
  }
}

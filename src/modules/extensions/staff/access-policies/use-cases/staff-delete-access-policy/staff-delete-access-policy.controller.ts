import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { StaffDeleteAccessPolicyUseCase } from './staff-delete-access-policy.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffDeleteAccessPolicyController {
  constructor(
    private readonly staffDeleteAccessPolicyUseCase: StaffDeleteAccessPolicyUseCase,
  ) {}

  @Delete('extensions/staff/access-policies/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete staff management access-policy by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return this.staffDeleteAccessPolicyUseCase.execute({ id });
  }
}

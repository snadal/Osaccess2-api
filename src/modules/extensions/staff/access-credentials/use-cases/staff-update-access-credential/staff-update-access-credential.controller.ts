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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffUpdateAccessCredentialDto } from './staff-update-access-credential.dto';
import { StaffUpdateAccessCredentialUseCase } from './staff-update-access-credential.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffUpdateAccessCredentialController {
  constructor(
    private readonly staffUpdateAccessCredentialUseCase: StaffUpdateAccessCredentialUseCase,
  ) {}

  @Put('extensions/staff/access-credentials/:id')
  @Version('1')
  @RequireRights('staff.users.update')
  @ApiOperation({
    summary: 'Update staff management access-credential by id',
  })
  async updateAccessCredentialById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffUpdateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    return await this.staffUpdateAccessCredentialUseCase.execute({
      ...dto,
      id,
    });
  }
}

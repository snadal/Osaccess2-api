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
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffUpdateAccessKeyDto } from './staff-update-access-key.dto';
import { StaffUpdateAccessKeyUseCase } from './staff-update-access-key.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffUpdateAccessKeyController {
  constructor(
    private readonly staffUpdateAccessKeyUseCase: StaffUpdateAccessKeyUseCase,
  ) {}

  @Put('extensions/staff/access-keys/:id')
  @Version('1')
  @RequireRights('staff.users.update')
  @ApiOperation({
    summary: 'Update staff management access-key by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffUpdateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    return await this.staffUpdateAccessKeyUseCase.execute({ ...dto, id });
  }
}

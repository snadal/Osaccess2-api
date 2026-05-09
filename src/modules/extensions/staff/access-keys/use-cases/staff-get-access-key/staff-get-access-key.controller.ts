import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffGetAccessKeyDto } from './staff-get-access-key.dto';
import { StaffGetAccessKeyUseCase } from './staff-get-access-key.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffGetAccessKeyController {
  constructor(
    private readonly staffGetAccessKeyUseCase: StaffGetAccessKeyUseCase,
  ) {}

  @Get('extensions/staff/access-keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management access-key by id',
  })
  async getAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<StaffGetAccessKeyDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    return await this.staffGetAccessKeyUseCase.execute({
      ...query,
      id,
    });
  }
}

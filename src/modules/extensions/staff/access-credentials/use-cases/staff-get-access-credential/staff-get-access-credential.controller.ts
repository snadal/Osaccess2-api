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

import { StaffGetAccessCredentialDto } from './staff-get-access-credential.dto';
import { StaffGetAccessCredentialUseCase } from './staff-get-access-credential.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffGetAccessCredentialController {
  constructor(
    private readonly staffGetAccessCredentialUseCase: StaffGetAccessCredentialUseCase,
  ) {}

  @Get('extensions/staff/access-credentials/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management access-credential by id',
  })
  async getAccessCredentialById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<StaffGetAccessCredentialDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    return await this.staffGetAccessCredentialUseCase.execute({
      ...query,
      id,
    });
  }
}

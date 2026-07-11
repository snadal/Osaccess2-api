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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Tenant } from '../../entities/tenant.entity';
import { UpdateTenantDto } from './update-tenant.dto';
import { UpdateTenantUseCase } from './update-tenant.use-case';

@SwaggerDecorator('Core - Tenant')
@Controller()
export class UpdateTenantController {
  constructor(private readonly updateTenantUseCase: UpdateTenantUseCase) {}

  @Put('tenant/:id')
  @Version('1')
  @RequireRights('organization.tenant.update')
  @ApiOperation({
    summary: 'Update tenant by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateTenantById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTenantDto: UpdateTenantDto,
  ): Promise<CommonSingleResponseDto<Tenant>> {
    updateTenantDto.id = id;
    return await this.updateTenantUseCase.execute(updateTenantDto);
  }
}

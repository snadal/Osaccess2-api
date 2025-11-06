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
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { PutTenantDto } from 'src/modules/core/tenant/commands/put-tenant/put-tenant.dto';
import { PutTenantUseCase } from 'src/modules/core/tenant/commands/put-tenant/put-tenant.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Tenant } from '../../entities/tenant.entity';

@SwaggerDecorator('Core - Tenant')
@Controller()
export class PutTenantController {
  constructor(private readonly putTenantUseCase: PutTenantUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('tenant/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update tenant by id',
  })
  @HttpCode(HttpStatus.OK)
  async putTenantById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putTenantDto: PutTenantDto,
  ): Promise<CommonSingleResponseDto<Tenant>> {
    putTenantDto.id = id;
    return await this.putTenantUseCase.execute(putTenantDto);
  }
}

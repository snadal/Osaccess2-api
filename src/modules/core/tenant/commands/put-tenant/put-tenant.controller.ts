import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
} from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutTenantDto } from 'src/modules/core/tenant/commands/put-tenant/put-tenant.dto';
import { PutTenantUseCase } from 'src/modules/core/tenant/commands/put-tenant/put-tenant.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Tenant')
@Controller()
export class PutTenantController {
  constructor(private readonly putTenantUseCase: PutTenantUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/tenant/:id')
  @HttpCode(HttpStatus.OK)
  async putTenantById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putTenantDto: PutTenantDto,
  ): Promise<any> {
    putTenantDto.id = id;
    return await this.putTenantUseCase.execute(putTenantDto);
  }
}

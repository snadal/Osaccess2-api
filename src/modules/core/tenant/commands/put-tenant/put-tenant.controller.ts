import {
  Body,
  Controller,
  Param,
  Put,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PutTenantDto } from './put-tenant.dto';
import { PutTenantUseCase } from './put-tenant.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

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

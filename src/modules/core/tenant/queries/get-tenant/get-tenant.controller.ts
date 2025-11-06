import { Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetTenantDto } from 'src/modules/core/tenant/queries/get-tenant/get-tenant.dto';
import { GetTenantUseCase } from 'src/modules/core/tenant/queries/get-tenant/get-tenant.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Core - Tenant')
@Controller()
export class GetTenantController {
  constructor(private readonly getTenantUseCase: GetTenantUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('tenant')
  @Version('1')
  async getTenant(@Query() getTenantDto: GetTenantDto): Promise<any> {
    const response = await this.getTenantUseCase.execute(getTenantDto);

    /*
     * The first security layer is not allowing it through fields in the DTO.
     * The second security layer is the isForRequest option only for middleware. Hidden from Swagger.
     * The third security layer is in THIS controller, removes hidden fields from the response, if they were to pass through the controller.
     */

    // Make sure hidden fields are never included in the response.
    delete response.data.omnilockId;
    delete response.data.omnilockUsername;
    delete response.data.omnilockPassword;
    delete response.data.omnilockHotelData;

    return response;
  }
}

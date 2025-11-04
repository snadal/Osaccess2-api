import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetOmnilockPasswordDto } from 'src/modules/integrations/omnilock/password/queries/get-omnilock-password/get-omnilock-password.dto';
import { GetOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/queries/get-omnilock-password/get-omnilock-password.use-case';

import { GetOmnilockPasswordResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Password')
@Controller()
export class GetOmnilockPasswordController {
  constructor(
    private readonly getOmnilockPasswordUseCase: GetOmnilockPasswordUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/integrations/omnilock/password')
  async getOmnilockPassword(
    @Query() getOmnilockPasswordDto: GetOmnilockPasswordDto,
  ): Promise<{ data: GetOmnilockPasswordResponseData }> {
    return await this.getOmnilockPasswordUseCase.execute(
      getOmnilockPasswordDto,
    );
  }
}

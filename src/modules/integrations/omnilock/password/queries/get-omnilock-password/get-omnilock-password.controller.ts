import { Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetOmnilockPasswordDto } from 'src/modules/integrations/omnilock/password/queries/get-omnilock-password/get-omnilock-password.dto';
import { GetOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/queries/get-omnilock-password/get-omnilock-password.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockPasswordResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Password')
@Controller()
export class GetOmnilockPasswordController {
  constructor(
    private readonly getOmnilockPasswordUseCase: GetOmnilockPasswordUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('integrations/omnilock/password')
  @Version('1')
  async getOmnilockPassword(
    @Query() getOmnilockPasswordDto: GetOmnilockPasswordDto,
  ): Promise<{ data: GetOmnilockPasswordResponseData }> {
    return await this.getOmnilockPasswordUseCase.execute(
      getOmnilockPasswordDto,
    );
  }
}

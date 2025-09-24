import { Controller, Get, Query } from '@nestjs/common';
import { GetOmnilockPasswordUseCase } from './get-omnilock-password.use-case';
import { GetOmnilockPasswordDto } from './get-omnilock-password.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Services - Omnilock - Password')
@Controller()
export class GetOmnilockPasswordController {
  constructor(
    private readonly getOmnilockPasswordUseCase: GetOmnilockPasswordUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/services/omnilock/password')
  async getOmnilockPassword(
    @Query() getOmnilockPasswordDto: GetOmnilockPasswordDto,
  ): Promise<any> {
    return await this.getOmnilockPasswordUseCase.execute(
      getOmnilockPasswordDto,
    );
  }
}

import { Controller, Put, Body } from '@nestjs/common';
import { PutOmnilockPasswordDto } from './put-omnilock-password.dto';
import { PutOmnilockPasswordUseCase } from './put-omnilock-password.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Services - Omnilock - Password')
@Controller()
export class PutOmnilockPasswordController {
  constructor(
    private readonly putOmnilockPasswordUseCase: PutOmnilockPasswordUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/services/omnilock/password')
  async putOmnilockPassword(
    @Body() putOmnilockPasswordDto: PutOmnilockPasswordDto,
  ): Promise<any> {
    return await this.putOmnilockPasswordUseCase.execute(
      putOmnilockPasswordDto,
    );
  }
}

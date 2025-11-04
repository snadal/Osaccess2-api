import { Body, Controller, Delete } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { DeleteOmnilockPasswordDto } from 'src/modules/integrations/omnilock/password/commands/delete-omnilock-password/delete-omnilock-password.dto';
import { DeleteOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/commands/delete-omnilock-password/delete-omnilock-password.use-case';

import { DeleteOmnilockPasswordResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Password')
@Controller()
export class DeleteOmnilockPasswordController {
  constructor(
    private readonly deleteOmnilockPasswordUseCase: DeleteOmnilockPasswordUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/integrations/omnilock/password')
  async deleteOmnilockPassword(
    @Body() deleteOmnilockPasswordDto: DeleteOmnilockPasswordDto,
  ): Promise<{ data: DeleteOmnilockPasswordResponseData }> {
    return await this.deleteOmnilockPasswordUseCase.execute(
      deleteOmnilockPasswordDto,
    );
  }
}

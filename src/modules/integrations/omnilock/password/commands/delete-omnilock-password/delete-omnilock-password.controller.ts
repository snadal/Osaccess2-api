import { Body, Controller, Delete, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { DeleteOmnilockPasswordDto } from 'src/modules/integrations/omnilock/password/commands/delete-omnilock-password/delete-omnilock-password.dto';
import { DeleteOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/commands/delete-omnilock-password/delete-omnilock-password.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { DeleteOmnilockPasswordResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Password')
@Controller()
export class DeleteOmnilockPasswordController {
  constructor(
    private readonly deleteOmnilockPasswordUseCase: DeleteOmnilockPasswordUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('integrations/omnilock/password')
  @Version('1')
  async deleteOmnilockPassword(
    @Body() deleteOmnilockPasswordDto: DeleteOmnilockPasswordDto,
  ): Promise<{ data: DeleteOmnilockPasswordResponseData }> {
    return await this.deleteOmnilockPasswordUseCase.execute(
      deleteOmnilockPasswordDto,
    );
  }
}

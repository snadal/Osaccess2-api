import { Controller, Body, Delete } from '@nestjs/common';
import { DeleteOmnilockPasswordDto } from './delete-omnilock-password.dto';
import { DeleteOmnilockPasswordUseCase } from './delete-omnilock-password.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Services - Omnilock - Password')
@Controller()
export class DeleteOmnilockPasswordController {
  constructor(
    private readonly deleteOmnilockPasswordUseCase: DeleteOmnilockPasswordUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/services/omnilock/password')
  async deleteOmnilockPassword(
    @Body() deleteOmnilockPasswordDto: DeleteOmnilockPasswordDto,
  ): Promise<any> {
    return await this.deleteOmnilockPasswordUseCase.execute(
      deleteOmnilockPasswordDto,
    );
  }
}

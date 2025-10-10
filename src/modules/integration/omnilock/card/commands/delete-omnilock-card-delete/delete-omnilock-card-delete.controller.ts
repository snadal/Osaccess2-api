import { Body, Controller, Delete } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { DeleteOmnilockCardDeleteDto } from 'src/modules/integration/omnilock/card/commands/delete-omnilock-card-delete/delete-omnilock-card-delete.dto';
import { DeleteOmnilockCardDeleteUseCase } from 'src/modules/integration/omnilock/card/commands/delete-omnilock-card-delete/delete-omnilock-card-delete.use-case';

@SwaggerDecorator('Service - Omnilock - Card')
@Controller()
export class DeleteOmnilockCardDeleteController {
  constructor(
    private readonly deleteOmnilockCardDeleteUseCase: DeleteOmnilockCardDeleteUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/services/omnilock/card/delete')
  async deleteOmnilocCardDelete(
    @Body() deleteOmnilockCardDeleteDto: DeleteOmnilockCardDeleteDto,
  ): Promise<any> {
    return this.deleteOmnilockCardDeleteUseCase.execute(
      deleteOmnilockCardDeleteDto,
    );
  }
}

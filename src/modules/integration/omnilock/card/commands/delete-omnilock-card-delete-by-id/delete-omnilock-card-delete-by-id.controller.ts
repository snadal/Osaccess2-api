import { Body, Controller, Delete } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { DeleteOmnilockCardDeleteByUidDto } from 'src/modules/integration/omnilock/card/commands/delete-omnilock-card-delete-by-id/delete-omnilock-card-delete-by-id.dto';
import { DeleteOmnilockCardDeleteByUidUseCase } from 'src/modules/integration/omnilock/card/commands/delete-omnilock-card-delete-by-id/delete-omnilock-card-delete-by-id.use-case';

@SwaggerDecorator('Service - Omnilock - Card')
@Controller()
export class DeleteOmnilockCardDeleteByUidController {
  constructor(
    private readonly deleteOmnilockCardDeleteByUidUseCase: DeleteOmnilockCardDeleteByUidUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/services/omnilock/card/deleteByUid')
  async deleteOmnilocCardDelete(
    @Body() deleteOmnilockCardDeleteByUidDto: DeleteOmnilockCardDeleteByUidDto,
  ): Promise<any> {
    return this.deleteOmnilockCardDeleteByUidUseCase.execute(
      deleteOmnilockCardDeleteByUidDto,
    );
  }
}

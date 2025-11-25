import { Body, Controller, Delete, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { DeleteOmnilockCardDeleteByUidDto } from 'src/modules/integrations/omnilock/card/commands/delete-omnilock-card-delete-by-id/delete-omnilock-card-delete-by-id.dto';
import { DeleteOmnilockCardDeleteByUidUseCase } from 'src/modules/integrations/omnilock/card/commands/delete-omnilock-card-delete-by-id/delete-omnilock-card-delete-by-id.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { DeleteOmnilockCardDeleteByIdResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Card')
@Controller()
export class DeleteOmnilockCardDeleteByUidController {
  constructor(
    private readonly deleteOmnilockCardDeleteByUidUseCase: DeleteOmnilockCardDeleteByUidUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('integrations/omnilock/card/deleteByUid')
  @Version('1')
  async deleteOmnilocCardDelete(
    @Body() deleteOmnilockCardDeleteByUidDto: DeleteOmnilockCardDeleteByUidDto,
  ): Promise<{ data: DeleteOmnilockCardDeleteByIdResponseData }> {
    return this.deleteOmnilockCardDeleteByUidUseCase.execute(
      deleteOmnilockCardDeleteByUidDto,
    );
  }
}

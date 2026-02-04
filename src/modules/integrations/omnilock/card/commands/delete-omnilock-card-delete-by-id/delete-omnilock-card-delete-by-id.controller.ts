import { Body, Controller, Delete, Version } from '@nestjs/common';
import { DeleteOmnilockCardDeleteByUidDto } from 'src/modules/integrations/omnilock/card/commands/delete-omnilock-card-delete-by-id/delete-omnilock-card-delete-by-id.dto';
import { DeleteOmnilockCardDeleteByUidUseCase } from 'src/modules/integrations/omnilock/card/commands/delete-omnilock-card-delete-by-id/delete-omnilock-card-delete-by-id.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { DeleteOmnilockCardDeleteByIdResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Card')
@Controller()
export class DeleteOmnilockCardDeleteByUidController {
  constructor(
    private readonly deleteOmnilockCardDeleteByUidUseCase: DeleteOmnilockCardDeleteByUidUseCase,
  ) {}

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

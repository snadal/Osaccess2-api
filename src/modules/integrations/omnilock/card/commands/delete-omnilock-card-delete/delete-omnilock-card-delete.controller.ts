import { Body, Controller, Delete, Version } from '@nestjs/common';
import { DeleteOmnilockCardDeleteDto } from 'src/modules/integrations/omnilock/card/commands/delete-omnilock-card-delete/delete-omnilock-card-delete.dto';
import { DeleteOmnilockCardDeleteUseCase } from 'src/modules/integrations/omnilock/card/commands/delete-omnilock-card-delete/delete-omnilock-card-delete.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { DeleteOmnilockCardDeleteResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Card')
@Controller()
export class DeleteOmnilockCardDeleteController {
  constructor(
    private readonly deleteOmnilockCardDeleteUseCase: DeleteOmnilockCardDeleteUseCase,
  ) {}

  @Delete('integrations/omnilock/card/delete')
  @Version('1')
  async deleteOmnilocCardDelete(
    @Body() deleteOmnilockCardDeleteDto: DeleteOmnilockCardDeleteDto,
  ): Promise<{ data: DeleteOmnilockCardDeleteResponseData }> {
    return this.deleteOmnilockCardDeleteUseCase.execute(
      deleteOmnilockCardDeleteDto,
    );
  }
}

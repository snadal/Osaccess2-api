import { Body, Controller, Delete } from '@nestjs/common';
import { DeleteOmnilockCardDeleteDto } from './delete-omnilock-card-delete.dto';
import { DeleteOmnilockCardDeleteUseCase } from './delete-omnilock-card-delete.use-case';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Service - Omnilock - Card')
@Controller('services/omnilock/card')
export class DeleteOmnilockCardDeleteController {
  constructor(
    private readonly deleteOmnilockCardDeleteUseCase: DeleteOmnilockCardDeleteUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('delete')
  async deleteOmnilocCardDelete(
    @Body() deleteOmnilockCardDeleteDto: DeleteOmnilockCardDeleteDto,
  ): Promise<any> {
    return this.deleteOmnilockCardDeleteUseCase.execute(
      deleteOmnilockCardDeleteDto,
    );
  }
}

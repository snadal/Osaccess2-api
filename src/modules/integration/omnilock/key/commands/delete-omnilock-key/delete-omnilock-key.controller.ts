import { Body, Controller, Delete } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import {
  DeleteOmnilockKeyDto,
  DeleteOmnilockKeyResponseDto,
} from './delete-omnilock-key.dto';
import { DeleteOmnilockKeyUseCase } from './delete-omnilock-key.use-case';

@SwaggerDecorator('Integrations - Omnilock - Key')
@Controller()
export class DeleteOmnilockKeyController {
  constructor(
    private readonly deleteOmnilockKeyUseCase: DeleteOmnilockKeyUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/integrations/omnilock/key')
  async deleteOmnilockKey(
    @Body() deleteOmnilockKeyDto: DeleteOmnilockKeyDto,
  ): Promise<DeleteOmnilockKeyResponseDto> {
    return await this.deleteOmnilockKeyUseCase.execute(
      deleteOmnilockKeyDto,
    );
  }
}

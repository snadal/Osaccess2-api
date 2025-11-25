import { Body, Controller, Delete, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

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
  @Delete('integrations/omnilock/key')
  @Version('1')
  async deleteOmnilockKey(
    @Body() deleteOmnilockKeyDto: DeleteOmnilockKeyDto,
  ): Promise<DeleteOmnilockKeyResponseDto> {
    return await this.deleteOmnilockKeyUseCase.execute(deleteOmnilockKeyDto);
  }
}

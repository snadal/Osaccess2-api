import { Body, Controller, Delete, Version } from '@nestjs/common';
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

  @Delete('integrations/omnilock/key')
  @Version('1')
  async deleteOmnilockKey(
    @Body() deleteOmnilockKeyDto: DeleteOmnilockKeyDto,
  ): Promise<DeleteOmnilockKeyResponseDto> {
    return await this.deleteOmnilockKeyUseCase.execute(deleteOmnilockKeyDto);
  }
}

import { Body, Controller, Put, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PutOmnilockLockRenameResponseData } from '../../../common/omnilock-build-response';
import { PutOmnilockLockRenameDto } from './put-omnilock-lock-rename.dto';
import { PutOmnilockLockRenameUseCase } from './put-omnilock-lock-rename.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class PutOmnilockLockRenameController {
  constructor(
    private readonly putOmnilockLockRenameUseCase: PutOmnilockLockRenameUseCase,
  ) {}

  @Put('integrations/omnilock/lock/rename')
  @Version('1')
  async putOmnilockLockRename(
    @Body() putOmnilockLockRenameDto: PutOmnilockLockRenameDto,
  ): Promise<{ data: PutOmnilockLockRenameResponseData }> {
    return await this.putOmnilockLockRenameUseCase.execute(
      putOmnilockLockRenameDto,
    );
  }
}

import { Body, Controller, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

import { PutOmnilockLockRenameResponseData } from '../../../common/omnilock-build-response';
import { PutOmnilockLockRenameDto } from './put-omnilock-lock-rename.dto';
import { PutOmnilockLockRenameUseCase } from './put-omnilock-lock-rename.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class PutOmnilockLockRenameController {
  constructor(
    private readonly putOmnilockLockRenameUseCase: PutOmnilockLockRenameUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/integrations/omnilock/lock/rename')
  async putOmnilockLockRename(
    @Body() putOmnilockLockRenameDto: PutOmnilockLockRenameDto,
  ): Promise<{ data: PutOmnilockLockRenameResponseData }> {
    return await this.putOmnilockLockRenameUseCase.execute(
      putOmnilockLockRenameDto,
    );
  }
}

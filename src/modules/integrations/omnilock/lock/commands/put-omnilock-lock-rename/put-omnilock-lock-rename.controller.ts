import { Body, Controller, Put, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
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

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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

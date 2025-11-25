import { Body, Controller, Put, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { PutOmnilockLockUnlockDto } from 'src/modules/integrations/omnilock/lock/commands/put-omnilock-lock-unlock/put-omnilock-lock-unlock.dto';
import { PutOmnilockLockUnlockUseCase } from 'src/modules/integrations/omnilock/lock/commands/put-omnilock-lock-unlock/put-omnilock-lock-unlock.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PutOmnilockLockUnlockResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class PutOmnilockLockUnlockController {
  constructor(
    private readonly putOmnilockLockUnlockUseCase: PutOmnilockLockUnlockUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('integrations/omnilock/lock/unlock')
  @Version('1')
  async putOmnilockLockUnlock(
    @Body() putOmnilockLockUnlockDto: PutOmnilockLockUnlockDto,
  ): Promise<{ data: PutOmnilockLockUnlockResponseData }> {
    return await this.putOmnilockLockUnlockUseCase.execute(
      putOmnilockLockUnlockDto,
    );
  }
}

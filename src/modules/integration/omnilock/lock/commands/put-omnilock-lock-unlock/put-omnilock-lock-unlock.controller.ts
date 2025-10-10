import { Body, Controller, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { PutOmnilockLockUnlockDto } from 'src/modules/integration/omnilock/lock/commands/put-omnilock-lock-unlock/put-omnilock-lock-unlock.dto';
import { PutOmnilockLockUnlockUseCase } from 'src/modules/integration/omnilock/lock/commands/put-omnilock-lock-unlock/put-omnilock-lock-unlock.use-case';

@SwaggerDecorator('Services - Omnilock - Lock')
@Controller()
export class PutOmnilockLockUnlockController {
  constructor(
    private readonly putOmnilockLockUnlockUseCase: PutOmnilockLockUnlockUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/services/omnilock/lock/unlock')
  async putOmnilockLockUnlock(
    @Body() putOmnilockLockUnlockDto: PutOmnilockLockUnlockDto,
  ): Promise<any> {
    return await this.putOmnilockLockUnlockUseCase.execute(
      putOmnilockLockUnlockDto,
    );
  }
}

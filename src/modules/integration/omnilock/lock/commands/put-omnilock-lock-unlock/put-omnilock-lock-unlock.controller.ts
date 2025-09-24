import { Body, Controller, Put } from '@nestjs/common';
import { PutOmnilockLockUnlockUseCase } from './put-omnilock-lock-unlock.use-case';
import { PutOmnilockLockUnlockDto } from './put-omnilock-lock-unlock.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Services - Omnilock - Lock')
@Controller()
export class PutOmnilockLockUnlockController {
  constructor(
    private readonly PutOmnilockLockUnlockUseCase: PutOmnilockLockUnlockUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/services/omnilock/lock/unlock')
  async putOmnilockLockUnlock(
    @Body() putOmnilockLockUnlockDto: PutOmnilockLockUnlockDto,
  ): Promise<any> {
    return await this.PutOmnilockLockUnlockUseCase.execute(
      putOmnilockLockUnlockDto,
    );
  }
}

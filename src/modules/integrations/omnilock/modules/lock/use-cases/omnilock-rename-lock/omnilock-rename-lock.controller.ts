import { Body, Controller, Put, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { PutOmnilockLockRenameResponseData } from 'src/modules/integrations/omnilock/shared/omnilock-build-response';
import { OmnilockRenameLockDto } from './omnilock-rename-lock.dto';
import { OmnilockRenameLockUseCase } from './omnilock-rename-lock.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class OmnilockRenameLockController {
  constructor(
    private readonly omnilockRenameLockUseCase: OmnilockRenameLockUseCase,
  ) {}

  @Put('integrations/omnilock/lock/rename')
  @Version('1')
  async omnilockRenameLock(
    @Body() omnilockRenameLockDto: OmnilockRenameLockDto,
  ): Promise<{ data: PutOmnilockLockRenameResponseData }> {
    return await this.omnilockRenameLockUseCase.execute(omnilockRenameLockDto);
  }
}

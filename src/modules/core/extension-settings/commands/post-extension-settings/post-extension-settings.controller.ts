import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostExtensionSettingsDto } from 'src/modules/core/extension-settings/commands/post-extension-settings/post-extension-settings.dto';
import { PostExtensionSettingsUseCase } from 'src/modules/core/extension-settings/commands/post-extension-settings/post-extension-settings.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Extension Settings')
@Controller()
export class PostExtensionSettingsController {
  constructor(
    private readonly postExtensionSettingsUseCase: PostExtensionSettingsUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ADMIN)
  @Post('v1/extension-settings')
  async postExtensionSettings(
    @Body() postExtensionSettingsDto: PostExtensionSettingsDto,
  ): Promise<any> {
    return await this.postExtensionSettingsUseCase.execute(
      postExtensionSettingsDto,
    );
  }
}

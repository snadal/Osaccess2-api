import { Controller, Post, Body } from '@nestjs/common';
import { PostExtensionSettingsDto } from './post-extension-settings.dto';
import { PostExtensionSettingsUseCase } from './post-extension-settings.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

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

import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostLoginDto } from 'src/modules/extension/auth/commands/post-login/post-login.dto';
import { PostLoginUseCase } from 'src/modules/extension/auth/commands/post-login/post-login.use-case';
import { Public } from 'src/modules/extension/auth/decorators/public.decorator';

@SwaggerDecorator('Extensions - Auth')
@Controller()
export class PostLoginController {
  constructor(private readonly postLoginUseCase: PostLoginUseCase) {}

  @Public()
  @HttpCode(200)
  @Post('v1/extensions/auth/login')
  async login(@Body() authLoginDto: PostLoginDto): Promise<any> {
    return this.postLoginUseCase.execute(authLoginDto);
  }
}

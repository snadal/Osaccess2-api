import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { PostLoginDto } from 'src/modules/extensions/auth/use-cases/post-login/post-login.dto';
import { PostLoginUseCase } from 'src/modules/extensions/auth/use-cases/post-login/post-login.use-case';
import { Public } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators';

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

import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { PostLoginUseCase } from './post-login.use-case';
import { PostLoginDto } from './post-login.dto';
import { Public } from '../../decorators/public.decorator';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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

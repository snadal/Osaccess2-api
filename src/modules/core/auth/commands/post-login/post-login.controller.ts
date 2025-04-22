import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { PostLoginUseCase } from './post-login.use-case';
import { PostLoginDto } from './post-login.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - Auth')
@Controller()
export class PostLoginController {
  constructor(private readonly postLoginUseCase: PostLoginUseCase) {}

  @HttpCode(200)
  @Post('auth/login')
  async login(@Body() authLoginDto: PostLoginDto): Promise<any> {
    return this.postLoginUseCase.execute(authLoginDto);
  }
}

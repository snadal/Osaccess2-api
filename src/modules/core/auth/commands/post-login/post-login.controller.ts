import { Controller, Post, UseGuards, Request, Body, HttpCode } from '@nestjs/common';
import { PostLoginUseCase } from './post-login.use-case';
import { PostLoginDto } from './post-login.dto';

@Controller('auth')
export class PostLoginController {
  constructor(private readonly postLoginUseCase: PostLoginUseCase) {}

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() authLoginDto: PostLoginDto,
    @Request() req: any,
  ): Promise<any> {
    authLoginDto.ip =
      req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.ip; // Revisar: ya no se usa IP aqui.
    return this.postLoginUseCase.execute(authLoginDto);
  }
}

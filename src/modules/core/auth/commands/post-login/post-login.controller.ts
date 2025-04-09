import { Controller, Post, Request, Body, HttpCode } from '@nestjs/common';
import { PostLoginUseCase } from './post-login.use-case';
import { PostLoginDto } from './post-login.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - Auth')
@Controller('auth')
export class PostLoginController {
  constructor(private readonly postLoginUseCase: PostLoginUseCase) {}

  @HttpCode(200)
  @Post('login')
  async login(
    @Body() authLoginDto: PostLoginDto,
    @Request() req: any,
  ): Promise<any> {
    return this.postLoginUseCase.execute(authLoginDto);
  }
}

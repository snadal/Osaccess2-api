import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostUserUseCase } from './post-user.use-case';
import { PostUserDto } from './post-user.dto';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - Users')
@Controller('users')
export class PostUserController {
  constructor(private readonly postUserUseCase: PostUserUseCase) {}

  //@UseGuards(JwtAuthGuard)
  @Post()
  async postUser(@Body() postUserDto: PostUserDto): Promise<any> {
    return await this.postUserUseCase.execute(postUserDto);
  }
}

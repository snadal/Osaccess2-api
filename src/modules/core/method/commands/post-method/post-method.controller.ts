import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { PostMethodDto } from './post-method.dto';
import { PostMethodUseCase } from './post-method.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Methods')
@Controller()
export class PostMethodController {
  constructor(private readonly postMethodUseCase: PostMethodUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post('methods')
  async postMethod(
    @Request() req: any,
    @Body() postMethodDto: PostMethodDto,
  ): Promise<any> {
    postMethodDto.userCreatorId = req.user.id;
    return await this.postMethodUseCase.execute(postMethodDto);
  }
}

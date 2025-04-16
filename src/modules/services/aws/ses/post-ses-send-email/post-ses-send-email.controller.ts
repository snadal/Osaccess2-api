import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostSESSendEmailDto } from './post-ses-send-email.dto';
import { PostSESSendEmailUseCase } from './post-ses-send-email.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Services - AWS - SES')
@Controller('ses/send-email')
export class PostSESSendEmailController {
  constructor(
    private readonly postSESSendEmailUseCase: PostSESSendEmailUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async postSESSendEmail(
    @Body() postSESSendEmailDto: PostSESSendEmailDto,
  ): Promise<any> {
    return this.postSESSendEmailUseCase.execute(postSESSendEmailDto);
  }
}

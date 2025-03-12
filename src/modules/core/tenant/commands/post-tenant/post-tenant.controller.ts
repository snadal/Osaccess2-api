import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostTenantDto } from './post-tenant.dto';
import { PostTenantUseCase } from './post-tenant.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('tenant')
@ApiTags('Core')
@ApiBearerAuth()
export class PostTenantController {
  constructor(private readonly postTenantUseCase: PostTenantUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async postTenant(@Body() postTenantDto: PostTenantDto): Promise<any> {
    return await this.postTenantUseCase.execute(postTenantDto);
  }
}

import { Controller, UseGuards, Get, Query } from '@nestjs/common';
import { GetOmnilockPasswordUseCase } from './get-omnilock-password.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';
import { GetOmnilockPasswordDto } from './get-omnilock-password.dto';

@ApiTags('Services - Omnilock')
@Controller('services/omnilock/password')
export class GetOmnilockPasswordController {
  constructor(
    private readonly getOmnilockPasswordUseCase: GetOmnilockPasswordUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getOmnilockPassword(
    @Query() getOmnilockPasswordDto: GetOmnilockPasswordDto,
  ): Promise<any> {
    return await this.getOmnilockPasswordUseCase.execute(
      getOmnilockPasswordDto,
    );
  }
}

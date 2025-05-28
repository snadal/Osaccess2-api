import { Controller, UseGuards, Put, Query, Body } from '@nestjs/common';
import { PutOmnilockPasswordDto } from './put-omnilock-password.dto';

import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';
import { PutOmnilockPasswordUseCase } from './put-omnilock-password.use-case';

@ApiTags('Services - Omnilock')
@Controller('services/omnilock/password')
export class PutOmnilockPasswordController {
  constructor(
    private readonly putOmnilockPasswordUseCase: PutOmnilockPasswordUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Put()
  async putOmnilockPassword(
    @Body() putOmnilockPasswordDto: PutOmnilockPasswordDto,
  ): Promise<any> {
    return await this.putOmnilockPasswordUseCase.execute(
      putOmnilockPasswordDto,
    );
  }
}

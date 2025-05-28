import { Controller, Body, UseGuards, Delete } from '@nestjs/common';
import { DeleteOmnilockPasswordDto } from './delete-omnilock-password.dto';

import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';
import { DeleteOmnilockPasswordUseCase } from './delete-omnilock-password.use-case';

@ApiTags('Services - Omnilock')
@Controller('services/omnilock/password')
export class DeleteOmnilockPasswordController {
  constructor(
    private readonly deleteOmnilockPasswordUseCase: DeleteOmnilockPasswordUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Delete()
  async deleteOmnilockPassword(
    @Body() deleteOmnilockPasswordDto: DeleteOmnilockPasswordDto,
  ): Promise<any> {
    return await this.deleteOmnilockPasswordUseCase.execute(
      deleteOmnilockPasswordDto,
    );
  }
}

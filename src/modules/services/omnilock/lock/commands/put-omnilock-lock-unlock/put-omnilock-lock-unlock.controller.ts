import { Body, Controller, Put, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PutOmnilockLockUnlockUseCase } from './put-omnilock-lock-unlock.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { PutOmnilockLockUnlockDto } from './put-omnilock-lock-unlock.dto';

@ApiTags('Service - Omnilock')
@Controller('services/omnilock/lock')
export class PutOmnilockLockUnlockController {
  constructor(
    private readonly PutOmnilockLockUnlockUseCase: PutOmnilockLockUnlockUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Put('unlock')
  async putOmnilockLockUnlock(
    @Body() putOmnilockLockUnlockDto: PutOmnilockLockUnlockDto,
  ): Promise<any> {
    return await this.PutOmnilockLockUnlockUseCase.execute(
      putOmnilockLockUnlockDto,
    );
  }
}

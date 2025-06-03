import { Body, Controller, Delete, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';

import { DeleteOmnilockCardDeleteByUidDto } from './delete-omnilock-card-delete-by-id.dto';
import { DeleteOmnilockCardDeleteByUidUseCase } from './delete-omnilock-card-delete-by-id.use-case';

@ApiTags('service - Omnilock')
@Controller('services/omnilock/card')
export class DeleteOmnilockCardDeleteByUidController {
  constructor(
    private readonly deleteOmnilockCardDeleteByUidUseCase: DeleteOmnilockCardDeleteByUidUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Delete('deleteByUid')
  async deleteOmnilocCardDelete(
    @Body() deleteOmnilockCardDeleteByUidDto: DeleteOmnilockCardDeleteByUidDto,
  ): Promise<any> {
    return this.deleteOmnilockCardDeleteByUidUseCase.execute(
      deleteOmnilockCardDeleteByUidDto,
    );
  }
}

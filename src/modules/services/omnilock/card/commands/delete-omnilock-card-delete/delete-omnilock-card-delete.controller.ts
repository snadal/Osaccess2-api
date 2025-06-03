import { Body, Controller, Delete, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { DeleteOmnilockCardDeleteDto } from './delete-omnilock-card-delete.dto';
import { DeleteOmnilockCardDeleteUseCase } from './delete-omnilock-card-delete.use-case';

@ApiTags('service - Omnilock')
@Controller('services/omnilock/card')
export class DeleteOmnilockCardDeleteController {
  constructor(
    private readonly deleteOmnilockCardDeleteUseCase: DeleteOmnilockCardDeleteUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Delete('delete')
  async deleteOmnilocCardDelete(
    @Body() deleteOmnilockCardDeleteDto: DeleteOmnilockCardDeleteDto,
  ): Promise<any> {
    return this.deleteOmnilockCardDeleteUseCase.execute(
      deleteOmnilockCardDeleteDto,
    );
  }
}

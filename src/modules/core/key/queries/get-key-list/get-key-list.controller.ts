import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetKeyListDto } from './get-key-list.dto';
import { GetKeyListUseCase } from './get-key-list.user-case';


@Controller('keys')
export class GetKeyController {
  constructor(private readonly getKeyListUseCase: GetKeyListUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getKeyList(@Query() getKeyListDto: GetKeyListDto) {
    return this.getKeyListUseCase.execute(getKeyListDto);
  }
}

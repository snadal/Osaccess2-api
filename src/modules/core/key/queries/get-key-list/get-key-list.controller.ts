import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetKeyListDto } from './get-key-list.dto';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';
import { GetKeyListUseCase } from './get-key-list.user-case';

@ApiTags('Core - Keys')
@Controller('keys')
export class GetKeyListController {
  constructor(private readonly getKeyListUseCase: GetKeyListUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getKeyListById(@Query() getKeyListDto: GetKeyListDto): Promise<any> {
    return await this.getKeyListUseCase.execute(getKeyListDto);
  }
}

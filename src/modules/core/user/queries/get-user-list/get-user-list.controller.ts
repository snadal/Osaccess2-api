import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetUserListUseCase } from './get-user-list.use-case';
import { GetUserListDto } from './get-user-list.dto';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - Users')
@Controller('users')
export class GetUserListController {
  constructor(private readonly getUserListUseCase: GetUserListUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getUserList(@Query() getUserListDto: GetUserListDto) {
    return this.getUserListUseCase.execute(getUserListDto);
  }
}

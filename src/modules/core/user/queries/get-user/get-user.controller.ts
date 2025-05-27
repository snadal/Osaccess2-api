import {
  Controller,
  Get,
  Param,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { GetUserDto } from './get-user.dto';
import { GetUserUseCase } from './get-user.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Users')
@Controller()
export class GetUserController {
  constructor(private readonly getUserUseCase: GetUserUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get('users/self')
  async getSelf(
    @Request() req: any,
    @Query() getUserDto: GetUserDto,
  ): Promise<any> {
    getUserDto.id = req.user.id;
    return await this.getUserUseCase.execute(getUserDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('users/email/:email')
  async getUserByEmail(
    @Param('email') email: string,
    @Query() getUserDto: GetUserDto,
  ): Promise<any> {
    getUserDto.email = email;
    return await this.getUserUseCase.execute(getUserDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('users/:id')
  async getUserById(
    @Param('id') id: number,
    @Query() getUserDto: GetUserDto,
  ): Promise<any> {
    getUserDto.id = id;
    return await this.getUserUseCase.execute(getUserDto);
  }
}

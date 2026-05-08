import {
  Controller,
  Get,
  Param,
  Query,
  Request,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_INCLUDE_ENUM } from 'src/modules/core/iam/users/entities/user.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { User } from '../../entities/user.entity';
import { UpdateUserLastActivityUseCase } from '../update-user-last-activity/update-user-last-activity.use-case';
import { GetUserDto } from './get-user.dto';
import { GetUserUseCase } from './get-user.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
export class GetUserController {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly updateUserLastActivityUseCase: UpdateUserLastActivityUseCase,
  ) {}

  @Get('users/me')
  @Version('1')
  @ApiOperation({
    summary: 'Get user me',
  })
  async getUserMe(
    @Request() req: any,
    @Query() getUserDto: GetUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    getUserDto.id = req.user.id;
    // Always include role relation for /me endpoint
    if (!getUserDto.includeRelations) {
      getUserDto.includeRelations = [USER_ENTITY_INCLUDE_ENUM.ROLE];
    } else if (
      !getUserDto.includeRelations.includes(USER_ENTITY_INCLUDE_ENUM.ROLE)
    ) {
      getUserDto.includeRelations.push(USER_ENTITY_INCLUDE_ENUM.ROLE);
    }
    const result = await this.getUserUseCase.execute(getUserDto);
    // Fire-and-forget: record activity without blocking the response
    void this.updateUserLastActivityUseCase.execute(req.user.id);
    return result;
  }

  @Get('users/omnilock-username/:omnilockUsername')
  @Version('1')
  @ApiOperation({
    summary: 'Get user by Omnilock username',
  })
  async getUserByOmnilockUsername(
    @Param('omnilockUsername') omnilockUsername: string,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.getUserUseCase.execute({ omnilockUsername });
  }

  @Get('users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get user by ID',
  })
  async getUserById(
    @Param('id') id: number,
    @Query() getUserDto: GetUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    getUserDto.id = Number(id);
    return await this.getUserUseCase.execute(getUserDto);
  }
}

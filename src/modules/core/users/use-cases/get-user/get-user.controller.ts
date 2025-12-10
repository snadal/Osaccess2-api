import {
  Controller,
  Get,
  Param,
  Query,
  Request,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import {
  USER_ENTITY_INCLUDE_ENUM,
  USER_ENTITY_ROLE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { User } from '../../entities/user.entity';
import { GetUserDto } from './get-user.dto';
import { GetUserUseCase } from './get-user.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
export class GetUserController {
  constructor(private readonly getUserUseCase: GetUserUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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
    return await this.getUserUseCase.execute(getUserDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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

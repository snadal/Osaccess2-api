import {
  ForbiddenException,
  Injectable,
  Scope,
  UnauthorizedException,
} from '@nestjs/common';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import {
  roleCanEncodeCards,
  selectEdgeEncodeUsers,
} from 'src/modules/extensions/edge/shared/select-edge-encode-users';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

export interface EdgeEncodeUserDto {
  id: number;
  login: string;
  name: string | null;
  passwordHash: string;
}

export interface EdgeEncodeUsersPayload {
  users: EdgeEncodeUserDto[];
}

@Injectable({ scope: Scope.REQUEST })
export class GetEdgeEncodeUsersUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<EdgeEncodeUsersPayload> {
    const caller = this.requestContext.currentUser as
      | (User & { authType?: string })
      | undefined;
    if (!caller?.id || caller.authType !== 'apikey') {
      throw new UnauthorizedException('Edge API key is required');
    }
    if (!roleCanEncodeCards(caller.role?.rights)) {
      throw new ForbiddenException('This user cannot create keys');
    }

    const userRepository = await this.repositoryService.getRepository(User);
    const users = await userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.isActive = :isActive', { isActive: true })
      .andWhere('user.deletedAt IS NULL')
      .andWhere('user.hasOSAccessAccount = :hasOSAccessAccount', {
        hasOSAccessAccount: true,
      })
      .andWhere('user.password IS NOT NULL')
      .getMany();

    return {
      users: selectEdgeEncodeUsers(users).map(user => ({
        id: user.id,
        login: user.login,
        name: user.name,
        passwordHash: user.passwordHash,
      })),
    };
  }
}

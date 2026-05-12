import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Scope,
} from '@nestjs/common';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import {
  DEFAULT_ROLES_DEFINITIONS,
  ROLE_NAMES,
} from '../../entities/roles.entity';
import { CreateRoleUseCase } from '../create-role/create-role.use-case';
import { ListRolesUseCase } from '../list-roles/list-roles.use-case';
import { CreateDefaultRolesResult } from './default-role.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateDefaultRolesUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly createRoleUseCase: CreateRoleUseCase,
    private readonly listRolesUseCase: ListRolesUseCase,
  ) {}

  async execute(): Promise<CreateDefaultRolesResult> {
    const nameToId = new Map<string, number>();

    for (const definition of DEFAULT_ROLES_DEFINITIONS) {
      try {
        const { data } = await this.createRoleUseCase.execute(definition);
        nameToId.set(definition.name, data.id);
        this.logger.info(
          this.constructor.name,
          `Default role created: ${definition.name} id=${data.id}`,
        );
      } catch (error) {
        if (error instanceof ConflictException) {
          const listed = await this.listRolesUseCase.execute({
            names: [definition.name],
            limit: 10,
            page: 1,
          });
          const existing = listed.data.find(
            role => role.name?.toLowerCase() === definition.name.toLowerCase(),
          );

          if (!existing) {
            throw error;
          }

          nameToId.set(definition.name, existing.id);
          this.logger.warn(
            this.constructor.name,
            `Default role already exists, reusing: ${definition.name} id=${existing.id}`,
          );
        } else {
          throw error;
        }
      }
    }

    const rootRoleId = nameToId.get(ROLE_NAMES.ROOT);
    const adminRoleId = nameToId.get(ROLE_NAMES.ADMIN);

    if (!rootRoleId || !adminRoleId) {
      throw new InternalServerErrorException(
        'CreateDefaultRoles: Root or Admin role id missing after seed.',
      );
    }

    return { rootRoleId, adminRoleId };
  }
}

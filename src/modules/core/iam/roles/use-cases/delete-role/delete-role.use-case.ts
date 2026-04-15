import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Role } from '../../entities/roles.entity';
import { DeleteRoleDto } from './delete-role.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteRoleUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    deleteRoleDto: DeleteRoleDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteRoleDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const roleRepository: Repository<Role> =
      await this.repositoryService.getRepository(Role);

    // FIND EXISTING MODEL (only active roles)

    const existingRole = await roleRepository.findOne({
      where: { id, isActive: true },
    });

    if (!existingRole) {
      throw new NotFoundException(`Role with id ${id} not found.`);
    }

    if (existingRole.name?.toUpperCase() === 'ROOT') {
      throw new ForbiddenException('The root role cannot be deleted.');
    }

    // SOFT DELETE MODEL (set isActive to false)

    existingRole.isActive = false;
    existingRole.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: roleRepository,
      entity: existingRole,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'Role deleted successfully' } };
  }
}

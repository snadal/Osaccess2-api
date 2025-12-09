import {
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Role } from '../../entities/roles.entity';
import { GetRoleUseCase } from '../get-role/get-role.use-case';
import { UpdateRoleDto } from './update-role.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateRoleUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getRoleUseCase: GetRoleUseCase,
  ) {}

  async execute(
    updateRoleDto: UpdateRoleDto,
  ): Promise<CommonSingleResponseDto<Role>> {
    // INPUT DESTRUCTURING

    const { id } = updateRoleDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // GET EXISTING ROLE

    let existingRole: Role;
    try {
      const response = await this.getRoleUseCase.execute({ id });
      existingRole = response.data;
    } catch (error) {
      this.logger.warn('PUT /roles', error.message);
      throw new NotFoundException(`Role not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    const { id: _, ...updateData } = updateRoleDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingRole,
      };
    }

    // REPOSITORY

    const roleRepository: Repository<Role> =
      await this.repositoryService.getRepository(Role);

    // NAME CONFLICT VALIDATION (if name is being changed)

    if (updateRoleDto.name && updateRoleDto.name !== existingRole.name) {
      const existingRoleWithName = await roleRepository.findOne({
        where: { name: updateRoleDto.name } as any,
      });

      if (existingRoleWithName && existingRoleWithName.id !== id) {
        throw new ConflictException(
          `Role with name '${updateRoleDto.name}' already exists.`,
        );
      }
    }

    // UPDATE

    const updatedRole = await RepositoryUtils.save({
      repository: roleRepository,
      entity: {
        ...existingRole,
        ...updateRoleDto,
      } as Role,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: updatedRole };
  }
}

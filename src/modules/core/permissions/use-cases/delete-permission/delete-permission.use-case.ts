import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { CommonDeleteResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils/repository.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { ValidationUtils } from 'src/shared/validation/utils/validation.util';
import { Repository } from 'typeorm';

import { DeletePermissionDto } from './delete-permission.dto';

@Injectable()
export class DeletePermissionUseCase {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deletePermissionDto: DeletePermissionDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deletePermissionDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // FIND EXISTING MODEL

    const existingPermission = await RepositoryUtils.validateAndGetEntity({
      repository: this.permissionRepository,
      id,
      fieldName: 'id',
      logger: this.logger,
    });

    // SOFT DELETE MODEL

    if (existingPermission.isActive) {
      existingPermission.isActive = false;
      await RepositoryUtils.save({
        repository: this.permissionRepository,
        entity: existingPermission,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE

    return { data: { message: 'Permission deleted successfully' } };
  }
}
